import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /log (jurnalul de activitate din tabela user_log)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT l.id,
            l.id_client,
            c.nume AS client_nume,
            l.action,
            l.created_at
     FROM user_log l
     LEFT JOIN clienti c ON c.id_client = l.id_client
     ORDER BY l.id DESC
     LIMIT 100`
  );
  res.json(rows);
});

export default router;
