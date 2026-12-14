import styles from "./Pagination.module.css";

// Numerele de pagină afișate: prima, ultima și vecinii paginii curente
function paginiVizibile(curenta, total) {
  const set = new Set([1, total, curenta - 1, curenta, curenta + 1]);
  const lista = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const rezultat = [];
  lista.forEach((n, i) => {
    if (i > 0 && n - lista[i - 1] > 1) rezultat.push(`gap-${n}`);
    rezultat.push(n);
  });
  return rezultat;
}

export default function Pagination({ pagina, totalPagini, onChange }) {
  if (totalPagini <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="Pagini">
      <button
        type="button"
        className={styles.pageBtn}
        onClick={() => onChange(pagina - 1)}
        disabled={pagina === 1}
        aria-label="Pagina anterioară"
      >
        ‹
      </button>
      {paginiVizibile(pagina, totalPagini).map((n) =>
        typeof n === "string" ? (
          <span key={n} className={styles.gap} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            className={`${styles.pageBtn} ${n === pagina ? styles.pageOn : ""}`}
            onClick={() => onChange(n)}
            aria-current={n === pagina ? "page" : undefined}
          >
            {n}
          </button>
        )
      )}
      <button
        type="button"
        className={styles.pageBtn}
        onClick={() => onChange(pagina + 1)}
        disabled={pagina === totalPagini}
        aria-label="Pagina următoare"
      >
        ›
      </button>
    </nav>
  );
}
