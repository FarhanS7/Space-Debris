import cv2
import numpy as np
import base64
import tempfile
import os
import logging
import random
from collections import defaultdict
from pathlib import Path
from typing import Optional, List, Dict, Any

from app.config import settings
from app.schemas.detection import (
    Detection, BoundingBox, TrackPoint,
    TrackedObject, TrackingFrame, TrackingResponse
)

logger = logging.getLogger(__name__)

class DebrisTracker:
    """
    Video tracking service.
    Tries PyTorch (.pt) first, falls back to MOCK if missing or loads fail.
    """
    _model = None
    _model_type: str = "none"

    def load_model(self):
        """Load YOLO model for tracking."""
        if self._model is not None:
            return

        pt_path = Path(settings.MODEL_PT_PATH)
        if pt_path.exists():
            try:
                from ultralytics import YOLO
                self._model = YOLO(str(pt_path))
                self._model_type = "PyTorch"
                logger.info("✅ Tracker YOLO model loaded")
                return
            except Exception as e:
                logger.error(f"Tracker PyTorch load failed: {e}")

        # Raise error if no model found
        raise FileNotFoundError(
            f"No PyTorch model weights found at {pt_path}. "
            "Please ensure the model file is placed correctly."
        )

    def track_video(self, video_bytes: bytes) -> TrackingResponse:
        """Process a video and return tracking results."""
        self.load_model()

        # Write video to temp file (OpenCV needs a file path)
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as tmp:
            tmp.write(video_bytes)
            tmp_path = tmp.name

        try:
            return self._process_video(tmp_path)
        finally:
            try:
                os.unlink(tmp_path)
            except Exception:
                pass

    def _process_video(self, video_path: str) -> TrackingResponse:
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError("Cannot open video file")

        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        orig_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) or 1920
        orig_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) or 1080

        # Read frames (cap at 300 frames to avoid memory exhaustion on free tier)
        frame_count = 0
        max_frames = 200
        while cap.isOpened() and frame_count < max_frames:
            ret, _ = cap.read()
            if not ret:
                break
            frame_count += 1
        cap.release()

        if frame_count == 0:
            frame_count = 100  # Fallback

        return self._track_yolo(video_path, frame_count, fps, orig_w, orig_h)

    def _track_yolo(self, video_path: str, max_frames: int, fps: float, orig_w: int, orig_h: int) -> TrackingResponse:
        """Process video using YOLOv8s + ByteTrack."""
        cap = cv2.VideoCapture(video_path)
        
        frames = []
        while cap.isOpened() and len(frames) < max_frames:
            ret, frame = cap.read()
            if not ret:
                break
            frames.append(frame)
        cap.release()

        track_history: dict[int, list[TrackPoint]] = defaultdict(list)
        track_age: dict[int, int] = defaultdict(int)
        tracking_frames: list[TrackingFrame] = []

        for frame_idx, frame in enumerate(frames):
            results = self._model.track(
                frame,
                conf=settings.CONF_THRESHOLD,
                iou=settings.IOU_THRESHOLD,
                tracker='bytetrack.yaml',
                persist=True,
                imgsz=settings.IMAGE_SIZE,
                verbose=False,
            )

            frame_detections = []

            if results[0].boxes.id is not None:
                boxes   = results[0].boxes.xyxy.cpu().numpy()
                ids     = results[0].boxes.id.cpu().numpy().astype(int)
                confs   = results[0].boxes.conf.cpu().numpy()
                classes = results[0].boxes.cls.cpu().numpy().astype(int)

                for box, tid, conf, cls_id in zip(boxes, ids, confs, classes):
                    track_age[tid] += 1
                    x1, y1, x2, y2 = box.astype(int)
                    cx, cy = (x1+x2)//2, (y1+y2)//2

                    track_history[tid].append(TrackPoint(
                        frame=frame_idx,
                        cx=float(cx),
                        cy=float(cy),
                    ))

                    is_confirmed = track_age[tid] >= settings.TRACK_CONFIRM_FRAMES

                    frame_detections.append(Detection(
                        id=int(tid),
                        class_name=settings.CLASS_NAMES[cls_id],
                        confidence=round(float(conf), 4),
                        bbox=BoundingBox(
                            x1=float(x1), y1=float(y1),
                            x2=float(x2), y2=float(y2),
                            width=float(x2-x1), height=float(y2-y1),
                            center_x=float(cx), center_y=float(cy),
                        ),
                        is_confirmed=is_confirmed,
                    ))

            tracking_frames.append(TrackingFrame(
                frame_index=frame_idx,
                timestamp_ms=round((frame_idx / fps) * 1000, 2),
                detections=frame_detections,
            ))

        # Build TrackedObject summaries
        tracked_objects = []
        active_ids = set()
        if tracking_frames:
            last_frame = tracking_frames[-1]
            active_ids = {d.id for d in last_frame.detections}

        for tid, trail in track_history.items():
            tracked_objects.append(TrackedObject(
                track_id=int(tid),
                class_name="debris",
                trajectory=trail[-settings.TRACK_TRAIL_LENGTH:],
                last_seen_frame=trail[-1].frame,
                is_active=tid in active_ids,
            ))

        return TrackingResponse(
            success=True,
            total_frames=len(frames),
            fps=round(fps, 2),
            duration_seconds=round(len(frames) / fps, 2),
            unique_objects_detected=len(track_history),
            tracking_results=tracking_frames,
            tracked_objects=sorted(tracked_objects, key=lambda x: x.track_id),
        )

tracker = DebrisTracker()
