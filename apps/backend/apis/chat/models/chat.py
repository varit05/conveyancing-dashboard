from typing import Optional

from pydantic import BaseModel

# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    context: dict  # CaseData + tasks + events — same shape as ChatContext on frontend
    conversation_history: Optional[list[ChatMessage]] = None


class ChatResponse(BaseModel):
    content: str
    provider: str  # "ollama" | "openai" | "none"
