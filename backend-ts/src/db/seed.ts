import type BetterSqlite3 from "better-sqlite3";
import bcrypt from "bcryptjs";

export function seedIfEmpty(db: BetterSqlite3.Database) {
  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  if (userCount.c > 0) return;

  const password_hash = bcrypt.hashSync("demo1234", 10);

  const userId = db
    .prepare("INSERT INTO users (name,email,password_hash) VALUES (?,?,?)")
    .run("Demo User", "demo@agrishield.io", password_hash).lastInsertRowid as number;

  const fieldId = db
    .prepare(
      `INSERT INTO fields (user_id,name,crop_type,soil_type,target_temp_min,target_temp_max,target_light_min,target_moisture_min,target_moisture_max)
       VALUES (?,?,?,?,?,?,?,?,?)`
    )
    .run(userId, "My Plant", "Tomato", "Loam", 18, 28, 60, 35, 70).lastInsertRowid as number;

  // demo readings
  const insertReading = db.prepare(
    "INSERT INTO readings (field_id,temperature_c,light_pct,soil_moisture_pct,created_at) VALUES (?,?,?,?,?)"
  );
  insertReading.run(fieldId, 22, 85, 65, new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString());
  insertReading.run(fieldId, 27, 55, 30, new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString());
  insertReading.run(fieldId, 21, 78, 40, new Date(Date.now() - 1000 * 60 * 20).toISOString());

  // demo results
  const insertResult = db.prepare(
    "INSERT INTO results (field_id,health_score,recommendation,reasons_json,created_at) VALUES (?,?,?,?,?)"
  );
  insertResult.run(
    fieldId,
    88,
    "Keep current routine",
    JSON.stringify(["Temperature is in target range", "Light level is healthy", "Moisture looks good"]),
    new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
  );
  insertResult.run(
    fieldId,
    62,
    "Water now",
    JSON.stringify(["Soil moisture below target", "Light slightly low", "Monitor over next hour"]),
    new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString()
  );

  // action log
  db.prepare("INSERT INTO actions (field_id,action_type,note) VALUES (?,?,?)").run(
    fieldId,
    "WATER_NOW",
    "Seeded demo action"
  );

  console.log("✅ Seeded DB: demo@agrishield.io / demo1234");
}
