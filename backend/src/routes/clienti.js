import { Router } from "express";
import { pool } from "../db.js";
import { parseId } from "../validation.js";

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

// DELETE /clienti/:id (doar clienții fără facturi; istoricul de vânzări se păstrează)
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id client invalid" });

  const [exista] = await pool.query(`SELECT id_client FROM clienti WHERE id_client = ?`, [id]);
  if (exista.length === 0) return res.status(404).json({ error: "Clientul nu există" });

  const [[{ nr }]] = await pool.query(`SELECT COUNT(*) AS nr FROM facturi WHERE id_client = ?`, [id]);
  if (Number(nr) > 0) {
    return res.status(409).json({
      error: `Clientul are ${nr} ${Number(nr) === 1 ? "factură" : "facturi"} și nu poate fi șters`,
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(`DELETE FROM user_log WHERE id_client = ?`, [id]);
    await conn.query(`DELETE FROM clienti WHERE id_client = ?`, [id]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  res.status(204).end();
});

export default router;
