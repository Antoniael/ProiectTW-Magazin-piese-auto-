import { PRAG_STOC_REDUS } from "../constants.js";

// Starea stocului unei piese, pentru afișare
export function stareStoc(piesa) {
  const cant = piesa.stocCantitate ?? 0;
  if (!piesa.inStoc) return { cls: "out", text: "Stoc epuizat", detaliu: "revine în curând" };
  if (cant > 0 && cant < PRAG_STOC_REDUS) {
    return { cls: "low", text: "Stoc redus", detaliu: `${cant} buc. rămase` };
  }
  return { cls: "ok", text: "În stoc", detaliu: `${cant || 1} buc. · livrare 24–48h` };
}

export const formatPret = (n) =>
  `${Number(n).toLocaleString("ro-RO", { maximumFractionDigits: 2 })} lei`;

// Dată calendaristică în format românesc (ex. 14.12.2026); „—” dacă lipsește
export function formatData(valoare) {
  if (!valoare) return "—";
  const d = new Date(valoare);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("ro-RO");
}
