import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import { AuthedRequest } from "../middleware/auth";

export function resultsRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.get("/", (req: AuthedRequest, res) => {
    const field_id = Number(req.query.field_id);
    const limit = Math.min(Number(req.query.limit || 50), 200);
    if (!field_id) return res.status(400).json({ message: "field_id required" });

    const field = db.prepare("SELECT id FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const results = db
      .prepare("SELECT * FROM results WHERE field_id=? ORDER BY datetime(created_at) DESC, id DESC LIMIT ?")
      .all(field_id, limit);

    res.json({ results });
  });

  return r;
}
