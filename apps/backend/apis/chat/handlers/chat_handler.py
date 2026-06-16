"""
Chat handler — orchestrates the request/response lifecycle for the chat endpoint.

Responsible for:
  - Parsing and validating the incoming request payload
  - Transforming conversation history into the format the service expects
  - Calling the chat service
  - Interpreting service errors and raising appropriate HTTP exceptions
"""

import logging
from typing import Optional

from fastapi import HTTPException

from ..models.chat import ChatMessage
from ..services.chat_service import get_chat_response

logger = logging.getLogger(__name__)


async def handle_chat(
    message: str,
    context: dict,
    conversation_history: Optional[list[ChatMessage]] = None,
) -> dict:
    """
    Process a chat request and return an LLM-generated response.

    This function owns the request-handling orchestration so the route
    layer stays focused on HTTP concerns only.

    Returns a dict with ``content`` (str) and ``provider`` (str).
    """
    logger.info(
        "Chat request: %d chars, %d history messages",
        len(message),
        len(conversation_history) if conversation_history else 0,
    )

    history: Optional[list[dict]] = None
    if conversation_history:
        history = [m.model_dump() for m in conversation_history]

    try:
        result = await get_chat_response(
            user_message=message,
            context=context,
            conversation_history=history,
        )
    except Exception as e:
        logger.exception("Chat handler error")
        raise HTTPException(status_code=500, detail=str(e))

    return result
