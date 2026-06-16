from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.tracker import tracker
from app.schemas.detection import TrackingResponse
from app.config import settings

router = APIRouter(prefix="/track", tags=["tracking"])

@router.post("/video", response_model=TrackingResponse)
async def track_video(file: UploadFile = File(...)):
    """
    Upload a video → get trajectories + tracking frames.
    Supports: MP4, AVI, MOV. Max 200/300 frames.
    """
    if file.content_type not in settings.ALLOWED_VIDEO_TYPES:
        # Check standard file extensions if content type detection is fuzzy
        ext = file.filename.split(".")[-1].lower() if file.filename else ""
        if ext not in ["mp4", "avi", "mov"]:
            raise HTTPException(
                status_code=415,
                detail=f"Unsupported video type: {file.content_type}. Use MP4, AVI, or MOV."
            )

    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.MAX_VIDEO_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"Video too large: {size_mb:.1f}MB. Max: {settings.MAX_VIDEO_SIZE_MB}MB"
        )

    try:
        result = tracker.track_video(content)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tracking failed: {str(e)}")
