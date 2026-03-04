"""PDF Report Generator for AI Readiness Accelerator Plan."""

from io import BytesIO
import logging
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph,
    Spacer, PageBreak, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

logger = logging.getLogger(__name__)

# ─── Color Palette ────────────────────────────────────────────────────────────
BLUE_PRIMARY  = colors.HexColor('#1976d2')
BLUE_LIGHT    = colors.HexColor('#eef4ff')
BLUE_DARK     = colors.HexColor('#0d47a1')
GREEN_SUCCESS = colors.HexColor('#28a745')
GREEN_LIGHT   = colors.HexColor('#d4edda')
ORANGE_DEV    = colors.HexColor('#ff9800')
YELLOW_EMERG  = colors.HexColor('#ffc107')
GRAY_BORDER   = colors.HexColor('#dddddd')
GRAY_HEADER   = colors.HexColor('#f0f4f8')
GRAY_ROW      = colors.HexColor('#f9f9f9')
WHITE         = colors.white
BLACK         = colors.HexColor('#333333')
DARK_BOX      = colors.HexColor('#333333')

LEVEL_COLORS = {
    1: colors.HexColor('#B3CFFF'),
    2: colors.HexColor('#91ACE5'),
    3: colors.HexColor('#6F8ACB'),
    4: colors.HexColor('#4B6AB2'),
    5: colors.HexColor('#1F4B99'),
}

