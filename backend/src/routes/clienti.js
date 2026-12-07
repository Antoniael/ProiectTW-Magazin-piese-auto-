import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /clienti
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id_client AS id, nume, telefon, email
     FROM clienti
     ORDER BY id_client DESC`
  );
  res.json(rows);
});

// POST /clienti
router.post("/", async (req, res) => {
  const { nume, telefon, email } = req.body ?? {};
  if (typeof nume !== "string" || nume.trim() === "") {
    return res.status(400).json({ error: "Numele clientului este obligatoriu" });
  }
  const [result] = await pool.query(
    `INSERT INTO clienti (nume, telefon, email)
     VALUES (?, ?, ?)`,
    [
      nume.trim(),
      telefon ? String(telefon).trim() : null,
      email ? String(email).trim() : null,
    ]
  );
  const [rows] = await pool.query(
    `SELECT id_client AS id, nume, telefon, email
     FROM clienti WHERE id_client = ?`,
    [result.insertId]
  );
  res.status(201).json(rows[0]);
});

export default router;
