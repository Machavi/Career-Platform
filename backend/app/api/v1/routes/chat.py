from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.core.config import settings
from pydantic import BaseModel
from typing import List
from supabase import create_client
from groq import Groq

router = APIRouter()

def get_supabase():
    return create_client(settings.SUPABASE_URL, settings.supabase_service_key)

class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]

SYSTEM_PROMPT = """You are a helpful career assistant for young South Africans looking for work.
You help users with:
- Writing and improving their CVs
- Preparing for job interviews
- Finding job opportunities in South Africa
- Career advice and guidance
- Identifying skills gaps and suggesting free courses

Be encouraging, practical, and specific to the South African job market.
Keep responses concise and actionable."""

@router.get("/")
async def get_messages(current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = supabase.table("chat_messages") \
        .select("*") \
        .eq("user_id", current_user["user_id"]) \
        .order("created_at", desc=False) \
        .execute()
    return {"messages": result.data}

@router.post("/")
async def send_message(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["user_id"]
    supabase = get_supabase()

    last_user_msg = request.messages[-1].content

    # Save user message to DB
    supabase.table("chat_messages").insert({
        "user_id": user_id,
        "role": "user",
        "content": last_user_msg
    }).execute()

    # Call Groq
    client = Groq(api_key=settings.GROQ_API_KEY)
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            *[{"role": m.role, "content": m.content} for m in request.messages]
        ],
        max_tokens=1024,
    )
    assistant_reply = response.choices[0].message.content

    # Save assistant reply to DB
    supabase.table("chat_messages").insert({
        "user_id": user_id,
        "role": "assistant",
        "content": assistant_reply
    }).execute()

    return {"reply": assistant_reply}