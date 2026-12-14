// Citire/scriere sigură în localStorage: un JSON stricat sau o cheie lipsă
// nu trebuie să rupă pagina.

export const CHEIE_MASINA = "vycprod_masina";
export const CHEIE_RECENTE = "vycprod_recente";

export function citesteJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function scrieJson(key, value) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // stocare plină sau blocată: ignorăm
  }
}
