import os

from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "Property Analysis API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Environment
    ENVIRONMENT: str = "development"  # "development" or "production"

    # OLLAMA for local development
    OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
    OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

    # OpenAI Config
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    REQUEST_TIMEOUT = float(os.getenv("LLM_TIMEOUT", "60"))

    model_config = ConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
