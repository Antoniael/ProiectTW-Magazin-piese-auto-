// Piesele vizualizate recent (ținute în browser): logică pură, fără React.
const MAX_SALVATE = 5;
const MAX_AFISATE = 4;

function curata(lista) {
  return Array.isArray(lista) ? lista.filter((x) => x && typeof x === "object" && Number.isInteger(x.id)) : [];
}

export function adaugaRecent(lista, piesa) {
  const intrare = {
    id: piesa.id,
    titlu: piesa.titlu,
    pret: piesa.pret,
    categorie_id: piesa.categorie_id ?? null,
    marca: piesa.marca ?? null,
    model: piesa.model ?? null,
  };
  return [intrare, ...curata(lista).filter((x) => x.id !== piesa.id)].slice(0, MAX_SALVATE);
}

export function recentePentruAfisare(lista, excludeId) {
  return curata(lista)
    .filter((x) => x.id !== excludeId)
    .slice(0, MAX_AFISATE);
}
