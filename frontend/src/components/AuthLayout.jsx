import { Link, Outlet } from "react-router-dom";
import styles from "./AuthLayout.module.css";
import LogoMark from "./ui/LogoMark.jsx";

// Pagini de autentificare: panou de bun venit în stânga, formularul în dreapta (fără antetul magazinului)
export default function AuthLayout() {
  return (
    <div className={styles.page}>
      <aside className={styles.welcome}>
        <Link to="/" className={styles.brand} aria-label="VYC PROD — înapoi în magazin">
          <span className={styles.mark} aria-hidden="true">
            <LogoMark size={26} />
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
