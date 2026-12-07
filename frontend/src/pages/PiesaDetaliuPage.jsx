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
import { ETICHETE_TIP, getPretPiesa } from "../constants.js";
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

  // „Modifică” din CRUD
  async function handleSave(modificari) {
    const actualizat = await updatePiesa(piesa.id, modificari);
    setPiesa(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${piesa.titlu}”?`)) return;
    try {
      await deletePiesa(piesa.id);
      navigate("/"); // înapoi la listă după ștergere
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
          <p>
            Nu s-au putut încărca detaliile piesei: {error}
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
        <Link to="/" className="btn btn-secondary" style={{ marginBottom: "20px" }}>
          &larr; Înapoi la catalog
        </Link>

        {editare ? (
          <>
            <h2>Editează piesa</h2>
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
          </>
        ) : (
          <>
            <div className="detail-header">
              <div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`badge badge-${piesa.tip}`}>
                    {ETICHETE_TIP[piesa.tip] || piesa.tip}
                  </span>
                  {piesa.categorie_nume && (
                    <span className="part-category">{piesa.categorie_nume}</span>
                  )}
                </div>
                <h2
                  className="detail-title"
                  data-testid="detail-title"
                  style={{
                    marginTop: "8px",
                    textDecoration: !piesa.inStoc ? "line-through" : "none",
                    opacity: !piesa.inStoc ? 0.7 : 1,
                  }}
                >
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
                    ? `● În stoc (${piesa.stocCantitate ?? 1} buc. · livrare 24-48h)`
                    : "○ Indisponibil"}
                </span>
              </dd>

              {piesa.created_at && (
                <>
                  <dt>Adăugat la</dt>
                  <dd>{new Date(piesa.created_at).toLocaleString("ro-RO")}</dd>
                </>
              )}

              <dt>Compatibilitate vehicul</dt>
              <dd>Compatibilitate 100% verificată conform seriei de șasiu (VIN)</dd>
            </dl>

            {error && (
              <p className="error" data-testid="error">
                {error}
              </p>
            )}

            <div
              style={{
                marginTop: "28px",
                paddingTop: "20px",
                borderTop: "1px solid var(--border)",
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                className="btn-add-cart"
                onClick={() => addToCart(piesa)}
                disabled={!piesa.inStoc}
              >
                Adaugă în coș ({pret} RON)
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => setEditare(true)}
                data-testid="detail-edit"
              >
                Editează
              </button>

              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                data-testid="detail-delete"
              >
                Șterge
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
