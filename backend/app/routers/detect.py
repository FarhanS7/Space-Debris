from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.detector import detector
from app.schemas.detection import DetectionResponse
from app.config import settings

router = APIRouter(prefix="/detect", tags=["detection"])

@router.post("/image", response_model=DetectionResponse)
async def detect_image(file: UploadFile = File(...)):
    """
    Upload an image → get bounding boxes + annotated image.
    Supports: JPG, PNG
    """
    # Validate content type
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported image type: {file.content_type}. Use JPG or PNG."
        )

    # Read bytes and validate file size
    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.MAX_IMAGE_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"Image too large: {size_mb:.1f}MB. Max: {settings.MAX_IMAGE_SIZE_MB}MB"
        )

    try:
        result = detector.detect_image(content)
        return result
    except ValueError as e:
        import logging
        logger = logging.getLogger("app.routers.detect")
        logger.error(f"ValueError during detection for file '{file.filename}' (size: {len(content)} bytes): {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        import logging
        logger = logging.getLogger("app.routers.detect")
        logger.error(f"Unexpected error during detection for file '{file.filename}': {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")
