import { Link } from "react-router-dom";
import { CHEIE_RECENTE, citesteJson } from "../lib/storage.js";
import { recentePentruAfisare } from "../lib/recente.js";
import { formatVehicul, getPretPiesa } from "../constants.js";
import { formatPret } from "../lib/piesa.js";
import CategoryIcon from "./ui/CategoryIcon.jsx";
import styles from "../pages/PiesaDetaliuPage.module.css";

// Ultimele piese deschise de vizitator (fără cea curentă). Nu apare dacă lista e goală.
export default function RecentViewed({ excludeId }) {
  const piese = recentePentruAfisare(citesteJson(CHEIE_RECENTE, []), excludeId);
  if (piese.length === 0) return null;

  return (
    <section className={styles.recent} aria-labelledby="titlu-recente">
      <h2 id="titlu-recente">Vizualizate recent</h2>
      <ul className={styles.recentList}>
        {piese.map((p) => (
          <li key={p.id}>
            <Link to={`/piese/${p.id}`} className={styles.recentCard}>
              <CategoryIcon categorieId={p.categorie_id} size="xs" />
              <span className={styles.recentInfo}>
                <strong>{p.titlu}</strong>
                <small>{formatVehicul(p.marca, p.model) ?? "Universală"}</small>
                <span className={styles.recentPrice}>{formatPret(getPretPiesa(p))}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
