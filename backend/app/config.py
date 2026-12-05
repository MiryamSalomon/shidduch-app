"""
Application Configuration Module
=================================
Loads all environment variables into a single, typed, validated Settings object
using pydantic-settings. This is the **only** place in the codebase that reads
from the environment — every other module imports ``get_settings()`` instead of
calling ``os.getenv()`` directly.

Usage::

    from app.config import get_settings

    settings = get_settings()
    print(settings.mongodb_uri)
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env using an absolute path so Unicode/Hebrew directory names
# (e.g. "להעתיק לגיבוי") don't trip up pydantic-settings on Windows.
_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"

# Load the .env file into os.environ immediately so pydantic-settings
# picks up every key via environment variables (most reliable on Windows).
# override=True so .env values win over empty system environment variables.
load_dotenv(dotenv_path=_ENV_FILE, override=True, encoding="utf-8")


class Settings(BaseSettings):
    """
    Typed application settings, populated from environment variables.

    Each field maps to an environment variable of the same name (case-insensitive).
    For example, ``mongodb_uri`` reads from ``MONGODB_URI``.
    """

    # ── MongoDB ──────────────────────────────────────────────────────────
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "shidduch"

    # ── Authentication ───────────────────────────────────────────────────
    jwt_secret: str = "CHANGE_ME_TO_A_RANDOM_64_CHAR_HEX_STRING"
    jwt_expiry_hours: int = 8

    # ── OpenAI (embeddings) ───────────────────────────────────────────────
    openai_api_key: str = ""
    openai_embedding_model: str = "text-embedding-3-large"

    # ── Anthropic (reranking) ─────────────────────────────────────────────
    anthropic_api_key: str = ""
    anthropic_rerank_model: str = "claude-sonnet-4-6"

    # ── Application ──────────────────────────────────────────────────────
    cors_origins: str = "http://localhost:5173"
    log_level: str = "INFO"

    # ── Rate Limiting ────────────────────────────────────────────────────
    rate_limit_login: str = "10/minute"
    rate_limit_match: str = "30/hour"
    # Max AI match runs per matchmaker per rolling 24h (admins are exempt).
    match_runs_per_user_per_day: int = 20

    # ── Seeding (development only) ───────────────────────────────────────
    seed_admin_password: str = "admin123"

    model_config = SettingsConfigDict(
        # Also read from .env as a fallback (works on most systems).
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


def get_settings() -> Settings:
    """Return a fresh Settings instance — reads from os.environ on every call.
    load_dotenv() at module level ensures the .env values are always in os.environ.
    """
    return Settings()
