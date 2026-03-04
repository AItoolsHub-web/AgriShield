from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="AgriShield Compute Service", version="1.0.0")


class FieldTargets(BaseModel):
    id: int
    name: str
    crop_type: str
    soil_type: str
    target_temp_min: float = 18
    target_temp_max: float = 28
    target_light_min: float = 60
    target_moisture_min: float = 35
    target_moisture_max: float = 70


class Reading(BaseModel):
    id: int
    temperature_c: float
    light_pct: float
    soil_moisture_pct: float
    created_at: str | None = None


class ComputeRequest(BaseModel):
    field: FieldTargets
    reading: Reading


class ComputeResponse(BaseModel):
    health_score: int = Field(ge=0, le=100)
    recommendation: str
    reasons: list[str]
    plant_mood: Literal["happy", "neutral", "sad"]
    alerts: list[str] = Field(default_factory=list)


def clamp(n: int, lo: int, hi: int) -> int:
    return max(lo, min(hi, n))


@app.get("/health")
def health():
    return {"ok": True, "service": "agrishield-py"}


@app.post("/internal/compute", response_model=ComputeResponse)
def compute(req: ComputeRequest):
    f = req.field
    r = req.reading

    score = 100
    reasons: list[str] = []
    alerts: list[str] = []

    # Temperature
    temp_ok = f.target_temp_min <= r.temperature_c <= f.target_temp_max
    if not temp_ok:
        score -= 15
        if r.temperature_c < f.target_temp_min:
            reasons.append(f"Temperature low ({r.temperature_c:.1f}°C < {f.target_temp_min}°C)")
        else:
            reasons.append(f"Temperature high ({r.temperature_c:.1f}°C > {f.target_temp_max}°C)")

    # Light
    if r.light_pct < f.target_light_min:
        score -= 10
        reasons.append(f"Light too low ({r.light_pct:.0f}% < {f.target_light_min:.0f}%)")

    # Moisture
    moisture_issue = None
    if r.soil_moisture_pct < f.target_moisture_min:
        score -= 20
        moisture_issue = "low"
        reasons.append(f"Soil moisture low ({r.soil_moisture_pct:.0f}% < {f.target_moisture_min:.0f}%)")
    elif r.soil_moisture_pct > f.target_moisture_max:
        score -= 20
        moisture_issue = "high"
        reasons.append(f"Soil moisture high ({r.soil_moisture_pct:.0f}% > {f.target_moisture_max:.0f}%)")

    score = clamp(score, 0, 100)

    # Recommendation priority (moisture > light > temp)
    recommendation = "Keep current routine"
    if moisture_issue == "low":
        recommendation = "Water now"
        alerts.append("Moisture below target: consider watering promptly.")
    elif moisture_issue == "high":
        recommendation = "Stop watering / improve drainage"
        alerts.append("Moisture above target: avoid watering and check drainage.")
    elif r.light_pct < f.target_light_min:
        recommendation = "Increase light exposure"
    elif not temp_ok:
        if r.temperature_c < f.target_temp_min:
            recommendation = "Warm up the field area"
        else:
            recommendation = "Cool down / provide shade"

    # Only return top 3 reasons (strongest)
    reasons_out: list[str] = reasons[:3] if reasons else [
        "All key metrics look within target ranges.",
        "Keep monitoring for changes."
    ][:2]

    if score >= 80:
        mood = "happy"
    elif score >= 50:
        mood = "neutral"
    else:
        mood = "sad"

    return ComputeResponse(
        health_score=score,
        recommendation=recommendation,
        reasons=reasons_out,
        plant_mood=mood,
        alerts=alerts[:3]
    )
