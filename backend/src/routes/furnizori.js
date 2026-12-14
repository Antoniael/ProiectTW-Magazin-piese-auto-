import { Router } from "express";
import { pool } from "../db.js";
import { parseId } from "../validation.js";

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

// DELETE /furnizori/:id (doar dacă nicio piesă nu îl folosește)
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id furnizor invalid" });

  const [exista] = await pool.query(`SELECT id_furnizor FROM furnizori WHERE id_furnizor = ?`, [id]);
  if (exista.length === 0) return res.status(404).json({ error: "Furnizorul nu există" });

  const [[{ nr }]] = await pool.query(`SELECT COUNT(*) AS nr FROM produse WHERE id_furnizor = ?`, [id]);
  if (Number(nr) > 0) {
    return res.status(409).json({
      error: `Furnizorul este folosit de ${nr} ${Number(nr) === 1 ? "piesă" : "piese"} și nu poate fi șters`,
    });
  }

  await pool.query(`DELETE FROM furnizori WHERE id_furnizor = ?`, [id]);
  res.status(204).end();
});

export default router;
