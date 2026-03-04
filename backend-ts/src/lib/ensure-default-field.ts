import type BetterSqlite3 from "better-sqlite3";

const DEFAULT_FIELD = {
  crop_type: "General",
  soil_type: "Loam",
  target_temp_min: 18,
  target_temp_max: 28,
  target_light_min: 60,
  target_moisture_min: 35,
  target_moisture_max: 70
};

export function ensureUserHasField(
  db: BetterSqlite3.Database,
  userId: number,
  preferredName = "My First Field"
) {
  const existing = db
    .prepare("SELECT * FROM fields WHERE user_id=? ORDER BY id ASC LIMIT 1")
    .get(userId) as Record<string, unknown> | undefined;

  if (existing) return existing;

  const info = db
    .prepare(
      `INSERT INTO fields (user_id,name,crop_type,soil_type,target_temp_min,target_temp_max,target_light_min,target_moisture_min,target_moisture_max)
       VALUES (?,?,?,?,?,?,?,?,?)`
    )
    .run(
      userId,
      preferredName,
      DEFAULT_FIELD.crop_type,
      DEFAULT_FIELD.soil_type,
      DEFAULT_FIELD.target_temp_min,
      DEFAULT_FIELD.target_temp_max,
      DEFAULT_FIELD.target_light_min,
      DEFAULT_FIELD.target_moisture_min,
      DEFAULT_FIELD.target_moisture_max
    );

  return db.prepare("SELECT * FROM fields WHERE id=?").get(info.lastInsertRowid) as Record<string, unknown>;
}
