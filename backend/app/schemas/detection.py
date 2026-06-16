from pydantic import BaseModel
from typing import Optional, List

class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float
    width: float
    height: float
    center_x: float
    center_y: float

class Detection(BaseModel):
    id: Optional[int] = None      # Track ID (set for video tracking)
    class_name: str               # "debris"
    confidence: float             # 0.0 - 1.0
    bbox: BoundingBox
    is_confirmed: bool = True     # False if track not yet confirmed

class TrackPoint(BaseModel):
    frame: int
    cx: float
    cy: float

class TrackedObject(BaseModel):
    track_id: int
    class_name: str
    trajectory: List[TrackPoint]  # Full motion history
    last_seen_frame: int
    is_active: bool

class DetectionResponse(BaseModel):
    success: bool
    image_width: int
    image_height: int
    detections: List[Detection]
    detection_count: int
    inference_time_ms: float
    annotated_image_base64: str   # Base64 encoded annotated image

class TrackingFrame(BaseModel):
    frame_index: int
    timestamp_ms: float
    detections: List[Detection]

class TrackingResponse(BaseModel):
    success: bool
    total_frames: int
    fps: float
    duration_seconds: float
    unique_objects_detected: int
    tracking_results: List[TrackingFrame]
    tracked_objects: List[TrackedObject]
    annotated_video_base64: Optional[str] = None  # For short videos only

class ModelInfo(BaseModel):
    model_name: str
    model_type: str          # "ONNX", "PyTorch", or "MOCK"
    classes: List[str]
    image_size: int
    conf_threshold: float
    iou_threshold: float
    tracker: str

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_type: str
    version: str = "1.0.0"
