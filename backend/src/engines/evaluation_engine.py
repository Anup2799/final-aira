"""Evaluation engine for AI readiness assessment."""

import json
import logging
from typing import Optional
from src.models.schemas import (
    AcceleratorPlanInput,
    AcceleratorPlanOutput,
    DimensionOutput,
    Initiative,
)
from src.helpers.dimension_definitions import (
    get_dimension_definitions,
    validate_dimension_name,
)
from src.helpers.level_mapper import determine_level_from_option, level_to_band
from src.helpers.prompt_templates import (
    get_system_prompt,
    get_developer_prompt,
    get_user_prompt,
    format_dimension_definitions_for_prompt,
)
from src.helpers.validators import validate_input
from src.integrations.azure_openai import AzureOpenAIClient

logger = logging.getLogger(__name__)


class EvaluationEngine:
    """Engine for evaluating AI readiness and generating accelerator plans."""

    def __init__(self, openai_client: AzureOpenAIClient):
        """Initialize evaluation engine."""
        self.openai_client = openai_client
        self.dimension_definitions = get_dimension_definitions()

    def evaluate(self, input_data: AcceleratorPlanInput) -> Optional[AcceleratorPlanOutput]:
        """
        Evaluate AI readiness and generate accelerator plan.

        Args:
            input_data: Structured input from frontend

        Returns:
            Complete accelerator plan output, or None if processing fails
        """
        # Step 1: Validate input
        is_valid, error_msg = validate_input(input_data)
        if not is_valid:
            logger.error(f"Input validation failed: {error_msg}")
            raise ValueError(error_msg)

        logger.info(f"Processing assessment for {input_data.customer_name}")

        # Step 2: Determine levels for each dimension
        dimension_levels = {}
        for dimension in input_data.dimensions:
            if not validate_dimension_name(dimension.name):
                raise ValueError(f"Invalid dimension name: {dimension.name}")

            level = determine_level_from_option(
                dimension.name, dimension.option, self.dimension_definitions
            )
            dimension_levels[dimension.name] = level
            logger.info(f"  {dimension.name}: Level {level}")

        # Step 3: Build prompts
<<<<<<< HEAD
        dimension_defs_text = format_dimension_definitions_for_prompt(
            self.dimension_definitions
        )
        system_prompt = get_system_prompt()
        developer_prompt = get_developer_prompt(dimension_defs_text)

        # Prepare user input as JSON
        user_input_json = input_data.model_dump_json(exclude_none=True)
        user_prompt = get_user_prompt(user_input_json)
=======
        try:
            dimension_defs_text = format_dimension_definitions_for_prompt(
                self.dimension_definitions
            )
            logger.info(f"Formatted dimension definitions ({len(dimension_defs_text)} chars)")
            
            system_prompt = get_system_prompt()
            logger.info(f"System prompt ready ({len(system_prompt)} chars)")
            
            developer_prompt = get_developer_prompt(dimension_defs_text)
            logger.info(f"Developer prompt ready ({len(developer_prompt)} chars)")

            # Prepare user input as JSON
            user_input_json = input_data.model_dump_json(exclude_none=True)
            logger.info(f"User input JSON ready ({len(user_input_json)} chars)")
            logger.info(f"User input preview: {user_input_json[:200]}...")
            
            user_prompt = get_user_prompt(user_input_json)
            logger.info(f"User prompt ready ({len(user_prompt)} chars)")
        except Exception as e:
            logger.error(f"Error building prompts: {str(e)}")
            logger.error(f"Error type: {type(e).__name__}")
            import traceback
            logger.error(f"Traceback: {traceback.format_exc()}")
            raise
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5

        # Step 4: Call Azure OpenAI
        logger.info("Calling Azure OpenAI for assessment generation")
        response_text = self.openai_client.generate_assessment(
            system_prompt, developer_prompt, user_prompt
        )

        # Step 5: Parse and validate response
        parsed_response = self.openai_client.validate_json_response(response_text)
        if not parsed_response:
            logger.error("Failed to parse OpenAI response as JSON")
<<<<<<< HEAD
=======
            logger.error(f"Response preview: {response_text[:500]}...")
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
            raise ValueError("Invalid response format from Azure OpenAI")

        # Step 6: Build output object
        try:
<<<<<<< HEAD
=======
            logger.info(f"Building output from parsed response with {len(parsed_response.get('dimensions', []))} dimensions")
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
            output = self._build_output(input_data, parsed_response)
            logger.info(f"Assessment complete for {input_data.customer_name}")
            return output
        except Exception as e:
            logger.error(f"Failed to build output: {str(e)}")
<<<<<<< HEAD
=======
            logger.error(f"Parsed response type: {type(parsed_response)}")
            logger.error(f"Parsed response keys: {list(parsed_response.keys()) if isinstance(parsed_response, dict) else 'Not a dict'}")
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
            raise

    def _build_output(
        self, input_data: AcceleratorPlanInput, llm_response: dict
    ) -> AcceleratorPlanOutput:
        """
        Build output object from input and LLM response.

        Args:
            input_data: Original input
            llm_response: Parsed LLM response

        Returns:
            Complete AcceleratorPlanOutput
        """
        # Validate LLM response structure
        if "dimensions" not in llm_response:
            raise ValueError("LLM response missing 'dimensions' field")

        # Map level to band
        def level_to_band(level: int) -> str:
            if level in [1, 2]:
                return "Emerging"
            elif level == 3:
                return "Developing"
            else:  # level 4, 5
                return "Advanced"

        # Build dimensions list
        dimensions_output = []
        for dim_data in llm_response.get("dimensions", []):
            # Extract dimension name (handle both "name" and "dimension_name" keys)
            dimension_name = dim_data.get("dimension_name") or dim_data.get("name")
            
            # Get level and calculate band
            level = dim_data.get("level", 1)
            band = level_to_band(level)
            
