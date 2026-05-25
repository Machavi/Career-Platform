from fastapi import APIRouter, Depends, HTTPException
from app.core.auth import get_current_user
from app.core.config import settings
from pydantic import BaseModel
from typing import Any
from supabase import create_client

router = APIRouter()

def get_supabase():
    return create_client(settings.SUPABASE_URL, settings.supabase_service_key)

class CVPayload(BaseModel):
    content: Any

@router.get("/")
async def get_cv(current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = supabase.table("cvs") \
        .select("*") \
        .eq("user_id", current_user["user_id"]) \
        .order("updated_at", desc=True) \
        .limit(1) \
        .execute()
    
    if result.data:
        return {"cv": result.data[0]}
    return {"cv": None}

@router.post("/")
async def save_cv(payload: CVPayload, current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    user_id = current_user["user_id"]

    # Check if CV already exists for this user
    existing = supabase.table("cvs") \
        .select("id") \
        .eq("user_id", user_id) \
        .limit(1) \
        .execute()

    if existing.data:
        # Update existing
        result = supabase.table("cvs") \
            .update({"content": payload.content, "updated_at": "now()"}) \
            .eq("user_id", user_id) \
            .execute()
    else:
        # Insert new
        result = supabase.table("cvs") \
            .insert({"user_id": user_id, "content": payload.content}) \
            .execute()

    return {"message": "CV saved", "data": result.data}