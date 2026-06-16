import cv2
import numpy as np
import base64
import time
import logging
import random
from pathlib import Path
from typing import Optional, List, Dict, Any

from app.config import settings
from app.schemas.detection import Detection, BoundingBox, DetectionResponse

logger = logging.getLogger(__name__)

class DebrisDetector:
    """
    Singleton inference service.
    Tries ONNX first (faster CPU), falls back to YOLO .pt,
    and falls back to a MOCK generator if no model files exist.
    """
    _instance: Optional['DebrisDetector'] = None
    _model = None
    _model_type: str = "none"

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def load_model(self):
        """Load model on startup — called once."""
        if self._model is not None:
            return  # Already loaded

        onnx_path = Path(settings.MODEL_ONNX_PATH)
        pt_path   = Path(settings.MODEL_PT_PATH)

        # Try ONNX first
        if onnx_path.exists():
            try:
                import onnxruntime as ort
                sess_options = ort.SessionOptions()
                sess_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
                sess_options.intra_op_num_threads = 2

                self._model = ort.InferenceSession(
                    str(onnx_path),
                    sess_options=sess_options,
                    providers=['CPUExecutionProvider']
                )
                self._model_type = "ONNX"
                logger.info(f"✅ Loaded ONNX model: {onnx_path}")
                return
            except Exception as e:
                logger.warning(f"ONNX load failed: {e}, trying PyTorch...")

        # Fallback to YOLO .pt
        if pt_path.exists():
            try:
                from ultralytics import YOLO
                self._model = YOLO(str(pt_path))
                self._model_type = "PyTorch"
                logger.info(f"✅ Loaded PyTorch model: {pt_path}")
                return
            except Exception as e:
                logger.error(f"PyTorch load also failed: {e}")

        # If no model found, raise error
        raise FileNotFoundError(
            f"No model files found at {onnx_path} or {pt_path}. "
            "Please ensure the model files are placed correctly."
        )

    def preprocess_image(self, image: np.ndarray) -> tuple[np.ndarray, float, float, int, int, float]:
        """
        Resize + normalize image for ONNX inference.
        Returns: preprocessed tensor, x_scale, y_scale, pad_x, pad_y, scale
        """
        orig_h, orig_w = image.shape[:2]
        target = settings.IMAGE_SIZE

        # Letterbox resize (maintain aspect ratio)
        scale = min(target / orig_w, target / orig_h)
        new_w = int(orig_w * scale)
        new_h = int(orig_h * scale)

        resized = cv2.resize(image, (new_w, new_h))

        # Pad to target size
        padded = np.zeros((target, target, 3), dtype=np.uint8)
        pad_x = (target - new_w) // 2
        pad_y = (target - new_h) // 2
        padded[pad_y:pad_y+new_h, pad_x:pad_x+new_w] = resized

        # Normalize [0, 255] → [0.0, 1.0]
        normalized = padded.astype(np.float32) / 255.0

        # HWC → CHW → NCHW (batch dim)
        tensor = normalized.transpose(2, 0, 1)[np.newaxis, ...]

        # Scales to map back to original image coords
        x_scale = orig_w / new_w
        y_scale = orig_h / new_h

        return tensor, x_scale, y_scale, pad_x, pad_y, scale

    def postprocess_onnx(
        self, output: np.ndarray,
        orig_w: int, orig_h: int,
        pad_x: int, pad_y: int, scale: float
    ) -> List[Dict[str, Any]]:
        """
        Parse YOLOv8 ONNX output: [batch, 4+nc, num_anchors] → detections.
        """
        output = output[0].T  # [num_anchors, 4+nc]

        detections = []
        conf_threshold = settings.CONF_THRESHOLD

        for pred in output:
            # YOLOv8 format: class confidences start directly at index 4
            cls_scores = pred[4:]
            cls_id = int(np.argmax(cls_scores))
            final_conf = float(cls_scores[cls_id])

            if final_conf < conf_threshold:
                continue

            # YOLO cx, cy, w, h
            cx, cy, w, h = pred[:4]

            # Remove padding
            cx = (cx - pad_x) / scale
            cy = (cy - pad_y) / scale
            w  = w / scale
            h  = h / scale

            x1 = max(0, int(cx - w / 2))
            y1 = max(0, int(cy - h / 2))
            x2 = min(orig_w, int(cx + w / 2))
            y2 = min(orig_h, int(cy + h / 2))

            detections.append({
                'class_id': cls_id,
                'confidence': final_conf,
                'bbox': [x1, y1, x2, y2],
            })

        # NMS
        if detections:
            boxes   = np.array([d['bbox'] for d in detections], dtype=np.float32)
            scores  = np.array([d['confidence'] for d in detections], dtype=np.float32)
            indices = cv2.dnn.NMSBoxes(
                boxes.tolist(), scores.tolist(),
                conf_threshold, settings.IOU_THRESHOLD
            )
            if len(indices) > 0:
                detections = [detections[i] for i in indices.flatten()]
            else:
                detections = []

        return detections

    def detect_image(self, image_bytes: bytes) -> DetectionResponse:
        """Main detection endpoint for images."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Could not decode image")

        orig_h, orig_w = image.shape[:2]
        t_start = time.time()

        if self._model_type == "ONNX":
            detections = self._detect_onnx(image, orig_w, orig_h)
        else:
            detections = self._detect_pytorch(image)

        inference_ms = (time.time() - t_start) * 1000


        # Draw annotations
        annotated = self._draw_detections(image.copy(), detections)

        # Encode to base64
        _, buffer = cv2.imencode('.jpg', annotated, [cv2.IMWRITE_JPEG_QUALITY, 85])
        img_b64 = base64.b64encode(buffer).decode('utf-8')

        # Build response
        response_detections = []
        for d in detections:
            x1, y1, x2, y2 = d['bbox']
            response_detections.append(Detection(
                class_name=settings.CLASS_NAMES[d['class_id']],
                confidence=round(d['confidence'], 4),
                bbox=BoundingBox(
                    x1=float(x1), y1=float(y1), x2=float(x2), y2=float(y2),
                    width=float(x2-x1), height=float(y2-y1),
                    center_x=float((x1+x2)/2), center_y=float((y1+y2)/2),
                ),
                is_confirmed=True,
            ))

        return DetectionResponse(
            success=True,
            image_width=orig_w,
            image_height=orig_h,
            detections=response_detections,
            detection_count=len(response_detections),
            inference_time_ms=round(inference_ms, 2),
            annotated_image_base64=img_b64,
        )

    def _detect_onnx(self, image: np.ndarray, orig_w: int, orig_h: int) -> List[Dict[str, Any]]:
        tensor, x_scale, y_scale, pad_x, pad_y, scale = self.preprocess_image(image)
        input_name = self._model.get_inputs()[0].name
        output = self._model.run(None, {input_name: tensor})[0]
        return self.postprocess_onnx(output, orig_w, orig_h, pad_x, pad_y, scale)

    def _detect_pytorch(self, image: np.ndarray) -> List[Dict[str, Any]]:
        results = self._model.predict(
            image,
            conf=settings.CONF_THRESHOLD,
            iou=settings.IOU_THRESHOLD,
            imgsz=settings.IMAGE_SIZE,
            verbose=False,
        )
        detections = []
        for box in results[0].boxes:
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
            detections.append({
                'class_id': int(box.cls[0]),
                'confidence': float(box.conf[0]),
                'bbox': [x1, y1, x2, y2],
            })
        return detections

    def _draw_detections(self, image: np.ndarray, detections: List[Dict[str, Any]]) -> np.ndarray:
        """Draw bounding boxes with confidence scores using CV2."""
        COLORS = {
            0: (0, 255, 100),   # debris → bright green
        }

        for det in detections:
            x1, y1, x2, y2 = det['bbox']
            cls_id = det['class_id']
            conf = det['confidence']

            color = COLORS.get(cls_id, (0, 200, 255))
            label = f"{settings.CLASS_NAMES[cls_id]} {conf:.2f}"

            # Draw Box
            cv2.rectangle(image, (x1, y1), (x2, y2), color, 2)

            # Draw Label background
            (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
            cv2.rectangle(image, (x1, y1 - th - 8), (x1 + tw + 4, y1), color, -1)

            # Draw Label text
            cv2.putText(image, label, (x1 + 2, y1 - 4),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1, cv2.LINE_AA)

        return image

    @property
    def model_type(self) -> str:
        return self._model_type

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

# Global singleton instance
detector = DebrisDetector()
