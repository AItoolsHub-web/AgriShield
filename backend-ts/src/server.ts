import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import { openDb } from "./db/db";
import { initSchema } from "./db/schema";
import { seedIfEmpty } from "./db/seed";
import { requireAuth } from "./middleware/auth";
import { authRoutes } from "./routes/auth";
import { fieldsRoutes } from "./routes/fields";
import { readingsRoutes } from "./routes/readings";
import { computeRoutes } from "./routes/compute";
import { resultsRoutes } from "./routes/results";
import { actionsRoutes } from "./routes/actions";
import { exportRoutes } from "./routes/export";
import { changeInfoActionRoutes } from "./routes/action_change_info";

dotenv.config();

const PORT = Number(process.env.PORT || 8000);
const DB_PATH = process.env.DATABASE_URL || "./data/agrishield.sqlite";

const db = openDb(DB_PATH);
initSchema(db);
seedIfEmpty(db);

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/docs", (_req, res) => {
  res.json({
    name: "AgriShield API",
    auth: {
      register: { method: "POST", path: "/api/auth/register" },
      login: { method: "POST", path: "/api/auth/login" }
    },
    fields: [
      { method: "GET", path: "/api/fields" },
      { method: "POST", path: "/api/fields" },
      { method: "PUT", path: "/api/fields/:id" },
      { method: "DELETE", path: "/api/fields/:id" }
    ],
    readings: [
      { method: "POST", path: "/api/readings" },
      { method: "GET", path: "/api/readings/latest?field_id=..." },
      { method: "GET", path: "/api/readings?field_id=...&limit=..." }
    ],
    compute: [{ method: "POST", path: "/api/compute/:fieldId" }],
    results: [{ method: "GET", path: "/api/results?field_id=...&limit=..." }],
    export: [{ method: "GET", path: "/api/export/csv?field_id=..." }],
    actions: [{ method: "POST", path: "/api/actions/water" }]
  });
});

// API
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "agrishield-ts", time: new Date().toISOString() }));

app.use("/api/auth", authRoutes(db));
app.use("/api/fields", requireAuth, fieldsRoutes(db));
app.use("/api/readings", requireAuth, readingsRoutes(db));
app.use("/api/compute", requireAuth, computeRoutes(db));
app.use("/api/results", requireAuth, resultsRoutes(db));
app.use("/api/actions", requireAuth, actionsRoutes(db));
app.use("/api/change-info", requireAuth, changeInfoActionRoutes(db));
app.use("/api/export", requireAuth, exportRoutes(db));

// Serve frontend (easy demo)
const frontendDir = path.resolve(__dirname, "../../frontend");
app.use(express.static(frontendDir));
app.get("/", (_req, res) => res.sendFile(path.join(frontendDir, "index.html")));

app.listen(PORT, () => {
  console.log(`✅ AgriShield TS API running on http://localhost:${PORT}`);
  console.log(`   Serving frontend from ${frontendDir}`);
});
