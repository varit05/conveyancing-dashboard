"""
Tests for the chat handler (request orchestration layer).
"""

from unittest.mock import AsyncMock, patch

import pytest
from fastapi import HTTPException

from apis.chat.handlers.chat_handler import handle_chat
from apis.chat.models.chat import ChatMessage


# ---------------------------------------------------------------------------
# handle_chat
# ---------------------------------------------------------------------------


class TestHandleChat:
    @pytest.mark.asyncio
    async def test_basic_request(self):
        mock_result = {"content": "Here's your case info.", "provider": "ollama"}
        with patch(
            "apis.chat.handlers.chat_handler.get_chat_response",
            AsyncMock(return_value=mock_result),
        ):
            result = await handle_chat(
                message="What's my case status?",
                context={"caseData": {"case": {"status": "in_progress"}}},
            )

        assert result == mock_result

    @pytest.mark.asyncio
    async def test_with_conversation_history(self):
        history = [
            ChatMessage(role="user", content="Hi"),
            ChatMessage(role="assistant", content="Hello!"),
        ]
        mock_result = {"content": "Follow-up answer", "provider": "ollama"}

        with patch(
            "apis.chat.handlers.chat_handler.get_chat_response",
            AsyncMock(return_value=mock_result),
        ) as mock_service:
            result = await handle_chat(
                message="Tell me more",
                context={"caseData": {}},
                conversation_history=history,
            )

        assert result == mock_result
        # Verify the service received the dict-converted history
        call_kwargs = mock_service.call_args.kwargs
        assert call_kwargs["conversation_history"] == [
            {"role": "user", "content": "Hi"},
            {"role": "assistant", "content": "Hello!"},
        ]

    @pytest.mark.asyncio
    async def test_empty_conversation_history(self):
        """Empty list is falsy, so handler converts it to None."""
        mock_result = {"content": "Answer", "provider": "ollama"}
        with patch(
            "apis.chat.handlers.chat_handler.get_chat_response",
            AsyncMock(return_value=mock_result),
        ) as mock_service:
            result = await handle_chat(
                message="Hello",
                context={"caseData": {}},
                conversation_history=[],
            )

        assert result == mock_result
        call_kwargs = mock_service.call_args.kwargs
        # Empty list is falsy → handler passes None to service
        assert call_kwargs["conversation_history"] is None

    @pytest.mark.asyncio
    async def test_service_error_raises_http_500(self):
        with patch(
            "apis.chat.handlers.chat_handler.get_chat_response",
            AsyncMock(side_effect=ValueError("LLM connection failed")),
        ):
            with pytest.raises(HTTPException) as exc_info:
                await handle_chat(
                    message="Hello",
                    context={"caseData": {}},
                )

        assert exc_info.value.status_code == 500
        assert "LLM connection failed" in exc_info.value.detail

    @pytest.mark.asyncio
    async def test_missing_conversation_history_is_ok(self):
        """handler should accept None history and pass None to service."""
        mock_result = {"content": "Answer", "provider": "ollama"}
        with patch(
            "apis.chat.handlers.chat_handler.get_chat_response",
            AsyncMock(return_value=mock_result),
        ) as mock_service:
            result = await handle_chat(
                message="Hello", context={"caseData": {}}
            )

        assert result == mock_result
        assert mock_service.call_args.kwargs["conversation_history"] is None