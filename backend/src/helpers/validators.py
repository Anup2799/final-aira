"""Input validation logic."""

from typing import Tuple
from src.models.schemas import AcceleratorPlanInput
from src.helpers.dimension_definitions import DIMENSION_NAMES


def validate_input(input_data: AcceleratorPlanInput) -> Tuple[bool, str]:
    """
    Validate input data against requirements.
    
    Args:
        input_data: Input data to validate
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    # Validate customer name
    if not input_data.customer_name or not input_data.customer_name.strip():
        return False, "customer_name is required and cannot be empty"

    # Validate dimensions
    if len(input_data.dimensions) != 7:
        return False, f"Exactly 7 dimensions required, received {len(input_data.dimensions)}"

    received_dimension_names = [d.name for d in input_data.dimensions]
    for dim_name in received_dimension_names:
        if dim_name not in DIMENSION_NAMES:
            return False, f"Unknown dimension: '{dim_name}'. Valid dimensions are: {', '.join(DIMENSION_NAMES)}"

    # Check all required dimensions are present
    missing_dimensions = set(DIMENSION_NAMES) - set(received_dimension_names)
    if missing_dimensions:
        return False, f"Missing dimensions: {', '.join(missing_dimensions)}"

    # Validate each dimension has option text
    for dim in input_data.dimensions:
        if not dim.option or not dim.option.strip():
            return False, f"Dimension '{dim.name}' has empty option text"

    # Validate scope if department is specified
    if input_data.department and not input_data.scope:
        input_data.scope = "department-specific"
    elif not input_data.scope:
        input_data.scope = "organisation-wide"

    # Validate scope value
    valid_scopes = ["organisation-wide", "department-specific"]
    if input_data.scope not in valid_scopes:
        return False, f"Invalid scope: '{input_data.scope}'. Valid values: {', '.join(valid_scopes)}"

    return True, ""


def validate_scope_and_department(
    scope: str, department: str | None
) -> Tuple[bool, str]:
    """Validate scope and department consistency."""
    if scope == "department-specific" and not department:
        return False, "Department required for department-specific scope"

    if scope == "organisation-wide" and department:
        # Warn but allow
        pass

    return True, ""
