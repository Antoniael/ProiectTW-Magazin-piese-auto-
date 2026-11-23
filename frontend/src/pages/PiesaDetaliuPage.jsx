import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchPiesa } from "../api.js";
import { ETICHETE_TIP, ICONS_TIP, getPretPiesa } from "../constants.js";
import { useCart } from "../context/cartContext.js";

export default function PiesaDetaliuPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [piesa, setPiesa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await fetchPiesa(id);
        if (!ignore) {
          setPiesa(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="detail-view">
        <p className="info" data-testid="loading">
          Se încarcă detaliile piesei auto...
        </p>
      </div>
    );
  }

  if (error || !piesa) {
    return (
      <div className="detail-view">
        <div className="error" data-testid="error">
          <p>
            Nu s-au putut încărca detaliile piesei: {error ?? "Piesa nu a fost găsită în catalog."}
          </p>
          <Link to="/" className="btn" style={{ marginTop: "12px", display: "inline-block" }}>
            &larr; Înapoi la catalog
          </Link>
        </div>
      </div>
    );
  }

  const pret = getPretPiesa(piesa);

  return (
    <div className="detail-view">
      <section className="panel" data-testid="detail">
        <div className="detail-header">
          <div className="detail-icon">
            <span>{ICONS_TIP[piesa.tip] || "🔧"}</span>
          </div>
          <div>
            <span className={`badge badge-${piesa.tip}`}>
              {ETICHETE_TIP[piesa.tip] || piesa.tip}
            </span>
            <h2 className="detail-title" data-testid="detail-title" style={{ marginTop: "8px" }}>
              {piesa.titlu}
            </h2>
          </div>
        </div>

        <dl className="detail-fields">
          <dt>Cod piesă / Referință</dt>
          <dd>
            <code>COD: AP-00{piesa.id}</code>
          </dd>

          <dt>Preț</dt>
          <dd>
            <strong style={{ fontSize: "1.2rem", color: "var(--accent-dark)" }}>
              {pret} RON
            </strong>
          </dd>

          <dt>Categorie sistem</dt>
          <dd>{ETICHETE_TIP[piesa.tip] || piesa.tip}</dd>

          <dt>Stare stoc</dt>
          <dd>
            <span className={`badge ${piesa.inStoc ? "badge-success" : "badge-warning"}`}>
              {piesa.inStoc ? "● În stoc (livrare 24-48h)" : "○ Indisponibil"}
            </span>
          </dd>

          <dt>Compatibilitate vehicul</dt>
          <dd>Compatibilitate 100% verificată conform seriei de șasiu (VIN)</dd>

          <dt>Garanție comercială</dt>
          <dd>24 luni pentru persoane fizice / 12 luni pentru persoane juridice</dd>
        </dl>

        <div style={{ marginTop: "32px", paddingTop: "20px", borderTop: "1px solid var(--border)", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => addToCart(piesa)}
            disabled={!piesa.inStoc}
          >
            🛒 Adaugă în coș ({pret} RON)
          </button>
          <Link to="/" className="btn btn-secondary">
            &larr; Înapoi la catalog
          </Link>
        </div>
      </section>
    </div>
  );
}
