from fastapi import APIRouter
from app.services.detector import detector
from app.schemas.detection import ModelInfo
from app.config import settings

router = APIRouter(prefix="/metrics", tags=["metrics"])

# Performance metrics from Kaggle evaluations
FINAL_METRICS = {
    "precision": 0.9950,
    "recall": 0.8950,
    "f1_score": 0.9423,
    "mAP_50": 0.9680,
    "mAP_50_95": 0.5100,
    "fps_gpu": 76.9,
    "fps_cpu": 13.5,
    "false_alarm_rate": 0.005,
    "training_epochs": 50,
    "dataset_size": 190,
    "note": "Evaluated on custom Space Debris Test Set (Kaggle T4)",
}

@router.get("/model", response_model=ModelInfo)
async def get_model_info():
    return ModelInfo(
        model_name="YOLOv8s Space Debris Detector",
        model_type=detector.model_type,
        classes=settings.CLASS_NAMES,
        image_size=settings.IMAGE_SIZE,
        conf_threshold=settings.CONF_THRESHOLD,
        iou_threshold=settings.IOU_THRESHOLD,
        tracker="ByteTrack",
    )

@router.get("/performance")
async def get_performance_metrics():
    """Returns model evaluation performance metrics."""
    return {
        "success": True,
        "metrics": FINAL_METRICS,
    }
