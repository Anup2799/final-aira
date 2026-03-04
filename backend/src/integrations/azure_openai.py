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
<<<<<<< HEAD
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
=======
            if not response:
                logger.error("Empty response received")
                return None
                
            # Clean the response
            cleaned = response.strip()
            
            # Log first 500 chars for debugging
            logger.info(f"Raw response (first 500 chars): {cleaned[:500]}")
            
            # Remove markdown code blocks
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            elif cleaned.startswith("```"):
                cleaned = cleaned[3:]
            
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            
            # Remove leading/trailing whitespace and newlines
            cleaned = cleaned.strip()
            
            # Find the first { and last } to extract JSON object
            start_idx = cleaned.find('{')
            end_idx = cleaned.rfind('}')
            
            if start_idx == -1 or end_idx == -1:
                logger.error(f"No JSON braces found in response. First 300 chars: {cleaned[:300]}")
                return None
            
            json_str = cleaned[start_idx:end_idx + 1]
            
            # Validate it looks like proper JSON
            if not json_str.strip().startswith('{') or not json_str.strip().endswith('}'):
                logger.error("Extracted JSON doesn't have proper braces")
                return None
            
            parsed = json.loads(json_str)
            
            # Verify it's a dictionary with expected fields
            if not isinstance(parsed, dict):
                logger.error("Parsed response is not a dictionary")
                return None
                
            if "customer_name" not in parsed:
                logger.error(f"Parsed response missing customer_name. Keys: {list(parsed.keys())}")
                return None
            
            logger.info(f"Valid JSON response parsed ({len(json_str)} chars)")
            return parsed

        except json.JSONDecodeError as e:
            logger.error(f"JSON decode error: {str(e)}")
            logger.error(f"Response excerpt: {response[:500]}...")
            return None
        except Exception as e:
            logger.error(f"Unexpected error parsing response: {str(e)}")
            logger.error(f"Response type: {type(response)}, length: {len(response) if response else 0}")
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
            return None