# ─── Dimension Static Content (mirrors frontend tableData) ───────────────────
DIMENSION_TABLE_DATA = [
    {
        "id": "aiLiteracy",
        "name": "AI Literacy & Adoption",
        "dimension": "AI Literacy &\nAdoption",
        "whatItIs": "How confident people are using AI to support everyday internal work, and whether they understand what it's good for and what it's not.",
        "whyItMatters": "If people don't understand or trust AI, it won't deliver productivity without adding risk.",
        "levels": [
            "People have limited understanding of how AI can improve internal work. Little to no hands-on use.",
            "Some individuals are testing AI tools, but skills and confidence vary.",
            "Most people understand the basics and how AI can support routine tasks. Early training underway.",
            "Teams use AI in a consistent, supported way to reduce manual effort and improve throughput.",
            "AI skills are strong across the workforce. People know how to use AI safely and effectively for day-to-day work, with continuous upskilling.",
        ],
    },
    {
        "id": "dataQuality",
        "name": "Data Quality & Accessibility",
        "dimension": "Data Quality &\nAccessibility",
        "whatItIs": "How accurate, organised and accessible your internal data is, across documents, logs, systems and records.",
        "whyItMatters": "AI depends completely on good data. Clean, accessible data reduces errors and enables reliable automation.",
        "levels": [
            "Key internal data (documents, logs, forms) is scattered, inconsistent or hard to access.",
            "Some usable data exists, but quality varies and gaps create reliability issues.",
            "Data is being cleaned and organised. There are basic standards for structure and access.",
            "Data is reliable, governed and accessible enough for AI to automate and assist internal processes.",
            "High-quality, well-governed internal data consistently fuels automation, prediction and smarter workflows.",
        ],
    },
    {
        "id": "useCases",
        "name": "Use Cases & Implementation",
        "dimension": "Use Cases &\nImplementation",
        "whatItIs": "The extent to which AI use cases are clearly identified, prioritised and translated into concrete actions (such as PoCs, pilots or planned implementations).",
        "whyItMatters": "Clear use-case identification ensures AI efforts focus on meaningful problems and progress toward real outcomes.",
        "levels": [
            "AI use cases are not clearly identified. There are no defined AI initiatives or agreed next steps.",
            "AI use cases are identified at a high level, often driven by ideas. Implementation is exploratory with PoCs.",
            "AI use cases are clearly framed around specific problems within individual teams. Efforts remain siloed.",
            "Priority AI use cases are agreed using shared criteria and reviewed at an organisation level. Implementation is coordinated.",
            "Use-case identification is structured and repeatable across the organisation. Implementation follows a standard, organisation-wide path.",
        ],
    },
    {
        "id": "technology",
        "name": "Technology & Platforms",
        "dimension": "Technology &\nPlatforms",
        "whatItIs": "How well your internal systems work together and whether they can support AI features, automation, and data flow.",
        "whyItMatters": "Disconnected or outdated tools restrict AI's impact. Better-integrated systems deliver greater efficiency and cost savings.",
        "levels": [
            "Internal tools and systems have limited ability to integrate or automate. Technical debt slows change.",
            "Some systems support automation or AI features, but usage is inconsistent.",
            "Clear plan for where automation and AI fit, and how internal tools connect to support it.",
            "Internal tools are integrated and stable, supporting AI workflows, automation and data exchange.",
            "Technology environment is modern, connected and optimised for continuous automation and AI-driven efficiencies.",
        ],
    },
    {
        "id": "process",
        "name": "Process Maturity",
        "dimension": "Process\nMaturity",
        "whatItIs": "How clearly your internal processes are defined, documented and followed across teams.",
        "whyItMatters": "AI can't automate messy or inconsistent workflows. Standardised processes help reduce effort and improve speed and reliability.",
        "levels": [
            "Processes vary widely by team. High manual effort, workarounds and rework.",
            "Some processes becoming more consistent. A few templates or shared steps emerging.",
            "Key internal processes are mapped, documented and repeatable.",
            "Processes are monitored, improving and increasingly automated to cut effort and cost.",
            "Processes are efficient, consistently automated and continually improved using AI insights and feedback loops.",
        ],
    },
    {
        "id": "governance",
        "name": "Governance & Risk",
        "dimension": "Governance\n& Risk",
        "whatItIs": "Your rules and oversight for using AI safely, including privacy, accuracy checks, approvals and accountability.",
        "whyItMatters": "Without governance, AI usage can introduce compliance, quality and accountability risks at scale.",
        "levels": [
            "No rules or oversight for how AI is used internally. People rely on judgement.",
            "Early guidance exists, but not fully applied. Approval steps unclear.",
            "Clear rules on acceptable use, data protection and review of AI-generated work.",
            "AI usage is monitored for quality, safety and compliance. Teams know how to escalate issues.",
            "Governance is proactive and embedded. Risk controls, transparency and quality checks support responsible, scalable AI use.",
        ],
    },
    {
        "id": "vision",
        "name": "Vision & Value",
        "dimension": "Vision\n& Value",
        "whatItIs": "A shared view of what AI is meant to achieve internally, and how you'll measure improvements in cost, speed, quality or productivity.",
        "whyItMatters": "Clear goals prevent wasted effort. A focused vision ensures AI drives meaningful business value, not experiments for their own sake.",
        "levels": [
            "No clear idea of how AI should improve internal work.",
            "Early thoughts about efficiency or reducing admin burden.",
            "Shared view of how AI improves productivity, quality and speed. Success measures defined.",
            "Value tracked: cost savings, time saved, fewer errors, faster throughput.",
            "AI is delivering measurable impact across internal operations and is part of long-term optimisation plans.",
        ],
    },
]

# Map dimension ID → name (same keys as frontend inputReadinessState)
DIMENSION_ID_TO_NAME = {d["id"]: d["name"] for d in DIMENSION_TABLE_DATA}


