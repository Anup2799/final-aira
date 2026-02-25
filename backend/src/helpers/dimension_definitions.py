"""Authoritative dimension definitions and level descriptions."""

DIMENSION_DEFINITIONS = {
    "AI Literacy & Adoption": {
        "description": "Organizational understanding and practical AI usage",
        "levels": {
            1: "limited understanding; no hands-on use",
            2: "some experimentation; skills/confidence vary",
            3: "basic understanding; early training underway",
            4: "consistent, supported usage across teams",
            5: "strong workforce-wide AI skills; continuous upskilling",
        },
    },
    "Data Quality & Accessibility": {
        "description": "Data governance, quality, and accessibility",
        "levels": {
            1: "data scattered/inconsistent",
            2: "some usable data; quality gaps",
            3: "data cleaning; basic standards",
            4: "governed, reliable AI-supporting data",
            5: "high-quality data driving automation & prediction",
        },
    },
    "Use Cases & Implementation": {
        "description": "AI use case identification and delivery",
        "levels": {
            1: "no use cases",
            2: "ideas; exploratory PoCs",
            3: "team-level pilots; siloed",
            4: "org-level prioritisation; coordinated delivery",
            5: "repeatable, governed, org-wide execution",
        },
    },
    "Technology & Platforms": {
        "description": "Technology infrastructure and platform maturity",
        "levels": {
            1: "limited integration; tech debt",
            2: "partial automation",
            3: "clear AI/automation plan",
            4: "integrated, stable platforms",
            5: "modern, optimised, AI-driven landscape",
        },
    },
    "Process Maturity": {
        "description": "Process standardization and automation",
        "levels": {
            1: "manual, inconsistent",
            2: "emerging consistency",
            3: "documented, repeatable",
            4: "monitored, automated",
            5: "continuously improved via AI insights",
        },
    },
    "Governance & Risk": {
        "description": "Governance frameworks and risk management",
        "levels": {
            1: "no governance",
            2: "informal guidance",
            3: "defined rules",
            4: "active monitoring",
            5: "proactive, embedded Responsible AI",
        },
    },
    "Vision & Value": {
        "description": "Strategic vision and value realization",
        "levels": {
            1: "no goals",
            2: "early efficiency ideas",
            3: "shared goals; metrics defined",
            4: "value tracked",
            5: "measurable long-term impact",
        },
    },
}

DIMENSION_NAMES = list(DIMENSION_DEFINITIONS.keys())


def get_dimension_definitions() -> dict:
    """Get all dimension definitions."""
    return DIMENSION_DEFINITIONS


def validate_dimension_name(name: str) -> bool:
    """Validate that dimension name matches exactly."""
    return name in DIMENSION_NAMES


def get_dimension_by_name(name: str) -> dict | None:
    """Get dimension definition by exact name."""
    return DIMENSION_DEFINITIONS.get(name)
