# AI Readiness Accelerator Plan Generation System

## Overview

This project implements a comprehensive **AI Readiness Accelerator Plan** generation system that:

1. **Accepts structured Q&A inputs** from a frontend form
2. **Pre-processes and validates** user input
3. **Determines maturity levels** for 7 AI readiness dimensions
4. **Calls Azure OpenAI (gpt-4o-mini)** with strict prompt engineering
5. **Generates deterministic assessments** following authoritative frameworks
6. **Outputs structured JSON** with 2 initiatives per dimension
7. **Optionally stores** results in a database

## Architecture

### Components

- **FastAPI Application** (`src/api/app.py`) - REST API server
- **Azure Functions** (`azure_functions/`) - Serverless deployment option
- **Evaluation Engine** (`src/engines/evaluation_engine.py`) - Core assessment logic
- **Azure OpenAI Integration** (`src/integrations/azure_openai.py`) - LLM calls
- **Helper Modules** - Validators, prompt templates, dimension mappings, level determination
- **Data Models** (`src/models/schemas.py`) - Pydantic schemas for input/output

### Data Flow

```
Frontend Input (JSON)
    ↓
[Validation] → Dimension Names, Required Fields
    ↓
[Level Determination] → Semantic matching of options to levels 1-5
    ↓
[Prompt Construction] → System + Developer + User prompts
    ↓
[Azure OpenAI Call] → gpt-4o-mini generates assessment
    ↓
[JSON Parsing & Validation] → Verify structure, initiatives, sentences
    ↓
[Output Formatting] → AcceleratorPlanOutput (7 dimensions × 2 initiatives)
    ↓
Frontend Response / Database Storage
```

## Installation

### Prerequisites

- Python 3.10+
- Azure OpenAI Service (gpt-4o-mini model)
- Azure Account (for Functions deployment)

### Setup

1. **Clone/Create project:**
   ```bash
   cd ai-readiness-accelerator
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your Azure OpenAI credentials:
   # - AZURE_OPENAI_API_KEY
   # - AZURE_OPENAI_ENDPOINT
   # - AZURE_OPENAI_MODEL (default: gpt-4o-mini)
   # - AZURE_OPENAI_API_VERSION (default: 2024-02-15-preview)
   ```

## Running Locally

### FastAPI Server

```bash
# Development server with auto-reload
python -m uvicorn src.api.app:app --reload --host 0.0.0.0 --port 8000

# Production server
python -m uvicorn src.api.app:app --host 0.0.0.0 --port 8000 --workers 4
```

Access the API:
- **Base URL:** `http://localhost:8000`
- **Docs:** `http://localhost:8000/docs` (Swagger UI)
- **ReDoc:** `http://localhost:8000/redoc`

### Azure Functions (Local)

```bash
# Install Azure Functions Core Tools first
# https://docs.microsoft.com/en-us/azure/azure-functions/functions-run-local

cd azure_functions
func start
```

## API Endpoints

### POST /api/v1/accelerator-plan

Generates AI Readiness Accelerator Plan.

**Request Example:**
```json
{
  "customer_name": "Acme Corporation",
  "domain": "Financial Services",
  "department": "Digital Innovation",
  "scope": "department-specific",
  "dimensions": [
    {
      "name": "AI Literacy & Adoption",
      "option": "Some experimentation; skills vary across teams",
      "comments": "Initial pilot programs underway"
    },
    {
      "name": "Data Quality & Accessibility",
      "option": "Data scattered and inconsistent across systems",
      "comments": "Legacy data silos present"
    },
    {
      "name": "Use Cases & Implementation",
      "option": "Ideas and exploratory PoCs in progress",
      "comments": null
    },
    {
      "name": "Technology & Platforms",
      "option": "Limited integration with significant tech debt",
      "comments": "Legacy systems dominate"
    },
    {
      "name": "Process Maturity",
      "option": "Manual and inconsistent processes",
      "comments": null
    },
    {
      "name": "Governance & Risk",
      "option": "Informal guidance only",
      "comments": "Ad-hoc risk management"
    },
    {
      "name": "Vision & Value",
      "option": "Early efficiency improvement ideas",
      "comments": null
    }
  ]
}
```

