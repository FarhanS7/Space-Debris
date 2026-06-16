import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import detect, track, metrics
from app.services.detector import detector

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s"
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model on startup, cleanup on shutdown."""
    logger.info("🚀 Starting Space Debris Detection API...")
    try:
        detector.load_model()
        logger.info(f"✅ Model loaded. Type: {detector.model_type}")
    except Exception as e:
        logger.error(f"❌ Lifespan model load failed: {e}")
    yield
    logger.info("🛑 Shutting down API...")

app = FastAPI(
    title="Space Debris Detection API",
    description="FastAPI + ONNX/YOLO space debris detection and tracking server (supporting mock mode)",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(detect.router)
app.include_router(track.router)
app.include_router(metrics.router)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy" if detector.is_loaded else "degraded",
        "model_loaded": detector.is_loaded,
        "model_type": detector.model_type,
        "version": "1.0.0",
    }

@app.get("/")
async def root():
    return {
        "name": "Space Debris Detection API",
        "docs": "/docs",
        "health": "/health",
        "endpoints": {
            "detect_image": "POST /detect/image",
            "track_video":  "POST /track/video",
            "model_info":   "GET  /metrics/model",
            "performance":  "GET  /metrics/performance",
        }
    }
