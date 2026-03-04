import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import fetch from "node-fetch";
import { AuthedRequest } from "../middleware/auth";
import { computeFieldHealth } from "../lib/compute-fallback";

export function computeRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.post("/:fieldId", async (req: AuthedRequest, res) => {
    const fieldId = Number(req.params.fieldId);
    if (!fieldId) return res.status(400).json({ message: "Invalid fieldId" });

    const field = db.prepare("SELECT * FROM fields WHERE id=? AND user_id=?").get(fieldId, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const reading = db
      .prepare("SELECT * FROM readings WHERE field_id=? ORDER BY datetime(created_at) DESC, id DESC LIMIT 1")
      .get(fieldId) as any;

    if (!reading) {
      return res.status(200).json({ message: "No readings yet", result: null });
    }

    const pythonServiceBase = (() => {
      const directUrl = (process.env.PYTHON_SERVICE_URL || "").trim();
      if (directUrl) return directUrl;

      const hostPort = (process.env.PYTHON_SERVICE_HOSTPORT || "").trim();
      if (hostPort) return `http://${hostPort}`;

      return "http://localhost:8001";
    })();
    const pythonUrl = pythonServiceBase.replace(/\/$/, "");
    const payload = {
      field: {
        id: field.id,
        name: field.name,
        crop_type: field.crop_type,
        soil_type: field.soil_type,
        target_temp_min: field.target_temp_min,
        target_temp_max: field.target_temp_max,
        target_light_min: field.target_light_min,
        target_moisture_min: field.target_moisture_min,
        target_moisture_max: field.target_moisture_max
      },
      reading: {
        id: reading.id,
        temperature_c: reading.temperature_c,
        light_pct: reading.light_pct,
        soil_moisture_pct: reading.soil_moisture_pct,
        created_at: reading.created_at
      }
    };

    const saveComputedResult = (computed: {
      health_score: number;
      recommendation: string;
      reasons: string[];
      plant_mood: "happy" | "neutral" | "sad";
      alerts: string[];
    }) => {
      const info = db
        .prepare(
          "INSERT INTO results (field_id,health_score,recommendation,reasons_json) VALUES (?,?,?,?)"
        )
        .run(fieldId, computed.health_score, computed.recommendation, JSON.stringify(computed.reasons || []));

      const saved = db.prepare("SELECT * FROM results WHERE id=?").get(info.lastInsertRowid);

      return res.json({
        message: "Computed",
        result: saved,
        computed_meta: {
          plant_mood: computed.plant_mood,
          alerts: computed.alerts || []
        },
        field,
        reading
      });
    };

    try {
      const resp = await fetch(`${pythonUrl}/internal/compute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!resp.ok) {
        const computed = computeFieldHealth(field, reading);
        return saveComputedResult(computed);
      }

      const computed = (await resp.json()) as any;
      return saveComputedResult(computed);
    } catch (e: any) {
      const computed = computeFieldHealth(field, reading);
      return saveComputedResult(computed);
    }
  });

  return r;
}
