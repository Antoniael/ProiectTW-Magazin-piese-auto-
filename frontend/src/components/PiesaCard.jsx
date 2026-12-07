import { Link } from "react-router-dom";
import { ETICHETE_TIP, getPretPiesa } from "../constants.js";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";

export default function PiesaCard({ piesa, onToggle, onDelete }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const pret = getPretPiesa(piesa);
  const cantitate = piesa.stocCantitate ?? 0;
  const stocCrit = piesa.inStoc && cantitate > 0 && cantitate < 5;
  const nivelProcent = piesa.inStoc ? Math.min(100, Math.max(12, cantitate * 2)) : 0;

  function handleCopyCode() {
    const cod = `AP-00${piesa.id}`;
    navigator.clipboard?.writeText(cod).catch(() => {});
    showToast(`Codul ${cod} a fost copiat`, "info");
  }

  return (
    <li
      className={!piesa.inStoc ? "item-card item-card-grid done" : "item-card item-card-grid"}
      data-testid="item"
      data-id={piesa.id}
    >
      <div className="card-top-meta">
        <div className="card-badges">
          <div className="card-header-row">
            <span className={`badge badge-${piesa.tip}`}>
              {ETICHETE_TIP[piesa.tip] || piesa.tip}
            </span>
            {piesa.categorie_nume && (
              <span className="part-category">{piesa.categorie_nume}</span>
            )}
            {stocCrit && (
              <span className="stock-low-badge">Stoc redus</span>
            )}
          </div>
          <button
            type="button"
            className="part-code-btn"
            onClick={handleCopyCode}
            title="Clic pentru a copia codul piesei"
          >
            COD: AP-00{piesa.id}
          </button>
        </div>

        <span className="part-price">{pret} RON</span>
      </div>

      <div className="card-main">
        <Link
          to={`/piese/${piesa.id}`}
          className="part-title"
          data-testid="item-link"
          style={{ textDecoration: "none", color: "inherit", display: "block" }}
        >
          <h3 className="part-title" data-testid="item-title" style={{ margin: 0 }}>
            {piesa.titlu}
          </h3>
        </Link>

        <div className="card-status-row">
          <span className={piesa.inStoc ? "stock-tag in-stock" : "stock-tag out-of-stock"}>
            {piesa.inStoc
              ? `În stoc (${cantitate || 1} buc. · livrare 24-48h)`
              : "Indisponibil (0 buc.)"}
          </span>
          <div className="stock-meter" aria-hidden="true">
            <span
              className={`stock-meter-fill ${
                !piesa.inStoc
                  ? "meter-empty"
                  : stocCrit
                  ? "meter-low"
                  : "meter-ok"
              }`}
              style={{ width: `${nivelProcent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="btn-add-cart"
          onClick={() => addToCart(piesa)}
          disabled={!piesa.inStoc}
          title={piesa.inStoc ? "Adaugă piesa în coș" : "Piesa este indisponibilă"}
        >
          În coș
        </button>

        <div className="card-actions-right">
          <label className="card-left" title="Comută disponibilitatea în stoc">
            <input
              type="checkbox"
              checked={piesa.inStoc}
              onChange={() => onToggle(piesa.id)}
              data-testid="item-toggle"
            />
            <span className="stock-label">În stoc</span>
          </label>

          <button
            className="btn-danger"
            onClick={() => onDelete(piesa.id)}
            aria-label={`Șterge ${piesa.titlu}`}
            title="Șterge piesa din catalog"
            data-testid="item-delete"
          >
            Șterge
          </button>
        </div>
      </div>
    </li>
  );
}
