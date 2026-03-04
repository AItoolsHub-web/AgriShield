import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import { AuthedRequest } from "../middleware/auth";
import { ensureUserHasField } from "../lib/ensure-default-field";

export function fieldsRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.get("/", (req: AuthedRequest, res) => {
    let rows = db.prepare("SELECT * FROM fields WHERE user_id=? ORDER BY id ASC").all(req.user!.id);
    if (!rows.length) {
      ensureUserHasField(db, req.user!.id);
      rows = db.prepare("SELECT * FROM fields WHERE user_id=? ORDER BY id ASC").all(req.user!.id);
    }
    res.json({ fields: rows });
  });

  r.post("/", (req: AuthedRequest, res) => {
    const b = req.body || {};
    if (!b.name) return res.status(400).json({ message: "name required" });

    const info = db
      .prepare(
        `INSERT INTO fields (user_id,name,crop_type,soil_type,target_temp_min,target_temp_max,target_light_min,target_moisture_min,target_moisture_max)
         VALUES (?,?,?,?,?,?,?,?,?)`
      )
      .run(
        req.user!.id,
        b.name,
        b.crop_type || "General",
        b.soil_type || "Loam",
        b.target_temp_min ?? 18,
        b.target_temp_max ?? 28,
        b.target_light_min ?? 60,
        b.target_moisture_min ?? 35,
        b.target_moisture_max ?? 70
      );

    const field = db.prepare("SELECT * FROM fields WHERE id=?").get(info.lastInsertRowid);
    res.status(201).json({ message: "Created", field });
  });

  r.put("/:id", (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const b = req.body || {};

    const field = db.prepare("SELECT * FROM fields WHERE id=? AND user_id=?").get(id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Not found" });

    db.prepare(
      `UPDATE fields SET
        name=?,
        crop_type=?,
        soil_type=?,
        target_temp_min=?,
        target_temp_max=?,
        target_light_min=?,
        target_moisture_min=?,
        target_moisture_max=?
       WHERE id=? AND user_id=?`
    ).run(
      b.name ?? field.name,
      b.crop_type ?? field.crop_type,
      b.soil_type ?? field.soil_type,
      b.target_temp_min ?? field.target_temp_min,
      b.target_temp_max ?? field.target_temp_max,
      b.target_light_min ?? field.target_light_min,
      b.target_moisture_min ?? field.target_moisture_min,
      b.target_moisture_max ?? field.target_moisture_max,
      id,
      req.user!.id
    );

    const updated = db.prepare("SELECT * FROM fields WHERE id=?").get(id);
    res.json({ message: "Updated", field: updated });
  });

  r.delete("/:id", (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const field = db.prepare("SELECT * FROM fields WHERE id=? AND user_id=?").get(id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Not found" });

    db.prepare("DELETE FROM fields WHERE id=? AND user_id=?").run(id, req.user!.id);
    res.json({ message: "Deleted" });
  });

  return r;
}
