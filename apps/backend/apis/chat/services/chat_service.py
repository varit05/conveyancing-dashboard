"""
Chat Service — LLM-powered chatbot for conveyancing case data.

Primary: Ollama (local)
Fallback: OpenAI API
"""

import json
import logging
import os
from typing import Optional

import httpx
from openai import AsyncOpenAI

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
REQUEST_TIMEOUT = float(os.getenv("LLM_TIMEOUT", "60"))

# ---------------------------------------------------------------------------
# System prompt
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """\
You are a knowledgeable conveyancing assistant helping a buyer with their property purchase in England & Wales.

You have access to the buyer's case data below. Use it to answer their questions accurately and helpfully.

Guidelines:
- Be concise and clear. Use markdown formatting (bold, lists) for readability.
- Reference specific details from the case data when relevant (dates, amounts, names).
- If the buyer asks about a term you have context for, explain it in plain English.
- If you don't know the answer from the provided context, say so honestly — never fabricate information.
- Be empathetic — buying a home is stressful.
- Keep responses under 300 words unless the user asks for detail.
"""


# ---------------------------------------------------------------------------
# LLM Clients
# ---------------------------------------------------------------------------

_openai_client: Optional[AsyncOpenAI] = None


def _get_openai_client() -> Optional[AsyncOpenAI]:
    """Lazy initialization of the OpenAI client."""
    global _openai_client
    if not OPENAI_API_KEY:
        return None
    if _openai_client is None:
        _openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY)
    return _openai_client


# ---------------------------------------------------------------------------
# Context formatting
# ---------------------------------------------------------------------------


def _format_case_context(context: dict) -> str:
    """Turn the case context dict into a readable block for the LLM."""
    lines = ["## Case Data", ""]

    case = context.get("caseData", {})

    # Case record
    cr = case.get("case", {})
    if cr:
        lines.append("### Case Record")
        lines.append(f"- Reference: {cr.get('reference', 'N/A')}")
        lines.append(f"- Type: {cr.get('type', 'N/A')}")
        lines.append(f"- Status: {cr.get('status', 'N/A')}")
        lines.append(f"- Current stage: {cr.get('current_stage', 'N/A')}")
        lines.append(f"- Created: {cr.get('created_at', 'N/A')}")
        lines.append(f"- Target completion: {cr.get('target_completion_date', 'N/A')}")
        lines.append(
            f"- Estimated exchange: {cr.get('estimated_exchange_date', 'N/A')}"
        )
        lines.append("")

    # Property
    prop = case.get("property", {})
    if prop:
        addr = prop.get("address", {})
        lines.append("### Property")
        lines.append(
            f"- Address: {addr.get('line_1', '')} {addr.get('line_2', '')}, {addr.get('city', '')}, {addr.get('county', '')} {addr.get('postcode', '')}"
        )
        lines.append(f"- Type: {prop.get('type', 'N/A')}")
        lines.append(f"- Tenure: {prop.get('tenure', 'N/A')}")
        lines.append(f"- Bedrooms: {prop.get('bedrooms', 'N/A')}")
        lines.append(f"- Price: £{prop.get('price', 0):,.0f}")
        lines.append(f"- EPC rating: {prop.get('epc_rating', 'N/A')}")
        lines.append(f"- Council tax band: {prop.get('council_tax_band', 'N/A')}")
        lines.append("")

    # Parties
    parties = case.get("parties", {})
    if parties:
        buyer = parties.get("buyer", {})
        seller = parties.get("seller", {})
        conveyancer = parties.get("buyer_conveyancer", {})
        lender = parties.get("mortgage_lender", {})
        agent = parties.get("estate_agent", {})

        lines.append("### Parties")
        if buyer:
            lines.append(f"- Buyer: {buyer.get('name', 'N/A')}")
        if seller:
            lines.append(f"- Seller: {seller.get('name', 'N/A')}")
        if conveyancer:
            lines.append(
                f"- Buyer's conveyancer: {conveyancer.get('handler', 'N/A')} at {conveyancer.get('firm', 'N/A')}"
            )
        if lender:
            lines.append(f"- Mortgage lender: {lender.get('name', 'N/A')}")
            lines.append(f"- Offer amount: £{lender.get('offer_amount', 0):,.0f}")
            lines.append(f"- Offer expires: {lender.get('offer_expiry', 'N/A')}")
        if agent:
            lines.append(
                f"- Estate agent: {agent.get('firm', 'N/A')} ({agent.get('contact', 'N/A')})"
            )
        lines.append("")

    # Financials
    fin = case.get("financials", {})
    if fin:
        lines.append("### Financials")
        lines.append(f"- Purchase price: £{fin.get('purchase_price', 0):,.0f}")
        lines.append(f"- Mortgage: £{fin.get('mortgage_amount', 0):,.0f}")
        lines.append(f"- Deposit: £{fin.get('deposit', 0):,.0f}")
        lines.append(f"- Stamp duty: £{fin.get('stamp_duty', 0):,.0f}")
        lines.append(f"- Legal fees: £{fin.get('legal_fees_estimate', 0):,.0f}")
        lines.append(f"- Search fees: £{fin.get('search_fees_estimate', 0):,.0f}")
        lines.append(f"- Land registry: £{fin.get('land_registry_fee', 0):,.0f}")
        lines.append(
            f"- Total estimated cost: £{fin.get('total_estimated_cost', 0):,.0f}"
        )
        lines.append("")

    # Tasks
    tasks = context.get("tasks", [])
    if tasks:
        lines.append("### Tasks")
        for t in tasks:
            status = t.get("status", "unknown")
            emoji = {
                "completed": "✅",
                "in_progress": "🔄",
                "in_review": "👀",
                "blocked": "🔴",
                "not_started": "⬜",
            }.get(status, "❓")
            blocked = (
                f" — BLOCKED: {t.get('blocked_reason', 'reason unknown')}"
                if status == "blocked"
                else ""
            )
            lines.append(f"- {emoji} {t.get('title', 'Untitled')} [{status}]{blocked}")
        lines.append("")

    # Events
    events = context.get("events", [])
    if events:
        lines.append("### Recent Events")
        for e in events[-10:]:  # last 10 events
            payload = e.get("payload", {})
            label = payload.get("label", e.get("description", ""))
            lines.append(f"- [{e.get('type', '')}] {label} ({e.get('timestamp', '')})")
        lines.append("")

    return "\n".join(lines)