<<<<<<< HEAD
            # Extract teams from initiatives or use default
            teams = dim_data.get("teams", ["AI Strategists", "ZenLabs"])
            if isinstance(teams, str):
=======
            # Extract teams or assign based on dimension
            teams = dim_data.get("teams")
            if not teams or (isinstance(teams, list) and set(teams) == {"AI Strategists", "ZenLabs"}):
                # Assign relevant teams based on dimension
                if dimension_name == "AI Literacy & Adoption":
                    teams = ["AI Strategists", "L&D"]
                elif dimension_name == "Data Quality & Accessibility":
                    teams = ["DE&A", "AI Strategists"]
                elif dimension_name == "Use Cases & Implementation":
                    teams = ["AI Innovation Squad", "AI Strategists"]
                elif dimension_name == "Technology & Platforms":
                    teams = ["ZenLabs", "AI Strategists"]
                elif dimension_name == "Process Maturity":
                    teams = ["ZenLabs", "DE&A"]
                elif dimension_name == "Governance & Risk":
                    teams = ["AI Strategists", "DE&A"]
                elif dimension_name == "Vision & Value":
                    teams = ["AI Strategists"]
                else:
                    teams = ["AI Strategists", "ZenLabs"]
            elif isinstance(teams, str):
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
                teams = [teams]
            
            # Convert initiatives format
            initiatives = []
            for init in dim_data.get("initiatives", []):
                # Handle both formats: {title, description} and {WHAT, WHO, HOW, OUTCOME}
                if "title" in init and "description" in init:
                    # Already in correct format
                    initiatives.append(
                        Initiative(title=init["title"], description=init["description"])
                    )
                else:
                    # Convert from WHAT/WHO/HOW/OUTCOME format
                    what = init.get("WHAT", "")
                    who = init.get("WHO", "")
                    how = init.get("HOW", "")
                    outcome = init.get("OUTCOME", "")
                    
                    title = what if what else "Initiative"
                    description = f"{what} {who} {how} {outcome}".strip() if any([who, how, outcome]) else ""
                    
                    initiatives.append(
                        Initiative(title=title, description=description)
                    )
            
            dimension_output = DimensionOutput(
                dimension_name=dimension_name,
                level=level,
                band=band,
<<<<<<< HEAD
                goal=dim_data.get("goal", ""),
=======
                goal=dim_data.get("goal", "") or self._generate_default_goal(dimension_name, level),
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
                teams=teams,
                initiatives=initiatives,
            )
            dimensions_output.append(dimension_output)

        # Determine scope
        scope = input_data.scope if input_data.scope else "organisation-wide"
        if input_data.department:
            scope = "department-specific"

        # Build output
        output = AcceleratorPlanOutput(
            customer_name=input_data.customer_name,
            scope=scope,
            department=input_data.department,
            domain=input_data.domain,
            dimensions=dimensions_output,
        )

        return output

<<<<<<< HEAD
=======
    def _generate_default_goal(self, dimension_name: str, level: int) -> str:
        """
        Generate a default goal statement for a dimension based on its level.
        
        Args:
            dimension_name: Name of the dimension
            level: Current maturity level (1-5)
            
        Returns:
            Default goal statement based on level:
            - Level 1 & 2: "Foundation Setting"
            - Level 3: "Value optimisation"
            - Level 4 & 5: "Advance Expertise"
        """
        if level in [1, 2]:
            return "Foundation Setting"
        elif level == 3:
            return "Value optimisation"
        else:  # level 4 or 5
            return "Advance Expertise"

>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
    def validate_output_structure(self, output: dict) -> bool:
        """
        Validate output structure against schema.

        Args:
            output: Output dictionary to validate

        Returns:
            True if valid, False otherwise
        """
        required_fields = ["customer_name", "scope", "dimensions"]
        if not all(field in output for field in required_fields):
            return False

        if not isinstance(output.get("dimensions"), list):
            return False

        if len(output["dimensions"]) != 7:
            return False

        for dim in output["dimensions"]:
            required_dim_fields = [
                "dimension_name",
                "level",
                "band",
                "goal",
                "teams",
                "initiatives",
            ]
            if not all(field in dim for field in required_dim_fields):
                return False

<<<<<<< HEAD
            if len(dim.get("initiatives", [])) != 2:
=======
            if len(dim.get("initiatives", [])) != 3:
>>>>>>> 60718c47de48ad79434de6c5033b042983eec7b5
                return False

            for initiative in dim["initiatives"]:
                if not all(field in initiative for field in ["title", "description"]):
                    return False

                # Validate 3-sentence requirement
                description = initiative["description"]
                sentences = [s.strip() for s in description.split(".") if s.strip()]
                if len(sentences) < 3:
                    return False

        return True
