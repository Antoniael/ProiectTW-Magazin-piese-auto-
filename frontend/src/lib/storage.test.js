// Rulare: node --test src/lib/
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

// localStorage minim pentru Node
const memorie = new Map();
globalThis.localStorage = {
  getItem: (k) => (memorie.has(k) ? memorie.get(k) : null),
  setItem: (k, v) => memorie.set(k, String(v)),
  removeItem: (k) => memorie.delete(k),
};

const { citesteJson, scrieJson } = await import("./storage.js");

beforeEach(() => memorie.clear());

test("citesteJson întoarce fallback la JSON invalid", () => {
  localStorage.setItem("x", "{");
  assert.deepEqual(citesteJson("x", []), []);
});

test("citesteJson întoarce fallback la cheie lipsă", () => {
  assert.equal(citesteJson("lipsa", null), null);
});

test("scrieJson apoi citesteJson întoarce valoarea", () => {
  scrieJson("masina", { marca: "dacia", model: "Logan" });
  assert.deepEqual(citesteJson("masina", null), { marca: "dacia", model: "Logan" });
});
