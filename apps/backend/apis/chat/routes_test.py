"""
Integration tests for the chat API route (uses TestClient).
"""

from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apis.chat.routes import router

app = FastAPI()
app.include_router(router, prefix="/api")

client = TestClient(app)


class TestChatRoute:
    def test_chat_success(self):
        mock_result = {"content": "Mock answer", "provider": "ollama"}
        with patch(
            "apis.chat.routes.handle_chat",
            AsyncMock(return_value=mock_result),
        ):
            response = client.post(
                "/api/chat",
                json={
                    "message": "What's my case status?",
                    "context": {"caseData": {"case": {"status": "in_progress"}}},
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert data["content"] == "Mock answer"
        assert data["provider"] == "ollama"

    def test_chat_with_history(self):
        mock_result = {"content": "Follow-up answer", "provider": "ollama"}
        with patch(
            "apis.chat.routes.handle_chat",
            AsyncMock(return_value=mock_result),
        ):
            response = client.post(
                "/api/chat",
                json={
                    "message": "Tell me more",
                    "context": {"caseData": {}},
                    "conversation_history": [
                        {"role": "user", "content": "Hi"},
                        {"role": "assistant", "content": "Hello!"},
                    ],
                },
            )

        assert response.status_code == 200
        assert response.json()["content"] == "Follow-up answer"

    def test_chat_validation_error_missing_message(self):
        response = client.post(
            "/api/chat",
            json={
                "context": {"caseData": {}},
            },
        )
        assert response.status_code == 422

    def test_chat_validation_error_missing_context(self):
        response = client.post(
            "/api/chat",
            json={
                "message": "Hello",
            },
        )
        assert response.status_code == 422

    def test_chat_empty_message(self):
        mock_result = {"content": "Please provide a question.", "provider": "openai"}
        with patch(
            "apis.chat.routes.handle_chat",
            AsyncMock(return_value=mock_result),
        ):
            response = client.post(
                "/api/chat",
                json={
                    "message": "",
                    "context": {"caseData": {}},
                },
            )

        assert response.status_code == 200
