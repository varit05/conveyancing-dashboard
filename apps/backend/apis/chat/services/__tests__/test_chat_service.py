"""
Tests for the chat service (context formatting, LLM provider logic).
"""

from unittest.mock import AsyncMock, patch

import httpx
import pytest

from apis.chat.services.chat_service import (
    _format_case_context,
    _call_ollama,
    _call_openai,
    get_chat_response,
)


# ---------------------------------------------------------------------------
# Fixtures — sample case context
# ---------------------------------------------------------------------------

SAMPLE_CONTEXT = {
    "caseData": {
        "case": {
            "reference": "CASE-001",
            "type": "purchase",
            "status": "in_progress",
            "current_stage": "pre-contract enquiries",
            "created_at": "2026-01-15",
            "target_completion_date": "2026-06-30",
            "estimated_exchange_date": "2026-05-15",
        },
        "property": {
            "address": {
                "line_1": "123 High Street",
                "city": "London",
                "county": "Greater London",
                "postcode": "SW1A 1AA",
            },
            "type": "flat",
            "tenure": "freehold",
            "bedrooms": 2,
            "price": 450000,
            "epc_rating": "C",
            "council_tax_band": "E",
        },
        "parties": {
            "buyer": {"name": "Alice Smith"},
            "seller": {"name": "Bob Jones"},
            "buyer_conveyancer": {
                "handler": "Claire Davis",
                "firm": "Davis & Co Solicitors",
            },
            "mortgage_lender": {
                "name": "Nationwide",
                "offer_amount": 360000,
                "offer_expiry": "2026-08-01",
            },
            "estate_agent": {
                "firm": "Foxtons",
                "contact": "020 1234 5678",
            },
        },
        "financials": {
            "purchase_price": 450000,
            "mortgage_amount": 360000,
            "deposit": 90000,
            "stamp_duty": 7500,
            "legal_fees_estimate": 1500,
            "search_fees_estimate": 800,
            "land_registry_fee": 200,
            "total_estimated_cost": 460000,
        },
    },
    "tasks": [
        {"title": "Submit mortgage application", "status": "completed"},
        {"title": "Conduct local search", "status": "in_progress"},
        {
            "title": "Review contract pack",
            "status": "blocked",
            "blocked_reason": "Waiting for seller",
        },
    ],
    "events": [
        {
            "type": "note_added",
            "payload": {"label": "Mortgage offer received"},
            "timestamp": "2026-03-10T09:00:00Z",
        },
        {
            "type": "status_change",
            "payload": {"label": "Stage changed to pre-contract enquiries"},
            "timestamp": "2026-03-12T14:30:00Z",
        },
    ],
}


# ---------------------------------------------------------------------------
# _format_case_context
# ---------------------------------------------------------------------------


class TestFormatCaseContext:
    def test_returns_expected_sections(self):
        result = _format_case_context(SAMPLE_CONTEXT)
        assert "## Case Data" in result
        assert "### Case Record" in result
        assert "### Property" in result
        assert "### Parties" in result
        assert "### Financials" in result
        assert "### Tasks" in result
        assert "### Recent Events" in result

    def test_case_reference(self):
        result = _format_case_context(SAMPLE_CONTEXT)
        assert "CASE-001" in result

    def test_property_price_formatted(self):
        result = _format_case_context(SAMPLE_CONTEXT)
        assert "£450,000" in result

    def test_blocked_task_has_reason(self):
        result = _format_case_context(SAMPLE_CONTEXT)
        assert "BLOCKED" in result
        assert "Waiting for seller" in result

    def test_events_only_shows_last_ten(self):
        many_events = [
            {"type": "test", "payload": {"label": f"Event {i}"}, "timestamp": ""}
            for i in range(15)
        ]
        ctx = {**SAMPLE_CONTEXT, "events": many_events}
        result = _format_case_context(ctx)
        assert result.count("[test]") == 10  # last 10 only

    def test_empty_context_produces_minimal_output(self):
        result = _format_case_context({"caseData": {}})
        assert "## Case Data" in result
        assert "### Case Record" not in result
        assert "### Property" not in result

    def test_context_without_tasks(self):
        ctx = {**SAMPLE_CONTEXT, "tasks": []}
        result = _format_case_context(ctx)
        assert "### Tasks" not in result

    def test_context_without_events(self):
        ctx = {**SAMPLE_CONTEXT, "events": []}
        result = _format_case_context(ctx)
        assert "### Recent Events" not in result


# ---------------------------------------------------------------------------
# _call_ollama
# ---------------------------------------------------------------------------


