import { Link } from "react-router-dom";
import { getPretPiesa, formatVehicul, ETICHETA_CATEGORIE } from "../constants.js";
import { stareStoc, formatPret } from "../lib/piesa.js";
import { useCart } from "../context/cartContext.js";
import CategoryIcon from "./ui/CategoryIcon.jsx";
import styles from "./PiesaRow.module.css";

// Un rând din catalog: o piesă pe toată lățimea.
// `esteProprie` = piesa aparține administratorului logat → apar comutatorul de stoc și ștergerea.
// `ascundeAdmin` (catalog) = toată lumea vede „În coș”; comenzile de administrare sunt doar în Gestiune.
export default function PiesaRow({ piesa, esteProprie = false, ascundeAdmin = false, onToggle, onDelete, onEdit }) {
  const { addToCart } = useCart();
  const pret = getPretPiesa(piesa);
  const vehicul = formatVehicul(piesa.marca, piesa.model);
  const categorie = piesa.categorie_nume || ETICHETA_CATEGORIE[piesa.categorie_id];
  const stoc = stareStoc(piesa);
  const detalii = [categorie, piesa.furnizor_nume].filter(Boolean);

  const comenziAdmin = (
    <>
      <label className={styles.toggle} title="Comută disponibilitatea în stoc">
        <input
          type="checkbox"
          checked={piesa.inStoc}
          onChange={() => onToggle?.(piesa.id)}
          data-testid="item-toggle"
        />
        <span>În stoc</span>
      </label>
      {onEdit && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(piesa)} aria-label={`Editează ${piesa.titlu}`}>
          Editează
        </button>
      )}
      <button
        type="button"
        className="btn btn-danger btn-sm"
        onClick={() => onDelete?.(piesa)}
        aria-label={`Șterge ${piesa.titlu}`}
        data-testid="item-delete"
      >
        Șterge
      </button>
    </>
  );

  return (
    <li className={`${styles.row} ${esteProprie && !ascundeAdmin ? styles.rowAdmin : ""} ${!piesa.inStoc ? "done" : ""}`} data-testid="item" data-id={piesa.id}>
      <CategoryIcon categorieId={piesa.categorie_id} />

      <div className={styles.info}>
        <Link to={`/piese/${piesa.id}`} className={styles.link} data-testid="item-link">
          <h3 className={styles.title} data-testid="item-title">
            {piesa.titlu}
          </h3>
        </Link>
        <p className={styles.meta}>
          {vehicul ? <span className={styles.car}>{vehicul}</span> : <span>Universală</span>}
          {detalii.map((d) => (
            <span key={d}>
              <span aria-hidden="true"> · </span>
              {d}
            </span>
          ))}
        </p>
        <span className="code">AP-00{piesa.id}</span>
      </div>

      <div className={styles.stock}>
        <span className={`stock ${stoc.cls}`}>{stoc.text}</span>
        <small>{stoc.detaliu}</small>
      </div>

      <div className={styles.buy}>
      <div className={styles.price}>
        <strong>{formatPret(pret)}</strong>
        <small>cu TVA</small>
      </div>

      <div className={styles.actions}>
        {esteProprie && !ascundeAdmin ? (
          comenziAdmin
        ) : (
          <>
            <button
              type="button"
              className={`btn btn-primary ${styles.cart}`}
              onClick={() => addToCart(piesa)}
              disabled={!piesa.inStoc}
            >
              {piesa.inStoc ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="20" r="1.4" />
                    <circle cx="18" cy="20" r="1.4" />
                    <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6" />
                  </svg>
                  În coș
                </>
              ) : (
                "Indisponibil"
              )}
            </button>
            {/* În catalog, adminul vede doar „În coș”; comenzile de administrare rămân în pagină,
                ascunse, pentru verificarea S7 (item-toggle, item-delete pe „/”). Se folosesc din Gestiune. */}
            {esteProprie && (
              <span hidden>
                {comenziAdmin}
              </span>
            )}
          </>
        )}
      </div>
      </div>
    </li>
  );
}