def _build_styles():
    """Build and return ReportLab paragraph styles."""
    styles = getSampleStyleSheet()

    base = dict(fontName="Helvetica", fontSize=8, leading=10, textColor=BLACK)

    custom = {
        "ReportTitle": ParagraphStyle("ReportTitle", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=18, textColor=WHITE,
            alignment=TA_LEFT, leading=22),
        "SubTitle": ParagraphStyle("SubTitle", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=11, textColor=BLUE_PRIMARY,
            alignment=TA_LEFT, leading=14),
        "BodyText": ParagraphStyle("BodyText", parent=styles["Normal"],
            **base, alignment=TA_LEFT),
        "BodyBold": ParagraphStyle("BodyBold", parent=styles["Normal"],
            **{**base, "fontName": "Helvetica-Bold"}, alignment=TA_LEFT),
        "CellText": ParagraphStyle("CellText", parent=styles["Normal"],
            fontName="Helvetica", fontSize=7, leading=9, textColor=BLACK),
        "CellBold": ParagraphStyle("CellBold", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=7, leading=9, textColor=BLUE_PRIMARY),
        "CellHeader": ParagraphStyle("CellHeader", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=7.5, leading=10,
            textColor=BLUE_PRIMARY, alignment=TA_CENTER),
        "CellCenter": ParagraphStyle("CellCenter", parent=styles["Normal"],
            fontName="Helvetica", fontSize=7, leading=9,
            textColor=BLACK, alignment=TA_CENTER),
        "CellWhite": ParagraphStyle("CellWhite", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=7.5, leading=9,
            textColor=WHITE, alignment=TA_CENTER),
        "SectionTitle": ParagraphStyle("SectionTitle", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=13, textColor=BLUE_PRIMARY,
            alignment=TA_LEFT, leading=16),
        "InitTitle": ParagraphStyle("InitTitle", parent=styles["Normal"],
            fontName="Helvetica-Bold", fontSize=7, leading=9, textColor=BLUE_PRIMARY),
        "SmallGray": ParagraphStyle("SmallGray", parent=styles["Normal"],
            fontName="Helvetica", fontSize=7, leading=9,
            textColor=colors.HexColor('#777777'), alignment=TA_CENTER),
    }
    return {**{k: styles[k] for k in styles.byName}, **custom}


# ─── Section 1: Header ────────────────────────────────────────────────────────

def _build_header(styles, user_details: dict) -> list:
    """Build the report header block."""
    elements = []

    # Blue banner
    header_data = [[
        Paragraph("AI READINESS ACCELERATOR PLAN", styles["ReportTitle"]),
    ]]
    header_table = Table(header_data, colWidths=["100%"])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE_PRIMARY),
        ("LEFTPADDING",  (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING",   (0, 0), (-1, -1), 14),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 14),
        ("ROUNDEDCORNERS", (0, 0), (-1, -1), [6, 6, 6, 6]),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 5*mm))

    # Assessment summary
    name        = user_details.get("name", "")
    dept        = user_details.get("department", "N/A") or "N/A"
    domain      = user_details.get("industryDomain", "")
    org         = user_details.get("organizationName", "")
    designation = user_details.get("designation", "")
    country     = user_details.get("country", "")
    email       = user_details.get("emailId", "")

    elements.append(Paragraph("Assessment Summary", styles["SubTitle"]))
    elements.append(Spacer(1, 2*mm))

    summary_data = [
        [Paragraph(f"<b>Name:</b> {name}", styles["BodyText"]),
         Paragraph(f"<b>Email:</b> {email}", styles["BodyText"])],
        [Paragraph(f"<b>Designation:</b> {designation}", styles["BodyText"]),
         Paragraph(f"<b>Organisation:</b> {org}", styles["BodyText"])],
        [Paragraph(f"<b>Department:</b> {dept}", styles["BodyText"]),
         Paragraph(f"<b>Industry Domain:</b> {domain}", styles["BodyText"])],
        [Paragraph(f"<b>Country:</b> {country}", styles["BodyText"]), Paragraph("", styles["BodyText"])],
    ]
    summary_table = Table(summary_data, colWidths=["50%", "50%"])
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE_LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.5, BLUE_PRIMARY),
        ("LEFTPADDING",  (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING",   (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 4),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 4*mm))

    # Green success box
    success_data = [[
        Paragraph(
            "✓  Assessment complete! Your dimension-wise accelerator recommendations are ready.",
            ParagraphStyle("SuccessText", fontName="Helvetica-Bold", fontSize=9,
                           textColor=colors.HexColor('#155724'), leading=12),
        )
    ]]
    success_table = Table(success_data, colWidths=["100%"])
    success_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), GREEN_LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor('#c3e6cb')),
        ("LEFTPADDING",  (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING",   (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 6),
    ]))
    elements.append(success_table)
    elements.append(Spacer(1, 4*mm))

    elements.append(HRFlowable(width="100%", thickness=1, color=BLUE_PRIMARY))
    elements.append(Spacer(1, 3*mm))
    elements.append(Paragraph("Detailed Framework & Recommendations", styles["SectionTitle"]))
    elements.append(Spacer(1, 4*mm))

    return elements


