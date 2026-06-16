from fastapi import APIRouter

from .models.chat import ChatRequest, ChatResponse
from .handlers.chat_handler import handle_chat

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Handle a chat message and return an LLM-generated response."""
    result = await handle_chat(
        message=req.message,
        context=req.context,
        conversation_history=req.conversation_history,
    )
    return ChatResponse(**result)
