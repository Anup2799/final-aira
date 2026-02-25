from pydantic import BaseModel, Field
from typing import Optional, List, Literal


class DimensionInput(BaseModel):
    """Input schema for a dimension assessment."""

    name: str = Field(..., description="Exact dimension name")
    option: str = Field(..., description="Selected option text")
    comments: Optional[str] = Field(None, description="Additional comments")


class AcceleratorPlanInput(BaseModel):
    """Input schema for AI Readiness Accelerator Plan request."""

    customer_name: str = Field(..., description="Customer name")
    domain: Optional[str] = Field(None, description="Business domain")
    department: Optional[str] = Field(None, description="Department")
    scope: Optional[str] = Field(None, description="Scope specification")
    dimensions: List[DimensionInput] = Field(..., min_items=7, max_items=7)


class Initiative(BaseModel):
    """Initiative schema."""

    title: str
    description: str


class DimensionOutput(BaseModel):
    """Output schema for a dimension assessment."""

    dimension_name: str
    level: Literal[1, 2, 3, 4, 5]
    band: Literal["Emerging", "Developing", "Advanced"]
    goal: str
    teams: List[str]
    initiatives: List[Initiative]


class AcceleratorPlanOutput(BaseModel):
    """Output schema for AI Readiness Accelerator Plan."""

    customer_name: str
    scope: Literal["organisation-wide", "department-specific"]
    department: Optional[str] = None
    domain: Optional[str] = None
    dimensions: List[DimensionOutput]