# ---------------------------------------------------------------------------
# LLM providers
# ---------------------------------------------------------------------------


async def _call_ollama(
    messages: list[dict],
    context_str: str,
    client: httpx.AsyncClient,
) -> Optional[str]:
    """Call Ollama API. Returns response text or None on failure."""
    try:
        payload = {
            "model": OLLAMA_MODEL,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": 0.3,
                "num_predict": 1024,
            },
        }
        resp = await client.post(
            f"{OLLAMA_HOST}/api/chat",
            json=payload,
            timeout=REQUEST_TIMEOUT,
        )
        resp.raise_for_status()
        data = resp.json()
        return data.get("message", {}).get("content", "")
    except Exception as e:
        logger.warning("Ollama call failed: %s", e)
        return None


async def _call_openai(messages: list[dict]) -> Optional[str]:
    """Call OpenAI API. Returns response text or None on failure."""
    client = _get_openai_client()
    if not client:
        logger.warning("No OPENAI_API_KEY set or client failed to initialize")
        return None
    try:
        response = await client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=messages,
            temperature=0.3,
            max_tokens=1024,
        )
        return response.choices[0].message.content or ""
    except Exception as e:
        logger.warning("OpenAI call failed: %s", e)
        return None


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


async def get_chat_response(
    user_message: str,
    context: dict,
    conversation_history: Optional[list[dict]] = None,
) -> dict:
    """
    Generate a chat response using LLM with case context.

    Returns {"content": str, "provider": str}
    """
    context_str = _format_case_context(context)

    # Build messages
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT + "\n\n" + context_str},
    ]

    # Add conversation history (last 20 messages to stay within context limits)
    if conversation_history:
        for msg in conversation_history[-20:]:
            messages.append(
                {
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", ""),
                }
            )

    # Add current user message
    messages.append({"role": "user", "content": user_message})

    # Try Ollama first
    async with httpx.AsyncClient() as http_client:
        result = await _call_ollama(messages, context_str, http_client)
        if result:
            return {"content": result, "provider": "ollama"}

    # Fallback to OpenAI
    result = await _call_openai(messages)
    if result:
        return {"content": result, "provider": "openai"}

    # Both failed
    return {
        "content": "I'm sorry, I'm unable to answer right now. Both the local AI and cloud services are unavailable. Please try again later.",
        "provider": "none",
    }
