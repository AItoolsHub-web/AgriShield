import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type BetterSqlite3 from "better-sqlite3";
import { ensureUserHasField } from "../lib/ensure-default-field";

export function authRoutes(db: BetterSqlite3.Database) {
  const r = Router();

  r.post("/register", (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: "name,email,password required" });

    const exists = db.prepare("SELECT id FROM users WHERE email=?").get(email) as any;
    if (exists) return res.status(409).json({ message: "Email already registered" });

    const password_hash = bcrypt.hashSync(password, 10);
    const info = db.prepare("INSERT INTO users (name,email,password_hash) VALUES (?,?,?)").run(name, email, password_hash);
    const userId = Number(info.lastInsertRowid);

    ensureUserHasField(db, userId, `${name}'s Field`);

    const token = jwt.sign(
      { id: userId, email },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: "7d" }
    );

    res.json({ message: "Registered", token });
  });

  r.post("/login", (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "email,password required" });

    const user = db.prepare("SELECT id,email,password_hash FROM users WHERE email=?").get(email) as any;
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || "dev_secret", {
      expiresIn: "7d"
    });

    res.json({ message: "Logged in", token });
  });

  return r;
}
