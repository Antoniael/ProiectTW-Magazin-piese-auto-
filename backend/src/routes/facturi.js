import { Router } from "express";
import { pool } from "../db.js";
import { parseId } from "../validation.js";
import { requireAdmin, esteAdmin } from "../middleware/auth.js";

const router = Router();

// GET /facturi (lista facturilor cu numele clientului și numărul de linii)
router.get("/", requireAdmin, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT f.id_factura AS id,
            f.id_client,
            c.nume AS client_nume,
            c.telefon AS client_telefon,
            c.email AS client_email,
            f.total,
            f.data,
            COUNT(co.id_comanda) AS nr_produse
     FROM facturi f
     LEFT JOIN clienti c ON c.id_client = f.id_client
     LEFT JOIN comenzi co ON co.id_factura = f.id_factura
     GROUP BY f.id_factura
     ORDER BY f.id_factura DESC
     LIMIT 100`
  );
  res.json(rows);
});

// GET /facturi/rezumat (cifrele întregului magazin: lista de mai sus arată doar ultimele 100)
router.get("/rezumat", requireAdmin, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS numar, COALESCE(SUM(total), 0) AS total FROM facturi`
  );
  res.json({ numar: Number(rows[0].numar), total: Number(rows[0].total) });
});

// GET /facturi/:id (detalii factură + liniile din comenzi)
router.get("/:id", requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Id factură invalid" });
  }
  const [facturi] = await pool.query(
    `SELECT f.id_factura AS id,
            f.id_client,
            c.nume AS client_nume,
            c.telefon AS client_telefon,
            c.email AS client_email,
            f.total,
            f.data
     FROM facturi f
     LEFT JOIN clienti c ON c.id_client = f.id_client
     WHERE f.id_factura = ?`,
    [id]
  );
  if (facturi.length === 0) {
    return res.status(404).json({ error: "Factura nu există" });
  }

  const [linii] = await pool.query(
    `SELECT co.id_comanda,
            co.id_produs,
            p.denumire AS produs_nume,
            p.pret AS pret_unitar,
            co.cantitate
     FROM comenzi co
     LEFT JOIN produse p ON p.id_produs = co.id_produs
     WHERE co.id_factura = ?`,
    [id]
  );

  res.json({
    ...facturi[0],
    linii: linii.map((l) => ({
      ...l,
      pret_unitar: l.pret_unitar !== null ? Number(l.pret_unitar) : 0,
    })),
  });
});

// POST /facturi (plasează o comandă reală: client + factură + comenzi + scădere stoc + user_log)
router.post("/", async (req, res) => {
  const { client, produse } = req.body ?? {};
  // Doar un administrator poate factura pe un client existent din listă;
  // pentru cumpărători se folosesc numai datele completate în coș.
  const id_client = (await esteAdmin(req.user.id)) ? req.body?.id_client : null;

  if (!Array.isArray(produse) || produse.length === 0) {
    return res.status(400).json({ error: "Coșul nu conține produse" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let clientId = id_client ? parseId(id_client) : null;
    if (!clientId) {
      if (!client || typeof client.nume !== "string" || client.nume.trim() === "") {
        await conn.rollback();
        return res.status(400).json({ error: "Selectează un client sau completează numele" });
      }
      const [cRes] = await conn.query(
        `INSERT INTO clienti (nume, telefon, email) VALUES (?, ?, ?)`,
        [
          client.nume.trim(),
          client.telefon ? String(client.telefon).trim() : null,
          client.email ? String(client.email).trim() : null,
        ]
      );
      clientId = cRes.insertId;
    }

    let totalCalculat = 0;
    const liniiValidate = [];

    for (const item of produse) {
      const idProdus = parseId(item.id_produs ?? item.id);
      const cantitate = Number(item.cantitate);
      if (!idProdus || !Number.isInteger(cantitate) || cantitate <= 0) {
        await conn.rollback();
        return res.status(400).json({ error: "Date produs sau cantitate invalidă" });
      }

      const [pRows] = await conn.query(
        `SELECT id_produs, denumire, pret, stoc FROM produse WHERE id_produs = ? FOR UPDATE`,
        [idProdus]
      );
      if (pRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ error: `Produsul #${idProdus} nu există` });
      }

      const prod = pRows[0];
      // Nu se vinde mai mult decât există în stoc (rândul e blocat până la commit)
      if (Number(prod.stoc ?? 0) < cantitate) {
        await conn.rollback();
        return res.status(409).json({
          error: `Stoc insuficient pentru „${prod.denumire}”: mai sunt ${Number(prod.stoc ?? 0)} buc.`,
        });
      }
      totalCalculat += Number(prod.pret) * cantitate;
      liniiValidate.push({ idProdus, cantitate, stocCurent: Number(prod.stoc ?? 0) });
    }

    const totalInt = Math.round(totalCalculat);
    const [fRes] = await conn.query(
      `INSERT INTO facturi (id_client, total, data) VALUES (?, ?, CURDATE())`,
      [clientId, totalInt]
    );
    const facturaId = fRes.insertId;

    for (const linie of liniiValidate) {
      await conn.query(
        `INSERT INTO comenzi (id_factura, id_produs, cantitate) VALUES (?, ?, ?)`,
        [facturaId, linie.idProdus, linie.cantitate]
      );
      const stocNou = Math.max(0, linie.stocCurent - linie.cantitate);
      await conn.query(
        `UPDATE produse SET stoc = ? WHERE id_produs = ?`,
        [stocNou, linie.idProdus]
      );
      await conn.query(
        `INSERT INTO user_log (id_client, action) VALUES (?, ?)`,
        [clientId, `Achizitie: Factura #${facturaId}, Produs ${linie.idProdus}, Cantitate ${linie.cantitate}`]
      );
    }

    await conn.commit();

    const [created] = await pool.query(
      `SELECT f.id_factura AS id,
              f.id_client,
              c.nume AS client_nume,
              c.telefon AS client_telefon,
              f.total,
              f.data
       FROM facturi f
       LEFT JOIN clienti c ON c.id_client = f.id_client
       WHERE f.id_factura = ?`,
      [facturaId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

export default router;
