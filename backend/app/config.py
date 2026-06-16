from pydantic_settings import BaseSettings
from pathlib import Path
from typing import List

class Settings(BaseSettings):
    # Model paths
    MODEL_ONNX_PATH: str = "model/best.onnx"
    MODEL_PT_PATH:   str = "model/best.pt"

    # Inference config
    CONF_THRESHOLD:  float = 0.25
    IOU_THRESHOLD:   float = 0.45
    IMAGE_SIZE:      int   = 1024
    CLASS_NAMES:     List[str]  = ["debris"]

    # Tracking config
    TRACK_CONFIRM_FRAMES: int = 3    # Min frames to confirm a track
    TRACK_TRAIL_LENGTH:   int = 30   # Trail history length

    # API config
    MAX_IMAGE_SIZE_MB: float = 20.0
    MAX_VIDEO_SIZE_MB: float = 200.0
    ALLOWED_IMAGE_TYPES: List[str] = ["image/jpeg", "image/png", "image/jpg"]
    ALLOWED_VIDEO_TYPES: List[str] = ["video/mp4", "video/avi", "video/mov"]

    # CORS settings
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://space-debris-frontend.vercel.app",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
