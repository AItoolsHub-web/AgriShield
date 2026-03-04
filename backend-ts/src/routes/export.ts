import { Router } from "express";
import type BetterSqlite3 from "better-sqlite3";
import { AuthedRequest } from "../middleware/auth";

function csvEscape(v: any) {
  const s = String(v ?? "");
  if (/[,"\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.get("/csv", (req: AuthedRequest, res) => {
    const field_id = Number(req.query.field_id);
    if (!field_id) return res.status(400).json({ message: "field_id required" });

    const field = db.prepare("SELECT id,name FROM fields WHERE id=? AND user_id=?").get(field_id, req.user!.id) as any;
    if (!field) return res.status(404).json({ message: "Field not found" });

    const rows = db
      .prepare(
        `SELECT r.created_at, r.health_score, r.recommendation, r.reasons_json
         FROM results r
         WHERE r.field_id=?
         ORDER BY datetime(r.created_at) DESC, r.id DESC
         LIMIT 500`
      )
      .all(field_id) as any[];

    const header = ["created_at", "health_score", "recommendation", "reasons"];
    const lines = [header.join(",")];

    for (const row of rows) {
      const reasons = (() => {
        try {
          const arr = JSON.parse(row.reasons_json || "[]");
          return Array.isArray(arr) ? arr.join(" | ") : String(row.reasons_json || "");
        } catch {
          return String(row.reasons_json || "");
        }
      })();

      lines.push(
        [row.created_at, row.health_score, row.recommendation, reasons].map(csvEscape).join(",")
      );
    }

    const csv = lines.join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="agrishield_${field.name}_results.csv"`);
    res.send(csv);
  });

  return r;
}
