import styles from "./CategoryIcon.module.css";

// Desene simple (stroke) pentru fiecare categorie; 0 = piesă fără categorie
const DESENE = {
  1: ( // Sistem frânare: disc cu etrier
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M12 3.5v2.2M20.5 12h-2.2M12 20.5v-2.2M3.5 12h2.2" />
      <path d="M17.2 5.6a8.6 8.6 0 0 1 2.4 3.2" strokeWidth="3" />
    </>
  ),
  2: ( // Filtre
    <>
      <rect x="6.5" y="3" width="11" height="18" rx="3" />
      <path d="M6.5 8h11M6.5 16h11M9.5 8v8M12 8v8M14.5 8v8" />
    </>
  ),
  3: ( // Suspensie: amortizor cu arc
    <>
      <path d="M12 2.5v3M12 18.5v3" />
      <rect x="9" y="5.5" width="6" height="13" rx="1.5" />
      <path d="M7 8.5l10 1.5M7 11.5l10 1.5M7 14.5l10 1.5" />
    </>
  ),
  4: ( // Motor
    <>
      <path d="M7 9V6.5h6V9" />
      <path d="M4 10h14l2 2v5h-3l-1.5 2H8L6.5 17H4z" />
      <path d="M2 12.5v3M10 6.5V5M8.5 5h3" />
    </>
  ),
  5: ( // Iluminare: far
    <>
      <path d="M13 5c-4.4 0-8 3.1-8 7s3.6 7 8 7z" />
      <path d="M16.5 8.5 21 7.5M16.5 12H21M16.5 15.5l4.5 1" />
    </>
  ),
  6: ( // Baterii
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M7 7V5h3v2M14 7V5h3v2M7 13h3M15.5 11.5v3M14 13h3" />
    </>
  ),
  0: ( // Generic: rotiță dințată
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3" />
    </>
  ),
};

export default function CategoryIcon({ categorieId, size = "sm" }) {
  const id = DESENE[categorieId] ? categorieId : 0;
  return (
    <span className={`${styles.icon} ${styles[size]}`} data-cat={id} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {DESENE[id]}
      </svg>
    </span>
  );
}
