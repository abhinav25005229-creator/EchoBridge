import json
import re
import logging
import httpx

from config import AI_API_KEY, AI_BASE_URL, AI_MODEL, AI_ENABLED


# ==========================================================
# LOGGING
# ==========================================================

logger = logging.getLogger("EchoBridge.AI")


# ==========================================================
# CATEGORY + DEPARTMENT DEFINITIONS
# ==========================================================

CATEGORY_DEPARTMENTS = {
    "Streetlight/Electricity": "Electrical Department",
    "Garbage/Sanitation": "Sanitation Department",
    "Water issue": "Water Department",
    "Road damage": "Roads Department",
    "Drainage": "Drainage Department",
    "Public safety": "Public Safety Department",
    "Other civic issue": "Municipal Services",
}

CATEGORY_ICONS = {
    "Streetlight/Electricity": "light",
    "Garbage/Sanitation": "trash",
    "Water issue": "water",
    "Road damage": "road",
    "Drainage": "drain",
    "Public safety": "safety",
    "Other civic issue": "other",
}


# ==========================================================
# AI SYSTEM PROMPT
# ==========================================================

SYSTEM_PROMPT = """
You are EchoBridge, an intelligent civic complaint understanding
assistant for Indian citizens.

Citizens may report complaints in:
- English
- Hindi
- Hinglish
- Informal language
- Voice transcription with spelling mistakes

Understand the ACTUAL meaning of the complaint, not just individual keywords.

Return ONLY a valid JSON object with these exact fields:

{
  "description": "clear complaint description",
  "category": "one allowed category",
  "department": "responsible department",
  "urgency": "Low, Medium or High",
  "location": "location mentioned or empty string",
  "missing_information": [],
  "clarification_question": "",
  "confidence": 0.0
}

ALLOWED CATEGORIES AND DEPARTMENTS:

1. Streetlight/Electricity
   Department: Electrical Department

2. Garbage/Sanitation
   Department: Sanitation Department

3. Water issue
   Department: Water Department

4. Road damage
   Department: Roads Department

5. Drainage
   Department: Drainage Department

6. Public safety
   Department: Public Safety Department

7. Other civic issue
   Department: Municipal Services


IMPORTANT CLASSIFICATION RULES:

- A complaint about electricity, electrical wires, electric poles,
  power cuts, street lights, broken lights or exposed wires belongs
  to Streetlight/Electricity.

- A complaint about garbage, trash, waste, litter or uncollected
  rubbish belongs to Garbage/Sanitation.

- A complaint about water supply, water pipelines, taps, drinking
  water, water shortage or water leakage belongs to Water issue.

- A complaint about potholes, broken roads, damaged roads or road
  surfaces belongs to Road damage.

- A complaint about drains, sewer blockages, overflowing drains
  or dirty drainage water belongs to Drainage.

- A complaint about immediate threats, accidents, dangerous public
  conditions or risks to human life belongs to Public safety.

- Never classify an electrical wire or electricity complaint as
  Water issue just because the words "leak", "damage" or "problem"
  appear in the sentence.

- Never classify a water pipe leakage as an electrical complaint.

- Understand the complete sentence and its context.
  Do not use keyword matching alone.

URGENCY:

High:
Actual danger to life, exposed live electrical wires, fire, accident,
serious flooding, dangerous open manholes or immediate safety threats.

Medium:
Normal civic problems that require attention but do not present
an immediate threat.

Low:
Minor issues, cosmetic damage or non-urgent maintenance.

Do not mark every complaint as High.

LOCATION:

- Extract the location only if the citizen actually mentions it.
- Do not invent sectors, roads, landmarks, cities or addresses.
- If no location is mentioned, return an empty string.
- If location is missing, include "location" in missing_information.
- Ask one short, friendly question to obtain the location.

DESCRIPTION:

- Preserve the actual problem.
- Make the description clear and understandable.
- Do not add details that the citizen did not report.

CONFIDENCE:

Return a numeric value from 0.0 to 1.0.
"""


# ==========================================================
# FALLBACK ANALYSIS (USED ONLY WHEN AI IS UNAVAILABLE)
# ==========================================================

