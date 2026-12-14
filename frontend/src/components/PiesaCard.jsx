import { Link } from "react-router-dom";
import { ETICHETE_TIP, getPretPiesa, formatVehicul } from "../constants.js";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";

export default function PiesaCard({ piesa, onToggle, onDelete }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const pret = getPretPiesa(piesa);
  const cantitate = piesa.stocCantitate ?? 0;
  const vehicul = formatVehicul(piesa.marca, piesa.model);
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
      {/* Rând meta sus: Sistem în violet + SKU copiabil monospace */}
      <div className="ep-card-meta-top">
        <span className="ep-card-brand">
          {ETICHETE_TIP[piesa.tip] || piesa.tip}
        </span>

        <button
          type="button"
          className="ep-sku-btn"
          onClick={handleCopyCode}
          title="Clic pentru a copia codul piesei"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          AP-00{piesa.id}
        </button>
      </div>

      {/* Corp card: Titlu two-tone (nume bold + specificații discrete) */}
      <div className="ep-card-body">
        <Link
          to={`/piese/${piesa.id}`}
          className="ep-part-link"
          data-testid="item-link"
        >
          <h3 className="part-title" data-testid="item-title">
            {piesa.titlu}
          </h3>
        </Link>

        <div className="ep-part-specs">
          {vehicul && (
            <span style={{ color: "var(--electric-ink)", fontWeight: 600 }}>
              {vehicul}
            </span>
          )}
          {vehicul && (piesa.categorie_nume || piesa.furnizor_nume) && <span>&middot;</span>}
          {piesa.categorie_nume && <span>{piesa.categorie_nume}</span>}
          {piesa.categorie_nume && piesa.furnizor_nume && <span>&middot;</span>}
          {piesa.furnizor_nume && <span>{piesa.furnizor_nume}</span>}
          {!vehicul && !piesa.categorie_nume && !piesa.furnizor_nume && (
            <span>Piesă aftermarket / OE verificată</span>
          )}
        </div>

        {/* Status stoc + bară nivel */}
        <div className="ep-stock-row">
          <div className="ep-stock-line">
            <span className={piesa.inStoc ? "stock-tag in-stock" : "stock-tag out-of-stock"}>
              {piesa.inStoc
                ? `În stoc (${cantitate || 1} buc. · 24–48h)`
                : "Indisponibil (0 buc.)"}
            </span>
            {stocCrit && <span className="stock-low-badge">Stoc redus</span>}
          </div>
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

      {/* Zonă conversie stil epiesa: Preț stânga + Buton Coș Rose Berry dreapta */}
      <div className="ep-card-commerce">
        <div className="ep-price-block">
          <div className="ep-price-main">
            <span className="ep-price-num">{pret}</span>
            <span className="ep-price-cur">RON</span>
          </div>
          <span className="ep-price-vat">cu TVA</span>
        </div>

        <button
          type="button"
          className="btn-add-cart"
          onClick={() => addToCart(piesa)}
          disabled={!piesa.inStoc}
          title={piesa.inStoc ? "Adaugă piesa în coș" : "Piesa este indisponibilă"}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          În coș
        </button>
      </div>

      {/* Bandă discretă de administrare în subsol */}
      <div className="ep-card-admin">
        <label className="card-left" title="Comută disponibilitatea în stoc">
          <input
            type="checkbox"
            checked={piesa.inStoc}
            onChange={() => onToggle(piesa.id)}
            data-testid="item-toggle"
          />
          <span>În stoc</span>
        </label>

        <div className="ep-admin-links">
          <Link to={`/piese/${piesa.id}`} className="ep-detail-link">
            Detalii &rarr;
          </Link>
          <button
            type="button"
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