class TestCallOllama:
    @pytest.mark.asyncio
    async def test_successful_call(self):
        messages = [{"role": "user", "content": "Hello"}]
        mock_resp = AsyncMock(spec=httpx.Response)
        mock_resp.raise_for_status = AsyncMock()
        mock_resp.json.return_value = {
            "message": {"content": "Hello! How can I help?"}
        }

        async with httpx.AsyncClient() as client:
            with patch.object(client, "post", AsyncMock(return_value=mock_resp)):
                result = await _call_ollama(messages, "context", client)

        assert result == "Hello! How can I help?"

    @pytest.mark.asyncio
    async def test_http_error_returns_none(self):
        messages = [{"role": "user", "content": "Hello"}]

        async with httpx.AsyncClient() as client:
            with patch.object(
                client, "post", AsyncMock(side_effect=httpx.HTTPError("fail"))
            ):
                result = await _call_ollama(messages, "context", client)

        assert result is None

    @pytest.mark.asyncio
    async def test_missing_content_returns_empty_string(self):
        messages = [{"role": "user", "content": "Hello"}]
        mock_resp = AsyncMock(spec=httpx.Response)
        mock_resp.raise_for_status = AsyncMock()
        mock_resp.json.return_value = {"message": {}}

        async with httpx.AsyncClient() as client:
            with patch.object(client, "post", AsyncMock(return_value=mock_resp)):
                result = await _call_ollama(messages, "context", client)

        assert result == ""


# ---------------------------------------------------------------------------
# _call_openai
# ---------------------------------------------------------------------------


class TestCallOpenAI:
    @pytest.mark.asyncio
    async def test_no_api_key_returns_none(self):
        messages = [{"role": "user", "content": "Hello"}]
        with patch("apis.chat.services.chat_service.OPENAI_API_KEY", ""):
            result = await _call_openai(messages)
        assert result is None

    @pytest.mark.asyncio
    async def test_api_key_missing_client_returns_none(self):
        messages = [{"role": "user", "content": "Hello"}]
        with patch(
            "apis.chat.services.chat_service._get_openai_client", return_value=None
        ):
            result = await _call_openai(messages)
        assert result is None

    @pytest.mark.asyncio
    async def test_api_error_returns_none(self):
        messages = [{"role": "user", "content": "Hello"}]
        mock_client = AsyncMock()
        mock_client.chat.completions.create = AsyncMock(
            side_effect=Exception("API error")
        )
        with patch(
            "apis.chat.services.chat_service._get_openai_client",
            return_value=mock_client,
        ):
            result = await _call_openai(messages)
        assert result is None


# ---------------------------------------------------------------------------
# get_chat_response — high-level orchestration
# ---------------------------------------------------------------------------


class TestGetChatResponse:
    @pytest.mark.asyncio
    async def test_ollama_success(self):
        with patch(
            "apis.chat.services.chat_service._call_ollama",
            AsyncMock(return_value="Ollama answer"),
        ):
            with patch(
                "apis.chat.services.chat_service._call_openai",
                AsyncMock(return_value="OpenAI answer"),
            ):
                result = await get_chat_response("Hello", SAMPLE_CONTEXT)

        assert result == {"content": "Ollama answer", "provider": "ollama"}

    @pytest.mark.asyncio
    async def test_fallback_to_openai_when_ollama_fails(self):
        with patch(
            "apis.chat.services.chat_service._call_ollama",
            AsyncMock(return_value=None),
        ):
            with patch(
                "apis.chat.services.chat_service._call_openai",
                AsyncMock(return_value="OpenAI answer"),
            ):
                result = await get_chat_response("Hello", SAMPLE_CONTEXT)

        assert result == {"content": "OpenAI answer", "provider": "openai"}

    @pytest.mark.asyncio
    async def test_all_providers_fail_returns_fallback_message(self):
        with patch(
            "apis.chat.services.chat_service._call_ollama",
            AsyncMock(return_value=None),
        ):
            with patch(
                "apis.chat.services.chat_service._call_openai",
                AsyncMock(return_value=None),
            ):
                result = await get_chat_response("Hello", SAMPLE_CONTEXT)

        assert result["provider"] == "none"
        assert "unavailable" in result["content"].lower()

    @pytest.mark.asyncio
    async def test_conversation_history_included(self):
        history = [
            {"role": "user", "content": "What's my case status?"},
            {"role": "assistant", "content": "Your case is in progress."},
        ]

        with patch(
            "apis.chat.services.chat_service._call_ollama",
            AsyncMock(return_value="Follow-up answer"),
        ) as mock_ollama:
            with patch(
                "apis.chat.services.chat_service._call_openai",
                AsyncMock(return_value=None),
            ):
                await get_chat_response(
                    "Tell me more", SAMPLE_CONTEXT, conversation_history=history
                )

            call_messages = mock_ollama.call_args[0][0]
            roles = [m["role"] for m in call_messages]
            assert "system" in roles[0]
            assert "user" in roles[1]
            assert "assistant" in roles[2]
            assert "user" in roles[3]

    @pytest.mark.asyncio
    async def test_history_truncated_to_20_messages(self):
        history = [
            {"role": "user" if i % 2 == 0 else "assistant", "content": f"msg {i}"}
            for i in range(30)
        ]

        with patch(
            "apis.chat.services.chat_service._call_ollama",
            AsyncMock(return_value="Answer"),
        ) as mock_ollama:
            await get_chat_response(
                "Final message", SAMPLE_CONTEXT, conversation_history=history
            )

            call_messages = mock_ollama.call_args[0][0]
            # system prompt + 20 history + 1 current = 22
            assert len(call_messages) == 22