"""
FastAPI backend for the conveyancing chatbot.

Provides a /api/chat endpoint that proxies user messages to an LLM
(Ollama primary, OpenAI fallback) along with case context.
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apis.chat import chat_router
from core.config import settings

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=settings.LOG_LEVEL,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title=settings.APP_NAME, version=settings.APP_VERSION)

# Allow the frontend dev server / nginx origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router, prefix="/api")


@app.get("/api/health")
async def health():
    """Health-check endpoint for Docker / load balancers."""
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Dev server
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
