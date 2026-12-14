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

// Factura cu datele clientului și liniile ei; null dacă nu există
async function incarcaFactura(db, id) {
  const [facturi] = await db.query(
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
  if (facturi.length === 0) return null;

  const [linii] = await db.query(
    `SELECT co.id_comanda,
            co.id_produs,
            p.denumire AS produs_nume,
            p.pret AS pret_unitar,
            p.stoc AS stoc_disponibil,
            co.cantitate
     FROM comenzi co
     LEFT JOIN produse p ON p.id_produs = co.id_produs
     WHERE co.id_factura = ?
     ORDER BY co.id_comanda`,
    [id]
  );

  return {
    ...facturi[0],
    linii: linii.map((l) => ({
      ...l,
      pret_unitar: l.pret_unitar !== null ? Number(l.pret_unitar) : 0,
      stoc_disponibil: Number(l.stoc_disponibil ?? 0),
    })),
  };
}

// GET /facturi/:id (detalii factură + liniile din comenzi)
router.get("/:id", requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Id factură invalid" });
  }
  const factura = await incarcaFactura(pool, id);
  if (!factura) {
    return res.status(404).json({ error: "Factura nu există" });
  }
  res.json(factura);
});

// Lista de produse trimisă → Map id_produs → cantitate (liniile repetate se adună); null dacă e invalidă
function produseCerute(produse) {
  if (!Array.isArray(produse) || produse.length === 0) return null;
  const cerute = new Map();
  for (const item of produse) {
    const idProdus = parseId(item?.id_produs ?? item?.id);
    const cantitate = Number(item?.cantitate);
    if (!idProdus || !Number.isInteger(cantitate) || cantitate <= 0) return null;
    cerute.set(idProdus, (cerute.get(idProdus) ?? 0) + cantitate);
  }
  return cerute;
}

// PUT /facturi/:id (modifică clientul, data și produsele; stocul se ajustează cu diferența)
router.put("/:id", requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id factură invalid" });

  const { client, data } = req.body ?? {};
  const cerute = produseCerute(req.body?.produse);
  if (!cerute) {
    return res.status(400).json({ error: "Factura trebuie să aibă cel puțin un produs, cu o cantitate validă" });
  }
  if (data !== undefined && (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data) || Number.isNaN(Date.parse(data)))) {
    return res.status(400).json({ error: "Data trebuie să fie în formatul AAAA-LL-ZZ" });
  }
  if (client !== undefined && (typeof client?.nume !== "string" || client.nume.trim() === "")) {
    return res.status(400).json({ error: "Numele clientului este obligatoriu" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [fRows] = await conn.query(`SELECT id_client FROM facturi WHERE id_factura = ? FOR UPDATE`, [id]);
    if (fRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Factura nu există" });
    }
    const idClient = fRows[0].id_client;

    const [vechiRows] = await conn.query(
      `SELECT id_produs, SUM(cantitate) AS cantitate FROM comenzi WHERE id_factura = ? GROUP BY id_produs`,
      [id]
    );
    const vechi = new Map(vechiRows.map((r) => [r.id_produs, Number(r.cantitate)]));
    const toate = [...new Set([...vechi.keys(), ...cerute.keys()])].sort((a, b) => a - b);

    // Blochează piesele în ordine fixă și verifică stocul pentru cantitățile în plus
    const produse = new Map();
    for (const idProdus of toate) {
      const [pRows] = await conn.query(
        `SELECT id_produs, denumire, pret, stoc FROM produse WHERE id_produs = ? FOR UPDATE`,
        [idProdus]
      );
      if (pRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ error: `Produsul #${idProdus} nu există` });
      }
      const prod = pRows[0];
      const diferenta = (cerute.get(idProdus) ?? 0) - (vechi.get(idProdus) ?? 0);
      if (diferenta > Number(prod.stoc ?? 0)) {
        await conn.rollback();
        return res.status(409).json({
          error: `Stoc insuficient pentru „${prod.denumire}”: mai sunt ${Number(prod.stoc ?? 0)} buc.`,
        });
      }
      produse.set(idProdus, { ...prod, diferenta });
    }

    for (const [idProdus, prod] of produse) {
      if (prod.diferenta !== 0) {
        await conn.query(`UPDATE produse SET stoc = stoc - ? WHERE id_produs = ?`, [prod.diferenta, idProdus]);
      }
    }

    await conn.query(`DELETE FROM comenzi WHERE id_factura = ?`, [id]);
    let total = 0;
    for (const [idProdus, cantitate] of cerute) {
      await conn.query(`INSERT INTO comenzi (id_factura, id_produs, cantitate) VALUES (?, ?, ?)`, [id, idProdus, cantitate]);
      total += Number(produse.get(idProdus).pret) * cantitate;
    }

    await conn.query(`UPDATE facturi SET total = ?, data = COALESCE(?, data) WHERE id_factura = ?`, [
      Math.round(total),
      data ?? null,
      id,
    ]);

    if (client !== undefined && idClient) {
      await conn.query(`UPDATE clienti SET nume = ?, telefon = ?, email = ? WHERE id_client = ?`, [
        client.nume.trim(),
        client.telefon ? String(client.telefon).trim() : null,
        client.email ? String(client.email).trim() : null,
        idClient,
      ]);
    }

    if (idClient) {
      await conn.query(`INSERT INTO user_log (id_client, action) VALUES (?, ?)`, [idClient, `Modificare: Factura #${id}`]);
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  res.json(await incarcaFactura(pool, id));
});

// DELETE /facturi/:id (anulează factura: piesele revin în stoc)
router.delete("/:id", requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id factură invalid" });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [fRows] = await conn.query(`SELECT id_client FROM facturi WHERE id_factura = ? FOR UPDATE`, [id]);
    if (fRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Factura nu există" });
    }
    const [linii] = await conn.query(
      `SELECT id_produs, SUM(cantitate) AS cantitate FROM comenzi WHERE id_factura = ? GROUP BY id_produs ORDER BY id_produs`,
      [id]
    );
    for (const l of linii) {
      await conn.query(`UPDATE produse SET stoc = stoc + ? WHERE id_produs = ?`, [Number(l.cantitate), l.id_produs]);
    }
    await conn.query(`DELETE FROM comenzi WHERE id_factura = ?`, [id]);
    await conn.query(`DELETE FROM facturi WHERE id_factura = ?`, [id]);
    if (fRows[0].id_client) {
      await conn.query(`INSERT INTO user_log (id_client, action) VALUES (?, ?)`, [fRows[0].id_client, `Anulare: Factura #${id}`]);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  res.status(204).end();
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
