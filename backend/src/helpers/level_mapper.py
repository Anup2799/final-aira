"""Level mapping and determination logic."""

from typing import Literal
from difflib import SequenceMatcher


def semantic_similarity(a: str, b: str) -> float:
    """Calculate semantic similarity between two strings."""
    return SequenceMatcher(None, a.lower(), b.lower()).ratio()


def determine_level_from_option(
    dimension_name: str, option_text: str, dimension_definitions: dict
) -> Literal[1, 2, 3, 4, 5]:
    """
    Determine readiness level by semantically matching option text to level descriptions.
    
    Args:
        dimension_name: Name of the dimension
        option_text: Selected option text from user
        dimension_definitions: Dictionary of dimension definitions
        
    Returns:
        Level (1-5) based on semantic matching
    """
    if dimension_name not in dimension_definitions:
        raise ValueError(f"Unknown dimension: {dimension_name}")

    levels = dimension_definitions[dimension_name]["levels"]
    option_lower = option_text.lower().strip()

    # Calculate similarity scores for each level
    scores = {}
    for level_num, description in levels.items():
        similarity = semantic_similarity(option_lower, description)
        scores[level_num] = similarity

    # Return the level with highest similarity
    assigned_level = max(scores.items(), key=lambda x: x[1])[0]
    return assigned_level


def level_to_band(level: Literal[1, 2, 3, 4, 5]) -> Literal["Emerging", "Developing", "Advanced"]:
    """Map readiness level to band."""
    if level in [1, 2]:
        return "Emerging"
    elif level == 3:
        return "Developing"
    else:  # 4, 5
        return "Advanced"


def is_valid_level(level: int) -> bool:
    """Validate that level is 1-5."""
    return level in [1, 2, 3, 4, 5]
