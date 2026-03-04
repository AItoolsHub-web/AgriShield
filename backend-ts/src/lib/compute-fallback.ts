type FieldTargets = {
  id: number;
  name: string;
  crop_type: string;
  soil_type: string;
  target_temp_min: number;
  target_temp_max: number;
  target_light_min: number;
  target_moisture_min: number;
  target_moisture_max: number;
};

type Reading = {
  id: number;
  temperature_c: number;
  light_pct: number;
  soil_moisture_pct: number;
  created_at?: string | null;
};

export type ComputedResult = {
  health_score: number;
  recommendation: string;
  reasons: string[];
  plant_mood: "happy" | "neutral" | "sad";
  alerts: string[];
};

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function computeFieldHealth(field: FieldTargets, reading: Reading): ComputedResult {
  let score = 100;
  const reasons: string[] = [];
  const alerts: string[] = [];

  const tempOk = field.target_temp_min <= reading.temperature_c && reading.temperature_c <= field.target_temp_max;
  if (!tempOk) {
    score -= 15;
    if (reading.temperature_c < field.target_temp_min) {
      reasons.push(`Temperature low (${reading.temperature_c.toFixed(1)}°C < ${field.target_temp_min}°C)`);
    } else {
      reasons.push(`Temperature high (${reading.temperature_c.toFixed(1)}°C > ${field.target_temp_max}°C)`);
    }
  }

  if (reading.light_pct < field.target_light_min) {
    score -= 10;
    reasons.push(`Light too low (${reading.light_pct.toFixed(0)}% < ${field.target_light_min.toFixed(0)}%)`);
  }

  let moistureIssue: "low" | "high" | null = null;
  if (reading.soil_moisture_pct < field.target_moisture_min) {
    score -= 20;
    moistureIssue = "low";
    reasons.push(
      `Soil moisture low (${reading.soil_moisture_pct.toFixed(0)}% < ${field.target_moisture_min.toFixed(0)}%)`
    );
  } else if (reading.soil_moisture_pct > field.target_moisture_max) {
    score -= 20;
    moistureIssue = "high";
    reasons.push(
      `Soil moisture high (${reading.soil_moisture_pct.toFixed(0)}% > ${field.target_moisture_max.toFixed(0)}%)`
    );
  }

  score = clamp(score, 0, 100);

  let recommendation = "Keep current routine";
  if (moistureIssue === "low") {
    recommendation = "Water now";
    alerts.push("Moisture below target: consider watering promptly.");
  } else if (moistureIssue === "high") {
    recommendation = "Stop watering / improve drainage";
    alerts.push("Moisture above target: avoid watering and check drainage.");
  } else if (reading.light_pct < field.target_light_min) {
    recommendation = "Increase light exposure";
  } else if (!tempOk) {
    recommendation =
      reading.temperature_c < field.target_temp_min ? "Warm up the field area" : "Cool down / provide shade";
  }

  const reasonsOut = reasons.length
    ? reasons.slice(0, 3)
    : ["All key metrics look within target ranges.", "Keep monitoring for changes."];

  const plantMood = score >= 80 ? "happy" : score >= 50 ? "neutral" : "sad";

  return {
    health_score: score,
    recommendation,
    reasons: reasonsOut,
    plant_mood: plantMood,
    alerts: alerts.slice(0, 3)
  };
}
