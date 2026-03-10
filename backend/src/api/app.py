"""Flask application and routes."""

import logging
from flask import Flask, request, jsonify, abort, send_file
from flask_cors import CORS
from src.config.settings import get_settings
from src.models.schemas import AcceleratorPlanInput, AcceleratorPlanOutput
from src.integrations.azure_openai import AzureOpenAIClient
from src.engines.evaluation_engine import EvaluationEngine
from src.services.pdf_generator import generate_pdf
from pydantic import ValidationError
import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Initialize settings
settings = get_settings()

# Initialize Flask app
app = Flask(__name__)
app.config['APP_NAME'] = settings.app_name
app.config['APP_VERSION'] = settings.app_version

# Add CORS
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": "*",
        "supports_credentials": True
    }
})

# Initialize clients
openai_client = AzureOpenAIClient(settings)
evaluation_engine = EvaluationEngine(openai_client)


@app.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
    })


@app.route("/api/v1/accelerator-plan", methods=["POST"])
def generate_accelerator_plan():
    """
    Generate AI Readiness Accelerator Plan.

    Expects JSON payload matching AcceleratorPlanInput schema.

    Returns:
        JSON response with AcceleratorPlanOutput

    Raises:
        400: If validation fails
        500: If processing fails
    """
    try:
        # Get JSON data from request
        data = request.get_json()
        
        if not data:
            abort(400, description="No JSON payload provided")
        
        logger.info(f"Received request from {data.get('customer_name', 'Unknown')}")

        # Validate input using Pydantic
        try:
            input_data = AcceleratorPlanInput(**data)
        except ValidationError as e:
            logger.error(f"Validation error: {str(e)}")
            abort(400, description=str(e))

        # Evaluate and generate plan
        result = evaluation_engine.evaluate(input_data)

        if not result:
            abort(500, description="Failed to generate accelerator plan")

        logger.info(f"Successfully generated plan for {input_data.customer_name}")
        
        # Convert Pydantic model to dict for JSON response
        return jsonify(result.model_dump())

    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        abort(400, description=str(e))
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        import traceback
        logger.error(f"Full traceback:\n{traceback.format_exc()}")
        abort(500, description="Internal server error")


@app.route("/api/v1/dimensions", methods=["GET"])
def list_dimensions():
    """Get list of available dimensions."""
    from src.helpers.dimension_definitions import DIMENSION_DEFINITIONS

    return jsonify({
        "dimensions": [
            {
                "name": name,
                "description": data["description"],
                "levels": data["levels"],
            }
            for name, data in DIMENSION_DEFINITIONS.items()
        ]
    })


@app.route("/api/v1/teams", methods=["GET"])
def list_teams():
    """Get list of available teams."""
    teams = [
        "AI Strategists",
        "ZenLabs",
        "AI Innovation Squad",
        "DE&A",
        "L&D",
    ]
    return jsonify({"teams": teams})


@app.route("/api/v1/generate-pdf", methods=["POST"])
def generate_pdf_report():
    """
    Generate a PDF report for the AI Readiness Accelerator Plan.

    Expects JSON payload:
    {
        "user_details":    { name, emailId, designation, organizationName,
                             department, industryDomain, country },
        "input_readiness": { aiLiteracy: {level: '2'}, dataQuality: {level: '3'}, ... },
        "report_data":     <AcceleratorPlanOutput dict from /api/v1/accelerator-plan>
    }

    Returns:
        PDF file as an attachment download.
    """
    try:
        data = request.get_json()

        if not data:
            abort(400, description="No JSON payload provided")

        user_details    = data.get("user_details", {})
        input_readiness = data.get("input_readiness", {})
        report_data     = data.get("report_data", {})

        if not report_data:
            abort(400, description="report_data is required")

        logger.info(f"Generating PDF for: {user_details.get('name', 'Unknown')}")

        pdf_buffer = generate_pdf(user_details, input_readiness, report_data)

        customer = user_details.get("organizationName", "report").replace(" ", "_")
        timestamp = datetime.datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        filename  = f"AI_Readiness_Report_{customer}_{timestamp}.pdf"

        logger.info(f"PDF generated successfully: {filename}")

        return send_file(
            pdf_buffer,
            mimetype="application/pdf",
            as_attachment=True,
            download_name=filename,
        )

    except Exception as e:
        logger.error(f"PDF generation error: {str(e)}")
        import traceback
        logger.error(f"Full traceback:\n{traceback.format_exc()}")
        abort(500, description=f"PDF generation failed: {str(e)}")


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=8000,
        debug=False,
    )
