// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
// Resursa temei proprii este "piese".
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Funcție comună: trimite JSON și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
}

export function fetchPiese() {
  return request("/piese");
}

export function fetchPiesa(id) {
  return request(`/piese/${id}`);
}

export function createPiesa(piesa) {
  return request("/piese", { method: "POST", body: JSON.stringify(piesa) });
}

export function updatePiesa(id, changes) {
  return request(`/piese/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deletePiesa(id) {
  return request(`/piese/${id}`, { method: "DELETE" });
}

export function fetchCategorii() {
  return request("/categorii");
}

export function fetchFurnizori() {
  return request("/furnizori");
}

export function createFurnizor(furnizor) {
  return request("/furnizori", { method: "POST", body: JSON.stringify(furnizor) });
}

export function fetchClienti() {
  return request("/clienti");
}

export function createClient(client) {
  return request("/clienti", { method: "POST", body: JSON.stringify(client) });
}

export function fetchFacturi() {
  return request("/facturi");
}

export function fetchFactura(id) {
  return request(`/facturi/${id}`);
}

export function createFactura(payload) {
  return request("/facturi", { method: "POST", body: JSON.stringify(payload) });
}

export function fetchLog() {
  return request("/log");
}
