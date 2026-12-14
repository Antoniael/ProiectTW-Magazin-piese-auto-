import { useState } from "react";

export const PE_PAGINA = 20;

// Paginare pentru o listă deja filtrată. `cheie` descrie filtrele curente:
// când se schimbă (ex. o căutare nouă), lista revine la pagina 1.
export function usePaginare(lista, cheie = "", pePagina = PE_PAGINA) {
  const [stare, setStare] = useState({ cheie, n: 1 });
  const totalPagini = Math.max(1, Math.ceil(lista.length / pePagina));
  const pagina = Math.min(stare.cheie === cheie ? stare.n : 1, totalPagini);
  return {
    pagina,
    totalPagini,
    vizibile: lista.slice((pagina - 1) * pePagina, pagina * pePagina),
    schimba(n) {
      setStare({ cheie, n });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  };
}
