// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
// Resursa temei proprii este "piese".
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "vycprod_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Funcție comună: trimite JSON și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Catalogul public al magazinului (merge și fără cont)
export function fetchCatalog() {
  return request("/catalog");
}

export function fetchCatalogPiesa(id) {
  return request(`/catalog/${id}`);
}

// Piesele administratorului logat (regula de proprietate)
export function fetchPiese() {
  return request("/piese");
}

// Pagina de detaliu (S8-R4): citește piesa din catalogul public, ca să meargă și fără cont
export function fetchPiesa(id) {
  return fetchCatalogPiesa(id);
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

// Numărul și valoarea tuturor facturilor (lista de facturi conține doar ultimele 100)
export function fetchRezumatFacturi() {
  return request("/facturi/rezumat");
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
