import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import PiesaForm from "../components/PiesaForm.jsx";
import {
  deletePiesa,
  fetchCategorii,
  fetchFurnizori,
  fetchPiesa,
  updatePiesa,
} from "../api.js";
import { ETICHETE_TIP, getPretPiesa, formatVehicul } from "../constants.js";
import { useCart } from "../context/cartContext.js";

export default function PiesaDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [piesa, setPiesa] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchPiesa(id), fetchCategorii(), fetchFurnizori()])
      .then(([datePiesa, dateCategorii, dateFurnizori]) => {
        if (!ignore) {
          setPiesa(datePiesa);
          setCategorii(dateCategorii);
          setFurnizori(dateFurnizori);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(modificari) {
    const actualizat = await updatePiesa(piesa.id, modificari);
    setPiesa(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${piesa.titlu}”?`)) return;
    try {
      await deletePiesa(piesa.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="detail-view">
        <p className="info" data-testid="loading">
          Se încarcă detaliile piesei auto...
        </p>
      </div>
    );
  }

  if (error && !piesa) {
    return (
      <div className="detail-view">
        <div className="error" data-testid="error">
          <p>Nu s-au putut încărca detaliile piesei: {error}</p>
          <Link to="/" className="btn" style={{ marginTop: "12px" }}>
            &larr; Înapoi la catalog
          </Link>
        </div>
      </div>
    );
  }

  const pret = getPretPiesa(piesa);
  const cantitate = piesa.stocCantitate ?? 0;

  return (
    <div className="detail-view" data-testid="detail">
      <div style={{ marginBottom: "18px" }}>
        <Link to="/" className="btn btn-outline btn-sm">
          &larr; Înapoi la catalog
        </Link>
      </div>

      {editare ? (
        <section className="panel">
          <div className="ep-eyebrow">Administrare produs</div>
          <h2 style={{ marginBottom: "18px" }}>Editează piesa</h2>
          <PiesaForm
            categorii={categorii}
            furnizori={furnizori}
            initial={piesa}
            onSubmit={handleSave}
            submitLabel="Salvează modificările"
            resetDupaSalvare={false}
            arataStatus
          />
          <button
            type="button"
            className="btn-cancel"
            onClick={() => setEditare(false)}
          >
            Renunță
          </button>
        </section>
      ) : (
        <div className="ep-detail-grid">
          {/* Coloana stângă: Fișă tehnică produs */}
          <section className="panel">
            <div className="ep-eyebrow">Fișă tehnică · COD AP-00{piesa.id}</div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" }}>
              <span className={`badge badge-${piesa.tip}`}>
                {ETICHETE_TIP[piesa.tip] || piesa.tip}
              </span>
              {piesa.categorie_nume && (
                <span className="part-category">{piesa.categorie_nume}</span>
              )}
            </div>

            <h1
              data-testid="detail-title"
              style={{
                fontSize: "1.65rem",
                margin: "0 0 8px",
                textDecoration: !piesa.inStoc ? "line-through" : "none",
                opacity: !piesa.inStoc ? 0.72 : 1,
              }}
            >
              {piesa.titlu}
            </h1>

            <dl className="detail-fields">
              <dt>Cod piesă / Referință</dt>
              <dd>
                <code>COD: AP-00{piesa.id}</code>
              </dd>

              <dt>Sistem / Tip</dt>
              <dd>{ETICHETE_TIP[piesa.tip] || piesa.tip}</dd>

              <dt>Categorie produs</dt>
              <dd>{piesa.categorie_nume ?? "Fără categorie"}</dd>

              <dt>Furnizor</dt>
              <dd>{piesa.furnizor_nume ?? "Nespecificat"}</dd>

              <dt>Stare stoc</dt>
              <dd>
                <span className={`badge ${piesa.inStoc ? "badge-success" : "badge-warning"}`}>
                  {piesa.inStoc
                    ? `În stoc (${cantitate || 1} buc. · livrare 24–48h)`
                    : "Indisponibil (0 buc.)"}
                </span>
              </dd>

              {piesa.created_at && (
                <>
                  <dt>Adăugat la</dt>
                  <dd>{new Date(piesa.created_at).toLocaleString("ro-RO")}</dd>
                </>
              )}

              <dt>Compatibilitate vehicul</dt>
              <dd>
                {formatVehicul(piesa.marca, piesa.model)
                  ? `${formatVehicul(piesa.marca, piesa.model)} — verificată conform seriei de șasiu (VIN)`
                  : "Universal / verificare după serie de șasiu (VIN)"}
              </dd>
            </dl>

            {error && (
              <p className="error" data-testid="error" style={{ marginTop: "16px" }}>
                {error}
              </p>
            )}
          </section>

          {/* Coloana dreaptă: Card comercial & acțiuni */}
          <aside className="panel" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <div className="ep-vehicle-eyebrow" style={{ marginBottom: "8px" }}>
                <span className="ep-dash-bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                Preț &amp; Disponibilitate
              </div>

              <div className="ep-price-main" style={{ marginBottom: "2px" }}>
                <span className="ep-price-num" style={{ fontSize: "2rem" }}>
                  {pret}
                </span>
                <span className="ep-price-cur" style={{ fontSize: "1rem" }}>
                  RON
                </span>
              </div>
              <span className="ep-price-vat">TVA inclus · Livrare rapidă 24–48h</span>
            </div>

            <div className="ep-dim-line" aria-hidden="true" />

            <button
              type="button"
              className="btn btn-contrast"
              style={{ width: "100%", height: "46px", fontSize: "0.95rem" }}
              onClick={() => addToCart(piesa)}
              disabled={!piesa.inStoc}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {piesa.inStoc ? "Adaugă în coș" : "Indisponibil momentan"}
            </button>

            <div style={{ display: "flex", gap: "10px", paddingTop: "6px", borderTop: "1px solid var(--line)" }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => setEditare(true)}
                data-testid="detail-edit"
              >
                Editează piesa
              </button>
              <button
                type="button"
                className="btn-danger"
                style={{ border: "1px solid var(--line-2)", padding: "0 14px" }}
                onClick={handleDelete}
                data-testid="detail-delete"
              >
                Șterge
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
