import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaPiesa } from "../validation.js";

const router = Router();

// JOIN cu categorii și furnizori pe schema existentă (inventory_system)
const SELECT_PIESA = `
  SELECT p.id_produs AS id,
         p.denumire AS titlu,
         p.stoc AS stocCantitate,
         (p.stoc > 0) AS inStoc,
         p.pret,
         p.descriere,
         p.id_categorie AS categorie_id,
         c.nume_categorie AS categorie_nume,
         p.id_furnizor AS furnizor_id,
         f.nume AS furnizor_nume
  FROM produse p
  LEFT JOIN categorii c ON c.id_categorie = p.id_categorie
  LEFT JOIN furnizori f ON f.id_furnizor = p.id_furnizor
`;

// Deduce categoria vizuală (motor, franare, suspensie, caroserie) din nume/categorie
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

function mapPiesa(row) {
  return {
    id: row.id,
    titlu: row.titlu,
    inStoc: Boolean(row.inStoc),
    stocCantitate: Number(row.stocCantitate ?? 0),
    pret: row.pret !== null && row.pret !== undefined ? Number(row.pret) : null,
    descriere: row.descriere ?? null,
    categorie_id: row.categorie_id ?? null,
    categorie_nume: row.categorie_nume ?? null,
    furnizor_id: row.furnizor_id ?? null,
    furnizor_nume: row.furnizor_nume ?? null,
    tip: deduceTip(row),
  };
}

async function getPiesa(id) {
  const [rows] = await pool.query(`${SELECT_PIESA} WHERE p.id_produs = ?`, [id]);
  return rows.length ? mapPiesa(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadPiesa(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const piesa = await getPiesa(id);
  if (!piesa) {
    res.status(404).json({ error: "Piesa nu există" });
    return null;
  }
  return piesa;
}

// GET /piese
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_PIESA} ORDER BY p.id_produs DESC`
  );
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
    `INSERT INTO produse (id_furnizor, id_categorie, denumire, pret, stoc, descriere)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [date.furnizor_id, date.categorie_id, date.titlu, pret, stoc, descriere]
  );
  res.status(201).json(await getPiesa(result.insertId));
});

// PATCH /piese/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const piesa = await loadPiesa(req, res);
  if (!piesa) return;

  const { erori, date } = valideazaPiesa(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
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

  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  await pool.query(
    `UPDATE produse SET ${coloane.join(", ")} WHERE id_produs = ?`,
    [...valori, piesa.id]
  );
  res.json(await getPiesa(piesa.id));
});

// DELETE /piese/:id
router.delete("/:id", async (req, res) => {
  const piesa = await loadPiesa(req, res);
  if (!piesa) return;
  await pool.query("DELETE FROM produse WHERE id_produs = ?", [piesa.id]);
  res.status(204).end();
});

export default router;
