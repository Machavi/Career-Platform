from fastapi import APIRouter, Depends
from app.core.auth import get_current_user

router = APIRouter()

@router.get("/")
async def get_jobs(current_user: dict = Depends(get_current_user)):
    return {"jobs": []}

@router.post("/save")
async def save_job(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    return {"message": "Job saved", "user_id": user_id}