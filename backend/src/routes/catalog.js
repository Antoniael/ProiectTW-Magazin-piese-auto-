import { Router } from "express";
import { pool } from "../db.js";
import { parseId } from "../validation.js";
import { isLegacySchema, SELECT_LEGACY, SELECT_STANDARD, mapPiesa } from "./piese.js";

// Catalogul public al magazinului: toate piesele tuturor administratorilor,
// doar pentru citire, fără autentificare. Modificările rămân pe /piese,
// unde se aplică regula de proprietate.
const router = Router();

// GET /catalog
router.get("/", async (req, res) => {
  const sql = isLegacySchema()
    ? `${SELECT_LEGACY} ORDER BY (p.stoc > 0) DESC, p.id_produs DESC`
    : `${SELECT_STANDARD} ORDER BY p.inStoc DESC, p.id DESC`;
  const [rows] = await pool.query(sql);
  res.json(rows.map(mapPiesa));
});

// GET /catalog/:id
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id invalid" });
  const sql = isLegacySchema()
    ? `${SELECT_LEGACY} WHERE p.id_produs = ?`
    : `${SELECT_STANDARD} WHERE p.id = ?`;
  const [rows] = await pool.query(sql, [id]);
  if (rows.length === 0) return res.status(404).json({ error: "Piesa nu există" });
  res.json(mapPiesa(rows[0]));
});

export default router;
