"""Azure OpenAI integration layer."""

import json
import logging
from typing import Optional
from openai import AzureOpenAI
from src.config.settings import Settings

logger = logging.getLogger(__name__)


class AzureOpenAIClient:
    """Client for interacting with Azure OpenAI service."""

    def __init__(self, settings: Settings):
        """Initialize Azure OpenAI client."""
        self.settings = settings
        self.client = AzureOpenAI(
            api_key=settings.azure_openai_api_key,
            api_version=settings.azure_openai_api_version,
            azure_endpoint=settings.azure_openai_endpoint,
        )

    def generate_assessment(
        self,
        system_prompt: str,
        developer_prompt: str,
        user_prompt: str,
        temperature: float = 0.0,
        max_tokens: int = 4096,
    ) -> str:
        """
        Generate AI readiness assessment using Azure OpenAI.

        Args:
            system_prompt: System role definition
            developer_prompt: Developer/framework instructions
            user_prompt: User input and structured data
            temperature: Temperature for response generation (0 for deterministic)
            max_tokens: Maximum tokens in response

        Returns:
            Generated assessment as JSON string
        """
        try:
            logger.info(
                f"Calling Azure OpenAI ({self.settings.azure_openai_model}) "
                f"with {len(system_prompt)} chars system prompt"
            )

            response = self.client.chat.completions.create(
                model=self.settings.azure_openai_model,
                temperature=temperature,
                max_tokens=max_tokens,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"{developer_prompt}\n\n{user_prompt}"},
                ],
            )

            content = response.choices[0].message.content
            logger.info(f"Azure OpenAI response received ({len(content)} chars)")

            return content

        except Exception as e:
            logger.error(f"Azure OpenAI API error: {str(e)}")
            raise

    def validate_json_response(self, response: str) -> Optional[dict]:
        """
        Validate and parse JSON response from Azure OpenAI.

        Args:
            response: Raw response string from Azure OpenAI

        Returns:
            Parsed JSON as dict, or None if invalid
        """
        try:
            # Try to extract JSON from response (may contain markdown)
            if response.strip().startswith("```json"):
                response = response[7:]  # Remove ```json
            if response.strip().startswith("```"):
                response = response[3:]  # Remove ```
            if response.strip().endswith("```"):
                response = response[:-3]  # Remove trailing ```

            response = response.strip()
            parsed = json.loads(response)
            logger.info(f"Valid JSON response parsed ({len(response)} chars)")
            return parsed

        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON in response: {str(e)}")
            return None