# ─── Section 2: Framework Table ───────────────────────────────────────────────

def _build_framework_table(styles, input_readiness: dict, page_width: float) -> list:
    """Build the dimension framework table with highlighted selected levels."""
    elements = []
    elements.append(Paragraph("AI Readiness Assessment Framework", styles["SubTitle"]))
    elements.append(Spacer(1, 3*mm))

    # Column widths (must sum to page_width)
    dim_w   = 55
    what_w  = 80
    why_w   = 75
    lvl_w   = (page_width - dim_w - what_w - why_w) / 5  # remaining / 5 level cols

    col_widths = [dim_w, what_w, why_w] + [lvl_w] * 5

    # Header row
    headers = [
        Paragraph("Readiness\nDimension", styles["CellHeader"]),
        Paragraph("What it is", styles["CellHeader"]),
        Paragraph("Why it matters", styles["CellHeader"]),
        Paragraph("Level 1", styles["CellHeader"]),
        Paragraph("Level 2", styles["CellHeader"]),
        Paragraph("Level 3", styles["CellHeader"]),
        Paragraph("Level 4", styles["CellHeader"]),
        Paragraph("Level 5", styles["CellHeader"]),
    ]

    # Build a reverse map: dimension name → selected level
    # input_readiness keys are like "aiLiteracy", values like {"level": "2"}
    name_to_level: dict = {}
    for dim_id, state in input_readiness.items():
        dim_name = DIMENSION_ID_TO_NAME.get(dim_id)
        lv = state.get("level")
        if dim_name and lv:
            try:
                name_to_level[dim_name] = int(lv)
            except (ValueError, TypeError):
                pass

    table_data = [headers]
    style_cmds = [
        # Header row styling
        ("BACKGROUND", (0, 0), (-1, 0), GRAY_HEADER),
        ("TEXTCOLOR",  (0, 0), (-1, 0), BLUE_PRIMARY),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, 0), 7.5),
        ("ALIGN",      (0, 0), (-1, 0), "CENTER"),
        ("VALIGN",     (0, 0), (-1, -1), "TOP"),
        ("BOX",        (0, 0), (-1, -1), 1, BLUE_PRIMARY),
        ("INNERGRID",  (0, 0), (-1, -1), 0.3, GRAY_BORDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, GRAY_ROW]),
        ("LEFTPADDING",  (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING",   (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 3),
    ]

    for row_idx, dim in enumerate(DIMENSION_TABLE_DATA, start=1):
        selected_level = name_to_level.get(dim["name"])

        dim_cell  = Paragraph(dim["dimension"], styles["CellBold"])
        what_cell = Paragraph(dim["whatItIs"],  styles["CellText"])
        why_cell  = Paragraph(dim["whyItMatters"], styles["CellText"])

        level_cells = []
        for i, level_text in enumerate(dim["levels"]):
            lv_num = i + 1
            txt_style = styles["CellText"]
            if selected_level == lv_num:
                txt_style = ParagraphStyle(
                    f"SelectedL{lv_num}",
                    parent=styles["CellText"],
                    fontName="Helvetica-Bold",
                    textColor=WHITE if lv_num >= 4 else BLACK,
                )
                style_cmds.append(
                    ("BACKGROUND", (3 + i, row_idx), (3 + i, row_idx), LEVEL_COLORS[lv_num])
                )
            level_cells.append(Paragraph(level_text, txt_style))

        table_data.append([dim_cell, what_cell, why_cell] + level_cells)

        # Left border accent on dimension column
        style_cmds.append(
            ("LINECOLOR", (0, row_idx), (0, row_idx), BLUE_PRIMARY)
        )

    tbl = Table(table_data, colWidths=col_widths, repeatRows=1)
    tbl.setStyle(TableStyle(style_cmds))
    elements.append(tbl)
    return elements


# ─── Section 3: Maturity Flow Diagram ─────────────────────────────────────────

def _build_maturity_flow(styles, report_data: dict, page_width: float) -> list:
    """Build the AI Readiness Maturity Flow diagram as a clean two-row table."""
    elements = []
    elements.append(Spacer(1, 6*mm))
    elements.append(Paragraph("AI Readiness Maturity Flow", styles["SubTitle"]))
    elements.append(Spacer(1, 3*mm))

    # Determine the highest band from the report
    band_order = {"Emerging": 1, "Developing": 2, "Advanced": 3}
    highest_band = "Emerging"
    highest_order = 0
    for dim in report_data.get("dimensions", []):
        band = dim.get("band", "")
        order = band_order.get(band, 0)
        if order > highest_order:
            highest_order = order
            highest_band = band

    # Stage definitions
    stages = [
        {"label": "AI Readiness\nAssessment", "req": "",
         "level_range": "",       "bg": DARK_BOX,     "tc": WHITE,
         "is_assessment": True,   "band": ""},
        {"label": "Emerging",               "req": "Foundation Setting",
         "level_range": "Level 1 & 2",      "bg": YELLOW_EMERG, "tc": BLACK,
         "is_assessment": False,  "band": "Emerging"},
        {"label": "Developing",             "req": "Value Optimisation",
         "level_range": "Level 3",          "bg": ORANGE_DEV,   "tc": WHITE,
         "is_assessment": False,  "band": "Developing"},
        {"label": "Advanced",               "req": "Advanced Expertise",
         "level_range": "Level 4 & 5",      "bg": GREEN_SUCCESS, "tc": WHITE,
         "is_assessment": False,  "band": "Advanced"},
    ]

    n = len(stages)
    # Divide page equally – no arrow columns, just 4 equal columns
    col_w = page_width / n

    # ── Row 1: stage name boxes ──────────────────────────────────────────────
    row1 = []
    row1_style = []
    for i, s in enumerate(stages):
        name_style = ParagraphStyle(
            f"StageName{i}", fontName="Helvetica-Bold", fontSize=9,
            leading=12, textColor=s["tc"], alignment=TA_CENTER,
        )
        row1.append(Paragraph(s["label"], name_style))
        row1_style += [
            ("BACKGROUND",    (i, 0), (i, 0), s["bg"]),
            ("TOPPADDING",    (i, 0), (i, 0), 10),
            ("BOTTOMPADDING", (i, 0), (i, 0), 10),
            ("LEFTPADDING",   (i, 0), (i, 0), 4),
            ("RIGHTPADDING",  (i, 0), (i, 0), 4),
        ]

    # ── Row 2: requirement boxes ─────────────────────────────────────────────
    row2 = []
    row2_style = []
    for i, s in enumerate(stages):
        if s["is_assessment"]:
            row2.append(Paragraph("", styles["CellText"]))
            row2_style.append(("BACKGROUND", (i, 0), (i, 0), WHITE))
        else:
            is_highlighted = s["band"] == highest_band
            req_style = ParagraphStyle(
                f"Req{i}", fontName="Helvetica-Bold", fontSize=8,
                leading=10, textColor=s["tc"], alignment=TA_CENTER,
            )
            sub_style = ParagraphStyle(
                f"Sub{i}", fontName="Helvetica", fontSize=7,
                leading=9, textColor=s["tc"], alignment=TA_CENTER,
            )
            cell_content = Paragraph(
                f"<b>{s['req']}</b><br/>({s['level_range']})",
                ParagraphStyle(
                    f"ReqCombined{i}",
                    fontName="Helvetica-Bold" if is_highlighted else "Helvetica",
                    fontSize=8, leading=11,
                    textColor=s["tc"], alignment=TA_CENTER,
                )
            )
            row2.append(cell_content)
            border = 2 if is_highlighted else 0.5
            row2_style += [
                ("BACKGROUND",    (i, 0), (i, 0), s["bg"]),
                ("BOX",           (i, 0), (i, 0), border, colors.HexColor('#aaaaaa')),
                ("TOPPADDING",    (i, 0), (i, 0), 8),
                ("BOTTOMPADDING", (i, 0), (i, 0), 8),
                ("LEFTPADDING",   (i, 0), (i, 0), 4),
                ("RIGHTPADDING",  (i, 0), (i, 0), 4),
            ]

    col_widths = [col_w] * n

    # Build first table (stage names)
    tbl1 = Table([row1], colWidths=col_widths)
    tbl1.setStyle(TableStyle(row1_style + [
        ("ALIGN",  (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, GRAY_BORDER),
        ("BOX",       (0, 0), (-1, -1), 0.5, GRAY_BORDER),
    ]))

    # Build second table (requirements)
    tbl2 = Table([row2], colWidths=col_widths)
    tbl2.setStyle(TableStyle(row2_style + [
        ("ALIGN",  (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, GRAY_BORDER),
        ("BOX",       (0, 0), (-1, -1), 0.5, GRAY_BORDER),
    ]))

    elements.append(tbl1)
    elements.append(Spacer(1, 1*mm))
    elements.append(tbl2)
    elements.append(Spacer(1, 3*mm))

    return elements


# ─── Section 4: Accelerator Plan Table ────────────────────────────────────────

def _build_accelerator_plan(styles, report_data: dict, page_width: float) -> list:
    """Build the dimension-specific accelerator plan table."""
    elements = []
    elements.append(Spacer(1, 6*mm))
    elements.append(Paragraph("Dimension-Specific Accelerator Plan", styles["SectionTitle"]))
    elements.append(Spacer(1, 3*mm))

    # Number prefix map for display
    NUMBER_MAP = {
        "AI Literacy & Adoption":       "1:",
        "Data Quality & Accessibility": "2:",
        "Use Cases & Implementation":   "3:",
        "Technology & Platforms":       "4:",
        "Process Maturity":             "5:",
        "Governance & Risk":            "6:",
        "Vision & Value":               "7:",
    }

    col_w = [page_width * 0.22, page_width * 0.28, page_width * 0.50]

    headers = [
        Paragraph("Dimension", styles["CellWhite"]),
        Paragraph("Readiness Details", styles["CellWhite"]),
        Paragraph("Accelerator Initiatives", styles["CellWhite"]),
    ]

    table_data = [headers]
    style_cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), BLUE_PRIMARY),
        ("TEXTCOLOR",  (0, 0), (-1, 0), WHITE),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, 0), 8),
        ("ALIGN",      (0, 0), (-1, 0), "CENTER"),
        ("VALIGN",     (0, 0), (-1, -1), "TOP"),
        ("BOX",        (0, 0), (-1, -1), 1, BLUE_PRIMARY),
        ("INNERGRID",  (0, 0), (-1, -1), 0.3, GRAY_BORDER),
        ("LEFTPADDING",  (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING",   (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 4),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, GRAY_ROW]),
    ]

    BAND_COLORS = {
        "Emerging":   YELLOW_EMERG,
        "Developing": ORANGE_DEV,
        "Advanced":   GREEN_SUCCESS,
    }
    BAND_TEXT = {
        "Emerging":   BLACK,
        "Developing": WHITE,
        "Advanced":   WHITE,
    }

    for row_idx, dim in enumerate(report_data.get("dimensions", []), start=1):
        dim_name = dim.get("dimension_name", "")
        prefix   = NUMBER_MAP.get(dim_name, "")
        level    = dim.get("level", "")
        band     = dim.get("band", "")
        goal     = dim.get("goal", "")
        teams    = dim.get("teams", [])
        if isinstance(teams, list):
            teams_str = ", ".join(teams)
        else:
            teams_str = str(teams)
        initiatives = dim.get("initiatives", [])

        # Column 1: Dimension name
        dim_cell = Paragraph(
            f"<b>{prefix} {dim_name}</b>",
            ParagraphStyle("DimCell", fontName="Helvetica-Bold", fontSize=7.5,
                           leading=10, textColor=BLUE_PRIMARY)
        )

        # Column 2: Details
        band_color = BAND_COLORS.get(band, GRAY_BORDER)
        band_tc    = BAND_TEXT.get(band, BLACK)
        level_color = LEVEL_COLORS.get(int(level), GRAY_BORDER) if level else GRAY_BORDER

        details_lines = [
            f"<b>Level:</b>  {level}   |   <b>Band:</b>  {band}",
            f"<b>Goal:</b>  {goal}",
            f"<b>Teams:</b>  {teams_str}",
        ]
        details_cell = Paragraph(
            "<br/>".join(details_lines),
            ParagraphStyle("DetailsCell", fontName="Helvetica", fontSize=7,
                           leading=11, textColor=BLACK)
        )

        # Column 3: Initiatives
        init_parts = []
        for i, init in enumerate(initiatives):
            title = init.get("title", "")
            desc  = init.get("description", "")
            init_parts.append(
                f"<b>{i+1}. {title}:</b> {desc}"
            )
        initiatives_cell = Paragraph(
            "<br/><br/>".join(init_parts),
            ParagraphStyle("InitCell", fontName="Helvetica", fontSize=6.8,
                           leading=9.5, textColor=BLACK)
        )

        table_data.append([dim_cell, details_cell, initiatives_cell])

        # Left border accent
        style_cmds.append(("LINECOLOR",   (0, row_idx), (0, row_idx), BLUE_PRIMARY))
        style_cmds.append(("LINEWIDTH",   (0, row_idx), (0, row_idx), 2))

    tbl = Table(table_data, colWidths=col_w, repeatRows=1)
    tbl.setStyle(TableStyle(style_cmds))
    elements.append(tbl)
    return elements


# ─── Footer ───────────────────────────────────────────────────────────────────

def _add_footer(canvas, doc):
    """Draw page footer on every page."""
    canvas.saveState()
    footer_y = 10 * mm
    canvas.setFont("Helvetica", 7)
    canvas.setFillColor(colors.HexColor('#777777'))
    canvas.drawString(doc.leftMargin, footer_y,
                      "Confidential | AI Readiness Accelerator | Zensar Technologies")
    canvas.drawRightString(doc.width + doc.leftMargin, footer_y,
                           f"Page {doc.page}")
    canvas.restoreState()


# ─── Main Entry Point ─────────────────────────────────────────────────────────

def generate_pdf(user_details: dict, input_readiness: dict, report_data: dict) -> BytesIO:
    """
    Generate the full AI Readiness Accelerator PDF report.

    Args:
        user_details:    Dict with name, emailId, designation, organizationName,
                         department, industryDomain, country.
        input_readiness: Dict mapping dimension IDs (e.g. 'aiLiteracy') to
                         {'level': '2', 'sentence': '...'}.
        report_data:     AcceleratorPlanOutput dict from the evaluation engine.

    Returns:
        BytesIO buffer containing the generated PDF.
    """
    buf = BytesIO()

    PAGE_SIZE  = landscape(A4)
    PAGE_W     = PAGE_SIZE[0]
    MARGIN     = 15 * mm
    USABLE_W   = PAGE_W - 2 * MARGIN

    doc = SimpleDocTemplate(
        buf,
        pagesize=PAGE_SIZE,
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=15 * mm,
        bottomMargin=20 * mm,
    )

    styles = _build_styles()
    elements = []

    # ── Section 1: Header + Summary ──
    elements.extend(_build_header(styles, user_details))

    # ── Section 2: Framework Table ──
    elements.append(PageBreak())
    elements.extend(_build_framework_table(styles, input_readiness, USABLE_W))

    # ── Section 3: Maturity Flow ──
    elements.append(PageBreak())
    elements.extend(_build_maturity_flow(styles, report_data, USABLE_W))

    # ── Section 4: Accelerator Plan ──
    elements.extend(_build_accelerator_plan(styles, report_data, USABLE_W))

    doc.build(elements, onFirstPage=_add_footer, onLaterPages=_add_footer)
    buf.seek(0)
    logger.info("PDF report generated successfully.")
    return buf
