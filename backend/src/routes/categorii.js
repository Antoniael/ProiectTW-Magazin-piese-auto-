import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /categorii (din tabela categorii a bazei inventory_system)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id_categorie AS id, nume_categorie AS nume FROM categorii ORDER BY nume_categorie"
  );
  res.json(rows);
});

export default router;
