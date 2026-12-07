import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

const isLegacySchema = () => process.env.DB_NAME === "inventory_system";

// GET /categorii (lista comună, folosită de select-ul din formular)
router.get("/", async (req, res) => {
  const sql = isLegacySchema()
    ? "SELECT id_categorie AS id, nume_categorie AS nume FROM categorii ORDER BY nume_categorie"
    : "SELECT id, nume FROM categorii ORDER BY nume";
  const [rows] = await pool.query(sql);
  res.json(rows);
});

export default router;
