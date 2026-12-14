import { test } from "node:test";
import assert from "node:assert/strict";
import { adaugaRecent, recentePentruAfisare } from "./recente.js";

const p = (id) => ({ id, titlu: `Piesa ${id}`, pret: 10, categorie_id: 1, marca: null, model: null, extra: "x" });

test("adaugaRecent pune piesa prima și păstrează doar câmpurile necesare", () => {
  const lista = adaugaRecent([], p(1));
  assert.deepEqual(lista, [{ id: 1, titlu: "Piesa 1", pret: 10, categorie_id: 1, marca: null, model: null }]);
});

test("adaugaRecent mută o piesă deja văzută în față, fără duplicate", () => {
  const lista = adaugaRecent(adaugaRecent(adaugaRecent([], p(1)), p(2)), p(1));
  assert.deepEqual(lista.map((x) => x.id), [1, 2]);
});

test("adaugaRecent păstrează maximum 5 piese", () => {
  let lista = [];
  for (let i = 1; i <= 7; i++) lista = adaugaRecent(lista, p(i));
  assert.deepEqual(lista.map((x) => x.id), [7, 6, 5, 4, 3]);
});

test("adaugaRecent ignoră o listă stricată din stocare", () => {
  assert.deepEqual(adaugaRecent("{", p(1)).map((x) => x.id), [1]);
  assert.deepEqual(adaugaRecent([null, 5, p(2)], p(1)).map((x) => x.id), [1, 2]);
});

test("recentePentruAfisare exclude piesa curentă și întoarce maximum 4", () => {
  let lista = [];
  for (let i = 1; i <= 5; i++) lista = adaugaRecent(lista, p(i));
  assert.deepEqual(recentePentruAfisare(lista, 5).map((x) => x.id), [4, 3, 2, 1]);
  assert.deepEqual(recentePentruAfisare(lista, 99).map((x) => x.id), [5, 4, 3, 2]);
  assert.deepEqual(recentePentruAfisare("rau", 1), []);
});
