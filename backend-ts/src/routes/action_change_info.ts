import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import { AuthedRequest } from "../middleware/auth";

export function changeInfoActionRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.post("/change-info", (req: AuthedRequest, res) => {
    const { field_id, note } = req.body || {};
    if (!field_id) return res.status(400).json({ message: "field_id required" });

    const field = db.prepare("SELECT id FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const info = db
      .prepare("INSERT INTO actions (field_id,action_type,note) VALUES (?,?,?)")
      .run(field_id, "CHANGE_INFO", note || null);

    const action = db.prepare("SELECT * FROM actions WHERE id=?").get(info.lastInsertRowid);
    res.json({ message: "Change info action logged", action });
  });

  return r;
}
