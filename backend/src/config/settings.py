from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application configuration settings."""

    # Azure OpenAI Configuration
    azure_openai_api_key: str
    azure_openai_endpoint: str
    azure_openai_model: str = "gpt-4o-mini"
    azure_openai_api_version: str = "2024-02-15-preview"

    # Application Configuration
    app_name: str = "AI Readiness Accelerator"
    app_version: str = "1.0.0"
    debug: bool = False

    # Environment
    environment: str = "development"

    class Config:
        env_file = ".env"
        case_sensitive = False


def get_settings() -> Settings:
    """Get application settings."""
    return Settings()
