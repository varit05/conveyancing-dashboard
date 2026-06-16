"""
Tests for the chat request/response models.
"""

from apis.chat.models.chat import ChatMessage, ChatRequest, ChatResponse


class TestChatMessage:
    def test_basic_message(self):
        msg = ChatMessage(role="user", content="Hello")
        assert msg.role == "user"
        assert msg.content == "Hello"

    def test_assistant_message(self):
        msg = ChatMessage(role="assistant", content="Hi there!")
        assert msg.role == "assistant"
        assert msg.content == "Hi there!"

    def test_empty_content(self):
        msg = ChatMessage(role="user", content="")
        assert msg.content == ""


class TestChatRequest:
    def test_minimal_request(self):
        req = ChatRequest(message="Hello", context={"caseData": {}})
        assert req.message == "Hello"
        assert req.context == {"caseData": {}}
        assert req.conversation_history is None

    def test_request_with_history(self):
        history = [
            ChatMessage(role="user", content="Hi"),
            ChatMessage(role="assistant", content="Hello!"),
        ]
        req = ChatRequest(
            message="What's my completion date?",
            context={"caseData": {}},
            conversation_history=history,
        )
        assert req.message == "What's my completion date?"
        assert req.conversation_history is not None
        assert len(req.conversation_history) == 2
        assert req.conversation_history[0].role == "user"
        assert req.conversation_history[1].role == "assistant"

    def test_request_empty_context(self):
        req = ChatRequest(message="Hello", context={})
        assert req.context == {}


class TestChatResponse:
    def test_ollama_response(self):
        resp = ChatResponse(content="Here is your case info.", provider="ollama")
        assert resp.content == "Here is your case info."
        assert resp.provider == "ollama"

    def test_openai_response(self):
        resp = ChatResponse(content="Fallback answer.", provider="openai")
        assert resp.provider == "openai"

    def test_none_provider(self):
        resp = ChatResponse(content="Service unavailable.", provider="none")
        assert resp.provider == "none"