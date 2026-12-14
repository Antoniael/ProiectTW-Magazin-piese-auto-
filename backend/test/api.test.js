// Teste de integrare pentru API: rulează împotriva serverului pornit (docker compose).
// Rulare: cd backend && npm test   (API_URL implicit http://localhost:3001)
import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

const API = process.env.API_URL ?? "http://localhost:3001";

async function cerere(path, { token, method = "GET", body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function login(email) {
  const r = await cerere("/auth/login", {
    method: "POST",
    body: { email, parola: "parola123" },
  });
  assert.equal(r.status, 200, `login ${email} a eșuat`);
  return r.body;
}

// --- Roluri ---

test("login antonia întoarce role admin", async () => {
  const { user } = await login("antonia@vycprod.local");
  assert.equal(user.role, "admin");
});

test("login ana întoarce role client", async () => {
  const { user } = await login("ana@vycprod.local");
  assert.equal(user.role, "client");
});

test("register creează client", async () => {
  const r = await cerere("/auth/register", {
    method: "POST",
    body: { nume: `Test ${Date.now()}`, email: `test${Date.now()}@test.ro`, parola: "parola123" },
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.role, "client");
});

test("me întoarce rolul din DB chiar cu token fără role", async (t) => {
  if (!process.env.JWT_SECRET) return t.skip("JWT_SECRET nesetat");
  const token = jwt.sign({ sub: 154, email: "ana@vycprod.local" }, process.env.JWT_SECRET);
  const r = await cerere("/auth/me", { token });
  assert.equal(r.status, 200);
  assert.equal(r.body.role, "client");
});

// --- Paza de admin ---

const RUTE_ADMIN = ["/piese", "/facturi", "/clienti", "/furnizori", "/log"];

test("client primește 403 pe rutele de gestiune", async () => {
  const { token } = await login("ana@vycprod.local");
  for (const ruta of RUTE_ADMIN) {
    const r = await cerere(ruta, { token });
    assert.equal(r.status, 403, `${ruta} ar trebui să fie 403 pentru client`);
  }
});

test("token vechi de admin fără role trece de pază (rol citit din DB)", async (t) => {
  if (!process.env.JWT_SECRET) return t.skip("JWT_SECRET nesetat");
  const token = jwt.sign({ sub: 156, email: "antonia@vycprod.local" }, process.env.JWT_SECRET);
  const r = await cerere("/piese", { token });
  assert.equal(r.status, 200);
});

test("admin primește 200 pe rutele de gestiune", async () => {
  const { token } = await login("antonia@vycprod.local");
  for (const ruta of RUTE_ADMIN) {
    const r = await cerere(ruta, { token });
    assert.equal(r.status, 200, `${ruta} ar trebui să fie 200 pentru admin`);
  }
});

test("client poate plasa comandă, iar id_client trimis e ignorat", async () => {
  const { token } = await login("ana@vycprod.local");
  const r = await cerere("/facturi", {
    token,
    method: "POST",
    body: {
      id_client: 1,
      client: { nume: "Test Client", telefon: "0700000000" },
      produse: [{ id_produs: 1, cantitate: 1 }],
    },
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.client_nume, "Test Client");
});

// --- Regula de proprietate între admine ---

test("Antonia primește 404 pe piesa Adinei și invers", async () => {
  const antonia = await login("antonia@vycprod.local");
  const adina = await login("adina@vycprod.local");
  assert.equal((await cerere("/piese/502", { token: antonia.token })).status, 404);
  assert.equal((await cerere("/piese/1", { token: adina.token })).status, 404);
  assert.equal((await cerere("/piese/502", { token: adina.token })).status, 200);
});

// --- Catalog public ---

test("catalog fără token întoarce toate piesele, cu proprietarul", async () => {
  const r = await cerere("/catalog");
  assert.equal(r.status, 200);
  assert.ok(r.body.length >= 502, `doar ${r.body.length} piese`);
  assert.ok(r.body.every((p) => typeof p.user_id === "number"));
});

test("catalog conține piese ale ambelor admine", async () => {
  const r = await cerere("/catalog");
  const proprietari = new Set(r.body.map((p) => p.user_id));
  assert.ok(proprietari.has(156) && proprietari.has(157));
});

test("catalog/:id întoarce piesa Adinei fără token", async () => {
  const r = await cerere("/catalog/502");
  assert.equal(r.status, 200);
  assert.equal(r.body.id, 502);
  assert.equal(r.body.user_id, 157);
});

test("catalog/99999 → 404, catalog/abc → 400", async () => {
  assert.equal((await cerere("/catalog/99999")).status, 404);
  assert.equal((await cerere("/catalog/abc")).status, 400);
});

// --- Rezumatul facturilor (cifrele întregului magazin) ---

test("facturi/rezumat numără toate facturile magazinului, nu doar lista", async () => {
  const { token } = await login("antonia@vycprod.local");
  const lista = await cerere("/facturi", { token });
  const r = await cerere("/facturi/rezumat", { token });
  assert.equal(r.status, 200);
  assert.equal(typeof r.body.numar, "number");
  assert.equal(typeof r.body.total, "number");
  assert.ok(r.body.numar > lista.body.length, `numar=${r.body.numar}, lista=${lista.body.length}`);
  const sumaLista = lista.body.reduce((s, f) => s + Number(f.total), 0);
  assert.ok(r.body.total > sumaLista);
});

test("facturi/rezumat e doar pentru administratori", async () => {
  const { token } = await login("ana@vycprod.local");
  const r = await cerere("/facturi/rezumat", { token });
  assert.equal(r.status, 403);
});

// --- Comanda nu poate depăși stocul ---

test("comanda peste stoc → 409, iar stocul rămâne neschimbat", async () => {
  const { token } = await login("ana@vycprod.local");
  const inainte = await cerere("/catalog/503");
  const stoc = inainte.body.stocCantitate;
  const r = await cerere("/facturi", {
    token,
    method: "POST",
    body: {
      client: { nume: "Test Stoc", telefon: "0700000000" },
      produse: [{ id_produs: 503, cantitate: stoc + 1000 }],
    },
  });
  assert.equal(r.status, 409);
  assert.match(r.body.error, /stoc/i);
  const dupa = await cerere("/catalog/503");
  assert.equal(dupa.body.stocCantitate, stoc);
});
