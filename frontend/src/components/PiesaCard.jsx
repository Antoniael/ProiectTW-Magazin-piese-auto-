import { Link } from "react-router-dom";
import { ETICHETE_TIP, ICONS_TIP, getPretPiesa } from "../constants.js";
import { useCart } from "../context/cartContext.js";

export default function PiesaCard({ piesa, onToggle, onDelete }) {
  const { addToCart } = useCart();
  const pret = getPretPiesa(piesa);

  return (
    <li
      className={!piesa.inStoc ? "item-card done" : "item-card"}
      data-testid="item"
      data-id={piesa.id}
    >
      <div className="card-thumb">
        <span className="part-icon">{ICONS_TIP[piesa.tip] || "🔧"}</span>
      </div>

      <div className="card-main">
        <div className="card-header-row">
          <span className={`badge badge-${piesa.tip}`}>
            {ETICHETE_TIP[piesa.tip] || piesa.tip}
          </span>
          <span className="part-code">COD: AP-00{piesa.id}</span>
          <span className="part-price">{pret} RON</span>
        </div>

        <Link
          to={`/piese/${piesa.id}`}
          className="part-title"
          data-testid="item-link"
          style={{ textDecoration: "none", color: "inherit", display: "inline-block" }}
        >
          <h3 className="part-title" data-testid="item-title" style={{ margin: 0 }}>
            {piesa.titlu}
          </h3>
        </Link>

        <div className="card-status-row">
          <span className={piesa.inStoc ? "stock-tag in-stock" : "stock-tag out-of-stock"}>
            {piesa.inStoc ? "● În stoc (livrare 24-48h)" : "○ Indisponibil"}
          </span>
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
          🛒 În coș
        </button>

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
          🗑️ Șterge
        </button>
      </div>
    </li>
  );
}