def fallback_understanding(text):

    t = text.lower()

    category = "Other civic issue"
    department = "Municipal Services"
    icon = "other"
    urgency = "Medium"

    # ------------------------------------------------------
    # 1. ELECTRICITY / STREETLIGHT
    # ------------------------------------------------------

    electricity_pattern = (
        r"street.?light|street.?lamp|light.?pole|"
        r"electric(?:ity)?|electrical|electric.?wire|"
        r"power.?cut|power.?outage|current|shock|"
        r"bijli| तार\b|तार|बिजली|बत्ती|लाइट|रोशनी|करंट"
    )

    # ------------------------------------------------------
    # 2. GARBAGE / SANITATION
    # ------------------------------------------------------

    garbage_pattern = (
        r"garbage|trash|waste|rubbish|litter|"
        r"kachra|कचरा|गंदगी|सफाई"
    )

    # ------------------------------------------------------
    # 3. DRAINAGE
    # ------------------------------------------------------

    drainage_pattern = (
        r"drain|drainage|sewer|sewage|"
        r"naali|nali|नाली|सीवर|जलभराव"
    )

    # ------------------------------------------------------
    # 4. ROAD DAMAGE
    # ------------------------------------------------------

    road_pattern = (
        r"pothole|broken road|damaged road|road damage|"
        r"gaddha|गड्ढा|सड़क टूट|सड़क खराब|रास्ता खराब"
    )

    # ------------------------------------------------------
    # 5. WATER
    # ------------------------------------------------------

    water_pattern = (
        r"water|water supply|water.?pipe|pipeline|tap|"
        r"leak|leakage|paani|पानी|जल|नल|"
        r"पाइप|पाइपलाइन"
    )

    # ------------------------------------------------------
    # 6. PUBLIC SAFETY
    # ------------------------------------------------------

    safety_pattern = (
        r"accident|danger|unsafe|emergency|fire|"
        r"hazard|खतरा|हादसा|आग|आपातकाल"
    )

    # Priority order is intentional.
    # Electricity is checked before water so electrical complaints
    # mentioning wire damage are not misclassified.

    if re.search(electricity_pattern, t):
        category = "Streetlight/Electricity"
        department = "Electrical Department"
        icon = "light"

    elif re.search(garbage_pattern, t):
        category = "Garbage/Sanitation"
        department = "Sanitation Department"
        icon = "trash"

    elif re.search(drainage_pattern, t):
        category = "Drainage"
        department = "Drainage Department"
        icon = "drain"

    elif re.search(road_pattern, t):
        category = "Road damage"
        department = "Roads Department"
        icon = "road"

    elif re.search(water_pattern, t):
        category = "Water issue"
        department = "Water Department"
        icon = "water"

    elif re.search(safety_pattern, t):
        category = "Public safety"
        department = "Public Safety Department"
        icon = "safety"

    # ------------------------------------------------------
    # URGENCY
    # ------------------------------------------------------

    high_urgency_pattern = (
        r"urgent|emergency|immediately|life.?threat|"
        r"live wire|exposed wire|electric shock|"
        r"dangerous|accident|fire|unsafe|"
        r"खतरा|आपात|तुरंत|हादसा|करंट लग|नंगी तार"
    )

    if re.search(high_urgency_pattern, t):
        urgency = "High"

    # ------------------------------------------------------
    # LOCATION EXTRACTION
    # ------------------------------------------------------

    location = ""

    location_patterns = [
        r"\bsector\s*\d+[a-z]?\b",
        r"\bsec\s*\d+[a-z]?\b",
        r"\b(?:near|at|in|outside)\s+[a-z0-9][a-z0-9\s,-]{1,40}",
        r"\b(?:gali|lane|block)\s*[a-z0-9-]+",
    ]

    for pattern in location_patterns:

        match = re.search(pattern, t, re.IGNORECASE)

        if match:
            location = match.group(0).strip().title()
            break

    # ------------------------------------------------------
    # MISSING INFORMATION
    # ------------------------------------------------------

    missing_information = []

    if not location:
        missing_information.append("location")

    clarification_question = ""

    if not location:
        clarification_question = (
            "Please tell me the area, street or nearby landmark "
            "where this issue is happening."
        )

    # ------------------------------------------------------
    # RESULT
    # ------------------------------------------------------

    return {
        "description": text.strip(),
        "category": category,
        "department": department,
        "urgency": urgency,
        "location": location,
        "missing_information": missing_information,
        "clarification_question": clarification_question,
        "confidence": 0.55,
        "icon": icon,
        "ai_mode": "fallback"
    }


