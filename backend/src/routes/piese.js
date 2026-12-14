import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaPiesa } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

export const isLegacySchema = () => process.env.DB_NAME === "inventory_system";

export const SELECT_LEGACY = `
  SELECT p.id_produs AS id,
         p.user_id,
         p.denumire AS titlu,
         p.stoc AS stocCantitate,
         (p.stoc > 0) AS inStoc,
         p.pret,
         p.descriere,
         p.marca,
         p.model,
         p.id_categorie AS categorie_id,
         c.nume_categorie AS categorie_nume,
         p.id_furnizor AS furnizor_id,
         f.nume AS furnizor_nume
  FROM produse p
  LEFT JOIN categorii c ON c.id_categorie = p.id_categorie
  LEFT JOIN furnizori f ON f.id_furnizor = p.id_furnizor
`;

export const SELECT_STANDARD = `
  SELECT p.id, p.user_id, p.titlu, p.inStoc, p.tip, p.pret, p.categorie_id,
         c.nume AS categorie_nume, p.created_at
  FROM piese p
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

// Deduce categoria vizuală (motor, franare, suspensie, caroserie) pentru schema legacy
function deduceTip(row) {
  const text = `${row.categorie_nume ?? ""} ${row.titlu ?? ""}`.toLowerCase();
  if (text.includes("frân") || text.includes("fran")) return "franare";
  if (text.includes("suspens") || text.includes("amortizor")) return "suspensie";
  if (
    text.includes("ilumin") ||
    text.includes("far") ||
    text.includes("caroserie") ||
    text.includes("baterie")
  ) {
    return "caroserie";
  }
  return "motor";
}

export function mapPiesa(row) {
  if (!isLegacySchema()) {
    return {
      ...row,
      inStoc: Boolean(row.inStoc),
      pret: row.pret !== null && row.pret !== undefined ? Number(row.pret) : null,
      stocCantitate: row.inStoc ? 1 : 0,
    };
  }
  return {
    id: row.id,
    user_id: row.user_id,
    titlu: row.titlu,
    inStoc: Boolean(row.inStoc),
    stocCantitate: Number(row.stocCantitate ?? 0),
    pret: row.pret !== null && row.pret !== undefined ? Number(row.pret) : null,
    descriere: row.descriere ?? null,
    marca: row.marca ?? null,
    model: row.model ?? null,
    categorie_id: row.categorie_id ?? null,
    categorie_nume: row.categorie_nume ?? null,
    furnizor_id: row.furnizor_id ?? null,
    furnizor_nume: row.furnizor_nume ?? null,
    tip: deduceTip(row),
  };
}

async function getPiesa(id, userId) {
  const sql = isLegacySchema()
    ? `${SELECT_LEGACY} WHERE p.id_produs = ? AND p.user_id = ?`
    : `${SELECT_STANDARD} WHERE p.id = ? AND p.user_id = ?`;
  const [rows] = await pool.query(sql, [id, userId]);
  return rows.length ? mapPiesa(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadPiesa(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const piesa = await getPiesa(id, req.user.id);
  if (!piesa) {
    res.status(404).json({ error: "Piesa nu există" });
    return null;
  }
  return piesa;
}

// GET /piese
router.get("/", async (req, res) => {
  const sql = isLegacySchema()
    ? `${SELECT_LEGACY} WHERE p.user_id = ? ORDER BY p.id_produs DESC`
    : `${SELECT_STANDARD} WHERE p.user_id = ? ORDER BY p.inStoc DESC, p.created_at DESC, p.id DESC`;
  const [rows] = await pool.query(sql, [req.user.id]);
  res.json(rows.map(mapPiesa));
});

// GET /piese/:id
router.get("/:id", async (req, res) => {
  const piesa = await loadPiesa(req, res);
  if (piesa) res.json(piesa);
});

// POST /piese
router.post("/", async (req, res) => {
  const { erori, date } = valideazaPiesa(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  if (!isLegacySchema()) {
    const [result] = await pool.query(
      `INSERT INTO piese (user_id, categorie_id, titlu, inStoc, tip, pret)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, date.categorie_id, date.titlu, date.inStoc, date.tip, date.pret]
    );
    return res.status(201).json(await getPiesa(result.insertId, req.user.id));
  }

  const pret = date.pret ?? 150.0;
  const stoc =
    date.stocCantitate !== undefined
      ? date.stocCantitate
      : date.inStoc
      ? 10
      : 0;
  const descriere = date.descriere ?? "Produs auto certificat";

  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO produse (user_id, id_furnizor, id_categorie, denumire, pret, stoc, descriere, marca, model)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      date.furnizor_id,
      date.categorie_id,
      date.titlu,
      pret,
      stoc,
      descriere,
      date.marca ?? null,
      date.model ?? null,
    ]
  );
  res.status(201).json(await getPiesa(result.insertId, req.user.id));
});

// PATCH /piese/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const piesa = await loadPiesa(req, res);
  if (!piesa) return;

  const { erori, date } = valideazaPiesa(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  if (!isLegacySchema()) {
    const coloane = Object.keys(date).filter((k) =>
      ["titlu", "tip", "inStoc", "pret", "categorie_id"].includes(k)
    );
    if (coloane.length === 0) {
      return res.status(400).json({ error: "Nimic de actualizat" });
    }
    const set = coloane.map((col) => `${col} = ?`).join(", ");
    await pool.query(
      `UPDATE piese SET ${set} WHERE id = ? AND user_id = ?`,
      [...coloane.map((col) => date[col]), piesa.id, req.user.id]
    );
    return res.json(await getPiesa(piesa.id, req.user.id));
  }

  const coloane = [];
  const valori = [];

  if (date.titlu !== undefined) {
    coloane.push("denumire = ?");
    valori.push(date.titlu);
  }
  if (date.categorie_id !== undefined) {
    coloane.push("id_categorie = ?");
    valori.push(date.categorie_id);
  }
  if (date.furnizor_id !== undefined) {
    coloane.push("id_furnizor = ?");
    valori.push(date.furnizor_id);
  }
  if (date.stocCantitate !== undefined) {
    coloane.push("stoc = ?");
    valori.push(date.stocCantitate);
  } else if (date.inStoc !== undefined) {
    coloane.push("stoc = ?");
    valori.push(date.inStoc ? Math.max(piesa.stocCantitate, 1) : 0);
  }
  if (date.pret !== undefined) {
    coloane.push("pret = ?");
    valori.push(date.pret ?? 150.0);
  }
  if (date.descriere !== undefined) {
    coloane.push("descriere = ?");
    valori.push(date.descriere);
  }
  if (date.marca !== undefined) {
    coloane.push("marca = ?");
    valori.push(date.marca);
  }
  if (date.model !== undefined) {
    coloane.push("model = ?");
    valori.push(date.model);
  }

  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  await pool.query(
    `UPDATE produse SET ${coloane.join(", ")} WHERE id_produs = ? AND user_id = ?`,
    [...valori, piesa.id, req.user.id]
  );
  res.json(await getPiesa(piesa.id, req.user.id));
});

// DELETE /piese/:id
router.delete("/:id", async (req, res) => {
  const piesa = await loadPiesa(req, res);
  if (!piesa) return;
  const sql = isLegacySchema()
    ? "DELETE FROM produse WHERE id_produs = ? AND user_id = ?"
    : "DELETE FROM piese WHERE id = ? AND user_id = ?";
  await pool.query(sql, [piesa.id, req.user.id]);
  res.status(204).end();
});

export default router;
