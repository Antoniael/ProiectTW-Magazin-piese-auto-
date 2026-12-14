import { Link } from "react-router-dom";
import styles from "./InfoPage.module.css";

export default function NotFoundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.notFound} data-testid="not-found">
        <p className={styles.code404} aria-hidden="true">
          404
        </p>
        <h1>Pagina nu a fost găsită</h1>
        <p className={styles.lead}>Adresa nu există sau piesa căutată a fost scoasă din catalog.</p>
        <Link to="/" className="btn btn-primary btn-lg">
          ← Înapoi la catalog
        </Link>
      </section>
    </div>
  );
}