**Response Example:**
```json
{
  "customer_name": "Acme Corporation",
  "scope": "department-specific",
  "department": "Digital Innovation",
  "domain": "Financial Services",
  "dimensions": [
    {
      "dimension_name": "AI Literacy & Adoption",
      "level": 2,
      "band": "Emerging",
      "goal": "Establish foundational AI skills and consistent hands-on experience across the Digital Innovation team",
      "teams": ["L&D", "AI Innovation Squad"],
      "initiatives": [
        {
          "title": "Structured AI Foundation Program",
          "description": "Design and deliver a structured 12-week AI fundamentals curriculum for Digital Innovation team members, covering AI concepts, practical tools, and use-case identification. Work with L&D to customize content for financial services context and create role-specific learning paths. Outcome: 80%+ team completion with demonstrated hands-on capability in basic AI tools and techniques."
        },
        {
          "title": "Internal AI Expertise Hub",
          "description": "Establish a cross-functional AI practitioner community within Digital Innovation to share learnings, troubleshoot challenges, and mentor peers. Partner with AI Innovation Squad to facilitate monthly workshops, pair programming sessions, and knowledge documentation. Outcome: Sustained 40%+ active engagement and documented internal AI recipes for common use cases."
        }
      ]
    }
    // ... 6 more dimensions ...
  ]
}
```

### GET /api/v1/dimensions

Returns available dimensions and level definitions.

### GET /api/v1/teams

Returns available team options for initiative assignment.

### GET /health

Health check endpoint.

## Project Structure

```
ai-readiness-accelerator/
├── src/
│   ├── api/
│   │   └── app.py                 # FastAPI application
│   ├── config/
│   │   ├── settings.py            # Configuration management
│   │   └── __init__.py
│   ├── models/
│   │   ├── schemas.py             # Pydantic input/output schemas
│   │   └── __init__.py
│   ├── helpers/
│   │   ├── dimension_definitions.py  # Authoritative dimension definitions
│   │   ├── level_mapper.py           # Level determination logic
│   │   ├── prompt_templates.py       # Prompt engineering
│   │   ├── validators.py             # Input validation
│   │   └── __init__.py
│   ├── engines/
│   │   ├── evaluation_engine.py      # Core evaluation logic
│   │   └── __init__.py
│   └── integrations/
│       ├── azure_openai.py           # Azure OpenAI client
│       └── __init__.py
├── azure_functions/
│   ├── accelerator_plan_http/
│   │   ├── __init__.py            # Azure Function trigger
│   │   └── function_app.json      # Function configuration
│   ├── host.json                  # Azure Functions host config
│   └── local.settings.json        # Local development settings
├── requirements.txt               # Python dependencies
├── .env.example                   # Environment template
└── README.md                      # This file
```

## Key Features

### 1. Input Validation
- Validates all 7 dimensions are provided
- Exact dimension name matching
- Confirms required fields present
- Validates scope and department consistency

### 2. Level Determination
- Semantic matching of option text to level descriptions
- Deterministic (case/punctuation insensitive)
- Maps to single level (no blended levels)
- Comments enrich narrative but don't change level

### 3. Prompt Engineering
- **System Prompt:** Establishes AI Strategy Advisor role and governing principles
- **Developer Prompt:** Authoritative framework with 12 segments
  - Core framework and goal definition
  - Authoritative dimension levels (1-5)
  - Input structure expectations
  - Level assignment rules
  - Band mapping (Emerging/Developing/Advanced)
  - Team definitions
  - ZenseAI.Data organizational enablement modules
  - Band-specific initiative priorities
  - Scope and domain grounding rules
  - Guardrails (PII, vendor restrictions, scope limits)
  - Strict output format specification
- **User Prompt:** Structured JSON from frontend

### 4. Azure OpenAI Integration
- Uses gpt-4o-mini model
- Temperature = 0 for deterministic outputs
- Automatic JSON parsing and validation
- Error handling and retry logic

### 5. Evaluation Engine
- Determines readiness level for each dimension
- Maps to band (Emerging/Developing/Advanced)
- Generates next-level progression goals
- Creates 2 context-aware initiatives per dimension
- Assigns appropriate teams (AI Strategists, ZenLabs, AI Innovation Squad, DE&A, L&D)
- References ZenseAI.Data modules where relevant
- Respects scope (organisation-wide vs department-specific)
- Grounds initiatives in domain context

### 6. Output Structure
- Complete AcceleratorPlanOutput with all 7 dimensions
- Each dimension includes:
  - Current level (1-5)
  - Band classification
  - Next-level goal
  - Responsible teams
  - 2 initiatives (each with title and 3-sentence description)
- Initiative descriptions include WHAT, WHO, HOW, OUTCOME

## Configuration

### Environment Variables

Required for both FastAPI and Azure Functions:

```
AZURE_OPENAI_API_KEY           # Your Azure OpenAI API key
AZURE_OPENAI_ENDPOINT          # https://[resource].openai.azure.com/
AZURE_OPENAI_MODEL             # gpt-4o-mini (default)
AZURE_OPENAI_API_VERSION       # 2024-02-15-preview (default)
ENVIRONMENT                     # development or production
```

### Pydantic Settings

Settings are loaded from environment variables via `src/config/settings.py`.

## Testing

Create a test script `test_accelerator.py`:

