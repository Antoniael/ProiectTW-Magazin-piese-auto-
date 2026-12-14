import { Link, Outlet } from "react-router-dom";
import styles from "./AuthLayout.module.css";

// Pagini de autentificare: panou de bun venit în stânga, formularul în dreapta (fără antetul magazinului)
export default function AuthLayout() {
  return (
    <div className={styles.page}>
      <aside className={styles.welcome}>
        <Link to="/" className={styles.brand} aria-label="VYC PROD — înapoi în magazin">
          <span className={styles.mark} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3" />
            </svg>
          </span>
          VYC<span>PROD</span>
        </Link>
        <div className={styles.message}>
          <h2>Piese auto potrivite pentru mașina ta.</h2>
          <p>Peste 500 de piese în stoc, livrare în 24–48h și comenzi urmărite din contul tău.</p>
        </div>
        <ul className={styles.points}>
          <li>Catalog filtrat după marca și modelul tău</li>
          <li>Coș păstrat între vizite</li>
          <li>Factură pentru fiecare comandă</li>
        </ul>
      </aside>

      <main className={styles.formSide} id="continut">
        <Link to="/" className={styles.back}>
          ← Înapoi în magazin
        </Link>
        <div className={styles.formBox}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
