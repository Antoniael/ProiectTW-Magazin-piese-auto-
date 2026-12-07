import { Link } from "react-router-dom";
import PiesaCard from "./PiesaCard.jsx";
import { ETICHETE_TIP, getPretPiesa } from "../constants.js";
import { useCart } from "../context/cartContext.js";

export default function PiesaList({
  piese,
  onToggle,
  onDelete,
  viewMode = "carduri",
}) {
  const { addToCart } = useCart();

  if (piese.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        Nu există nicio piesă în catalog.
      </p>
    );
  }

  if (viewMode === "tabel") {
    return (
      <div
        tabIndex="0"
        role="region"
        aria-label="Tabel catalog piese auto"
        className="table-wrapper"
      >
        <table className="parts-table">
          <thead>
            <tr>
              <th>Denumire piesă</th>
              <th>Sistem / Categorie</th>
              <th>Preț</th>
              <th>Stoc</th>
              <th>Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {piese.map((piesa) => {
              const pret = getPretPiesa(piesa);
              const stocCrit =
                piesa.inStoc && (piesa.stocCantitate ?? 0) > 0 && piesa.stocCantitate < 5;
              return (
                <tr
                  key={piesa.id}
                  className={!piesa.inStoc ? "table-row-done" : undefined}
                  data-testid="item"
                  data-id={piesa.id}
                >
                  <th scope="row">
                    <Link
                      to={`/piese/${piesa.id}`}
                      className="table-title-link"
                      data-testid="item-link"
                    >
                      <span data-testid="item-title">{piesa.titlu}</span>
                    </Link>
                    <span className="part-code" style={{ display: "block", marginTop: "2px" }}>
                      COD: AP-00{piesa.id}
                    </span>
                  </th>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                      <span className={`badge badge-${piesa.tip}`}>
                        {ETICHETE_TIP[piesa.tip] || piesa.tip}
                      </span>
                      {piesa.categorie_nume && (
                        <span className="part-category">{piesa.categorie_nume}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="part-price">{pret} RON</span>
                  </td>
                  <td>
                    <label className="table-stock-cell">
                      <input
                        type="checkbox"
                        checked={piesa.inStoc}
                        onChange={() => onToggle(piesa.id)}
                        data-testid="item-toggle"
                      />
                      <span className={piesa.inStoc ? "stock-tag in-stock" : "stock-tag out-of-stock"}>
                        {piesa.inStoc ? `${piesa.stocCantitate ?? 1} buc.` : "0 buc."}
                      </span>
                      {stocCrit && <span className="stock-low-badge">Redus</span>}
                    </label>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn-add-cart"
                        onClick={() => addToCart(piesa)}
                        disabled={!piesa.inStoc}
                      >
                        În coș
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onDelete(piesa.id)}
                        aria-label={`Șterge ${piesa.titlu}`}
                        data-testid="item-delete"
                      >
                        Șterge
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <ul className="item-list item-grid">
      {piese.map((piesa) => (
        <PiesaCard
          key={piesa.id}
          piesa={piesa}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
