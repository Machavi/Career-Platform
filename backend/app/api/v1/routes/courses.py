from fastapi import APIRouter, Depends
from app.core.auth import get_current_user

router = APIRouter()

@router.get("/")
async def get_courses(current_user: dict = Depends(get_current_user)):
    return {"courses": []}

@router.post("/save")
async def save_course(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    return {"message": "Course saved", "user_id": user_id}