```python
import json
from src.models.schemas import AcceleratorPlanInput

test_input = {
    "customer_name": "Test Company",
    "domain": "Technology",
    "department": "Innovation",
    "scope": "department-specific",
    "dimensions": [
        {"name": "AI Literacy & Adoption", "option": "Some experimentation", "comments": None},
        {"name": "Data Quality & Accessibility", "option": "Some usable data; quality gaps", "comments": None},
        {"name": "Use Cases & Implementation", "option": "Ideas; exploratory PoCs", "comments": None},
        {"name": "Technology & Platforms", "option": "Partial automation", "comments": None},
        {"name": "Process Maturity", "option": "Emerging consistency", "comments": None},
        {"name": "Governance & Risk", "option": "Informal guidance", "comments": None},
        {"name": "Vision & Value", "option": "Early efficiency ideas", "comments": None}
    ]
}

# Validate input
input_data = AcceleratorPlanInput(**test_input)
print("Input validated successfully")

# Call API
import requests
response = requests.post("http://localhost:8000/api/v1/accelerator-plan", json=test_input)
print(json.dumps(response.json(), indent=2))
```

## Deployment

### Azure Functions

```bash
# Install Azure CLI
# https://docs.microsoft.com/en-us/cli/azure/install-azure-cli

cd azure_functions

# Login to Azure
az login

# Create resource group
az group create --name ai-readiness-rg --location eastus

# Create storage account
az storage account create --name aireasgstorage --resource-group ai-readiness-rg --location eastus

# Create function app
az functionapp create --resource-group ai-readiness-rg --consumption-plan-location eastus --runtime python --runtime-version 3.11 --functions-version 4 --name ai-readiness-accelerator --storage-account aireasgstorage

# Deploy function
func azure functionapp publish ai-readiness-accelerator

# Set environment variables
az functionapp config appsettings set --name ai-readiness-accelerator --resource-group ai-readiness-rg --settings AZURE_OPENAI_API_KEY="your-key" AZURE_OPENAI_ENDPOINT="your-endpoint"
```

### FastAPI (Azure App Service)

```bash
# Create deployment package
pip install -r requirements.txt -t requirements

# Deploy to App Service (using VS Code or Azure CLI)
az webapp deployment source config-zip --resource-group ai-readiness-rg --name ai-readiness-accelerator --src-path deploy.zip
```

## Prompt Engineering Details

The system uses a three-layer prompt strategy:

### System Prompt
- Establishes role: AI Strategy Advisor
- Sets governing principles for deterministic evaluation
- Establishes authority hierarchy (Developer > User)
- Defines evaluation discipline and output constraints

### Developer Prompt
- **Segment 1:** Core framework, goal definition, progression rules
- **Segment 2:** Authoritative dimension definitions (7 dimensions × 5 levels)
- **Segment 3:** Expected input structure and field definitions
- **Segment 4:** Level assignment rules (semantic matching, no blending)
- **Segment 5:** Band mapping (Emerging/Developing/Advanced)
- **Segment 6:** Team definitions and assignment rules
- **Segment 7:** ZenseAI.Data organizational enablement modules
- **Segment 8:** Band-specific initiative priorities
- **Segment 9:** Scope rules (organisation-wide vs department-specific)
- **Segment 10:** Domain grounding rules
- **Segment 11:** Guardrails (PII, vendors, scope limits)
- **Segment 12:** Strict output format specification

### User Prompt
- Contains structured JSON from frontend
- Pre-processed with validated dimensions and assigned levels
- Includes customer context (name, domain, department)
- Optional comments enriched from user

## Error Handling

- **Input Validation Errors (400)** - Invalid input structure
- **Processing Errors (500)** - Azure OpenAI call failures
- **JSON Parsing Errors (500)** - Invalid LLM response format
- All errors logged with full context

## Performance

- **Single request latency:** ~3-10 seconds (Azure OpenAI call)
- **Concurrent capacity:** Scales with Azure infrastructure
- **Timeout:** 5 minutes (configurable in `host.json`)

## Future Enhancements

1. **Database Storage** - Save assessments with audit trail
2. **Caching Layer** - Cache LLM responses for identical inputs
3. **Benchmarking** - Compare customer against industry peers
4. **Roadmap Generation** - Multi-quarter implementation timelines
5. **Cost Analysis** - Initiative effort and resource estimation
6. **Monitoring Dashboard** - Track assessment trends over time

## Support & Documentation

- **API Documentation:** `/docs` (Swagger) or `/redoc` (ReDoc)
- **Azure Functions:** https://docs.microsoft.com/azure/azure-functions/
- **Azure OpenAI:** https://azure.microsoft.com/en-us/products/ai-services/openai-service/

## License

Proprietary - AI Strategy and Product Innovation Practice
