"""FastAPI application and routes."""

import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from src.config.settings import get_settings
from src.models.schemas import AcceleratorPlanInput, AcceleratorPlanOutput
from src.integrations.azure_openai import AzureOpenAIClient
from src.engines.evaluation_engine import EvaluationEngine

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Initialize settings
settings = get_settings()

# Initialize FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI Readiness Accelerator Plan Generation Service",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize clients
openai_client = AzureOpenAIClient(settings)
evaluation_engine = EvaluationEngine(openai_client)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
    }


@app.post("/api/v1/accelerator-plan", response_model=AcceleratorPlanOutput)
async def generate_accelerator_plan(input_data: AcceleratorPlanInput) -> AcceleratorPlanOutput:
    """
    Generate AI Readiness Accelerator Plan.

    Args:
        input_data: Structured Q&A form input from frontend

    Returns:
        AcceleratorPlanOutput with assessments for all 7 dimensions

    Raises:
        HTTPException: If validation or processing fails
    """
    try:
        logger.info(f"Received request from {input_data.customer_name}")

        # Evaluate and generate plan
        result = evaluation_engine.evaluate(input_data)

        if not result:
            raise HTTPException(
                status_code=500, detail="Failed to generate accelerator plan"
            )

        logger.info(f"Successfully generated plan for {input_data.customer_name}")
        return result

    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/api/v1/dimensions")
async def list_dimensions():
    """Get list of available dimensions."""
    from src.helpers.dimension_definitions import DIMENSION_DEFINITIONS

    return {
        "dimensions": [
            {
                "name": name,
                "description": data["description"],
                "levels": data["levels"],
            }
            for name, data in DIMENSION_DEFINITIONS.items()
        ]
    }


@app.get("/api/v1/teams")
async def list_teams():
    """Get list of available teams."""
    teams = [
        "AI Strategists",
        "ZenLabs",
        "AI Innovation Squad",
        "DE&A",
        "L&D",
    ]
    return {"teams": teams}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info",
    )