# ==========================================================
# SAFE JSON PARSER
# ==========================================================

def parse_ai_json(content):

    content = content.strip()

    # Remove Markdown code fences if the AI accidentally includes them.
    content = re.sub(
        r"^```(?:json)?\s*",
        "",
        content,
        flags=re.IGNORECASE
    )

    content = re.sub(r"\s*```$", "", content)

    return json.loads(content)


# ==========================================================
# AI COMPLAINT UNDERSTANDING
# ==========================================================

async def understand_complaint(text):

    # If AI is disabled or API key is missing, use fallback.
    if not AI_ENABLED or not AI_API_KEY:

        logger.warning(
            "AI disabled or API key missing. Using fallback analysis."
        )

        return fallback_understanding(text)

    url = AI_BASE_URL.rstrip("/") + "/chat/completions"

    payload = {
        "model": AI_MODEL,
        "temperature": 0.1,
        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": text
            }
        ]
    }

    headers = {
        "Authorization": f"Bearer {AI_API_KEY}",
        "Content-Type": "application/json"
    }

    try:

        async with httpx.AsyncClient(timeout=30) as client:

            response = await client.post(
                url,
                json=payload,
                headers=headers
            )

            response.raise_for_status()

        response_data = response.json()

        content = response_data["choices"][0]["message"]["content"]

        result = parse_ai_json(content)

        # --------------------------------------------------
        # VALIDATE REQUIRED FIELDS
        # --------------------------------------------------

        required_fields = [
            "description",
            "category",
            "department",
            "urgency",
            "location",
            "missing_information",
            "clarification_question",
            "confidence"
        ]

        for field in required_fields:

            if field not in result:
                raise ValueError(
                    f"AI response missing field: {field}"
                )

        # --------------------------------------------------
        # VALIDATE CATEGORY
        # --------------------------------------------------

        if result["category"] not in CATEGORY_DEPARTMENTS:

            logger.warning(
                "AI returned invalid category: %s",
                result["category"]
            )

            raise ValueError("AI returned an invalid category")

        # Department is always controlled by our category mapping.
        # This prevents the AI from assigning an unrelated department.

        result["department"] = CATEGORY_DEPARTMENTS[
            result["category"]
        ]

        # --------------------------------------------------
        # VALIDATE URGENCY
        # --------------------------------------------------

        if result["urgency"] not in ["Low", "Medium", "High"]:
            result["urgency"] = "Medium"

        # --------------------------------------------------
        # VALIDATE LOCATION
        # --------------------------------------------------

        if not isinstance(result["location"], str):
            result["location"] = ""

        # --------------------------------------------------
        # VALIDATE MISSING INFORMATION
        # --------------------------------------------------

        if not isinstance(result["missing_information"], list):
            result["missing_information"] = []

        if not result["location"].strip():

            if "location" not in result["missing_information"]:
                result["missing_information"].append("location")

            if not result["clarification_question"]:

                result["clarification_question"] = (
                    "Please tell me the area, street or nearby "
                    "landmark where this issue is happening."
                )

        # --------------------------------------------------
        # VALIDATE CONFIDENCE
        # --------------------------------------------------

        try:

            confidence = float(result["confidence"])

            result["confidence"] = max(
                0.0,
                min(1.0, confidence)
            )

        except (TypeError, ValueError):

            result["confidence"] = 0.5

        # --------------------------------------------------
        # ICON + MODE
        # --------------------------------------------------

        result["icon"] = CATEGORY_ICONS[result["category"]]
        result["ai_mode"] = "ai"

        logger.info(
            "AI analysis successful | Category: %s | Urgency: %s",
            result["category"],
            result["urgency"]
        )

        return result

    except Exception as e:

        # Log actual error so debugging is easier.
        logger.exception(
            "AI analysis failed. Falling back to local analysis. Error: %s",
            str(e)
        )

        return fallback_understanding(text)