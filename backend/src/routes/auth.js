import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAROLA_MIN = 8;
const BCRYPT_COST = 10;

const isLegacySchema = () => process.env.DB_NAME === "inventory_system";

// Orice rol diferit de "admin" (client, operator, vanzator) este tratat ca client
export function normalizeazaRol(role) {
  return role === "admin" ? "admin" : "client";
}

function creeazaToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: normalizeazaRol(user.role) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

// Hash-ul parolei nu pleacă niciodată către client
function userPublic(user) {
  return { id: user.id, nume: user.nume, email: user.email, role: normalizeazaRol(user.role) };
}

// POST /auth/register
router.post("/register", async (req, res) => {
  const nume = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  if (!nume) return res.status(400).json({ error: "Numele este obligatoriu" });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Email invalid" });
  if (parola.length < PAROLA_MIN) {
    return res
      .status(400)
      .json({ error: `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere` });
  }

  const parolaHash = await bcrypt.hash(parola, BCRYPT_COST);
  try {
    const sql = isLegacySchema()
      ? "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)"
      : "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)";
    const [result] = await pool.query(sql, [nume, email, parolaHash]);
    // Conturile create din pagina „Cont nou” sunt mereu cumpărători
    const user = { id: result.insertId, nume, email, role: "client" };
    res.status(201).json({ token: creeazaToken(user), user: userPublic(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    throw err;
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  const sql = isLegacySchema()
    ? "SELECT id_user AS id, username AS nume, email, password_hash AS parola_hash, role FROM users WHERE email = ?"
    : "SELECT id, nume, email, parola_hash, 'admin' AS role FROM users WHERE email = ?";
  const [rows] = await pool.query(sql, [email]);
  const user = rows[0];

  // Același mesaj pentru email inexistent și pentru parolă greșită
  const ok = user ? await bcrypt.compare(parola, user.parola_hash) : false;
  if (!ok) {
    return res.status(401).json({ error: "Email sau parolă greșită" });
  }

  res.json({ token: creeazaToken(user), user: userPublic(user) });
});

// GET /auth/me (verifică token-ul și întoarce utilizatorul curent)
router.get("/me", requireAuth, async (req, res) => {
  const sql = isLegacySchema()
    ? "SELECT id_user AS id, username AS nume, email, role FROM users WHERE id_user = ?"
    : "SELECT id, nume, email, 'admin' AS role FROM users WHERE id = ?";
  const [rows] = await pool.query(sql, [req.user.id]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "Utilizatorul nu mai există" });
  }
  res.json(userPublic(rows[0]));
});

export default router;
