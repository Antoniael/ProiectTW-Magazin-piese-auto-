import { Router } from "express";
import { parseId, valideazaPiesa } from "../validation.js";

const router = Router();

// Etapa 9: datele stau în memorie și se pierd la repornire (Etapa 10 le mută în MariaDB)
let piese = [
  { id: 1, titlu: "Plăcuțe frână față", inStoc: true, tip: "franare" },
  { id: 2, titlu: "Filtru ulei motor", inStoc: true, tip: "motor" },
  { id: 3, titlu: "Amortizor spate", inStoc: false, tip: "suspensie" },
  { id: 4, titlu: "Far stânga față", inStoc: true, tip: "caroserie" },
  { id: 5, titlu: "Bujie incandescentă", inStoc: true, tip: "motor" },
];
let nextId = 6;

// Validează :id și găsește elementul, sau răspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = piese.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Piesa nu există" });
  }
  return index;
}

// GET /piese
router.get("/", (req, res) => {
  res.json(piese);
});

// GET /piese/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(piese[index]);
});

// POST /piese
router.post("/", (req, res) => {
  const { erori, date } = valideazaPiesa(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const piesa = { id: nextId++, ...date };
  piese.push(piesa);
  res.status(201).json(piesa);
});

// PATCH /piese/:id (modificare parțială)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  const { erori, date } = valideazaPiesa(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  piese[index] = { ...piese[index], ...date };
  res.json(piese[index]);
});

// DELETE /piese/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  piese.splice(index, 1);
  res.status(204).end();
});

export default router;
