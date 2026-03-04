import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import { AuthedRequest } from "../middleware/auth";

export function readingsRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.post("/", (req: AuthedRequest, res) => {
    const { field_id, temperature_c, light_pct, soil_moisture_pct } = req.body || {};
    if (!field_id || temperature_c === undefined || light_pct === undefined || soil_moisture_pct === undefined) {
      return res.status(400).json({ message: "field_id, temperature_c, light_pct, soil_moisture_pct required" });
    }

    const field = db.prepare("SELECT id FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const info = db
      .prepare(
        "INSERT INTO readings (field_id,temperature_c,light_pct,soil_moisture_pct) VALUES (?,?,?,?)"
      )
      .run(field_id, temperature_c, light_pct, soil_moisture_pct);

    const reading = db.prepare("SELECT * FROM readings WHERE id=?").get(info.lastInsertRowid);
    res.status(201).json({ message: "Reading added", reading });
  });

  r.get("/latest", (req: AuthedRequest, res) => {
    const field_id = Number(req.query.field_id);
    if (!field_id) return res.status(400).json({ message: "field_id required" });

    const field = db.prepare("SELECT id FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const reading = db
      .prepare("SELECT * FROM readings WHERE field_id=? ORDER BY datetime(created_at) DESC, id DESC LIMIT 1")
      .get(field_id);

    if (!reading) return res.json({ message: "No readings", reading: null });

    res.json({ reading });
  });

  r.get("/", (req: AuthedRequest, res) => {
    const field_id = Number(req.query.field_id);
    const limit = Math.min(Number(req.query.limit || 50), 200);
    if (!field_id) return res.status(400).json({ message: "field_id required" });

    const field = db.prepare("SELECT id FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const readings = db
      .prepare(
        "SELECT * FROM readings WHERE field_id=? ORDER BY datetime(created_at) DESC, id DESC LIMIT ?"
      )
      .all(field_id, limit);

    res.json({ readings });
  });

  return r;
}
