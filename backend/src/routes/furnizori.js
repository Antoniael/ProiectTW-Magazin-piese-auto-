import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /furnizori
router.get("/", async (req, res) => {
  if (process.env.DB_NAME !== "inventory_system") {
    return res.json([]);
  }
  const [rows] = await pool.query(
    `SELECT id_furnizor AS id, nume, telefon, email, adresa
     FROM furnizori
     ORDER BY id_furnizor DESC`
  );
  res.json(rows);
});

// POST /furnizori
router.post("/", async (req, res) => {
  const { nume, telefon, email, adresa } = req.body ?? {};
  if (typeof nume !== "string" || nume.trim() === "") {
    return res.status(400).json({ error: "Numele furnizorului este obligatoriu" });
  }
  const [result] = await pool.query(
    `INSERT INTO furnizori (nume, telefon, email, adresa)
     VALUES (?, ?, ?, ?)`,
    [
      nume.trim(),
      telefon ? String(telefon).trim() : null,
      email ? String(email).trim() : null,
      adresa ? String(adresa).trim() : null,
    ]
  );
  const [rows] = await pool.query(
    `SELECT id_furnizor AS id, nume, telefon, email, adresa
     FROM furnizori WHERE id_furnizor = ?`,
    [result.insertId]
  );
  res.status(201).json(rows[0]);
});

export default router;
