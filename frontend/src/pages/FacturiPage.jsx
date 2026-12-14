import { useState, useEffect } from "react";
import { fetchFacturi, fetchFactura } from "../api.js";
import { useCart } from "../context/cartContext.js";

export default function FacturiPage() {
  const { openCart, orderVersion } = useCart();
  const [facturi, setFacturi] = useState([]);
  const [cautare, setCautare] = useState("");
  const [selectata, setSelectata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetaliu, setLoadingDetaliu] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchFacturi()
      .then((data) => {
        if (!ignore) setFacturi(data);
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
  }, [orderVersion]);

  async function handleSelectFactura(id) {
    setLoadingDetaliu(true);
    try {
      const detaliu = await fetchFactura(id);
      setSelectata(detaliu);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDetaliu(false);
    }
  }

  const facturiFiltrate = facturi.filter((f) => {
    const q = cautare.trim().toLowerCase();
    if (!q) return true;
    const nume = (f.client_nume ?? "").toLowerCase();
    return nume.includes(q) || String(f.id).includes(q);
  });

  const totalIncasari = facturi.reduce((sum, f) => sum + Number(f.total ?? 0), 0);
  const medieFactura = facturi.length ? Math.round(totalIncasari / facturi.length) : 0;

  return (
    <div className="container">
      {/* Coloana stângă: Lista facturilor */}
      <section className="panel no-print">
        <div className="panel-header">
          <div>
            <div className="ep-eyebrow" style={{ marginBottom: "4px" }}>Gestiune comenzi</div>
            <h2>Facturi emise</h2>
            <span className="panel-subtitle">
              Ultimele {facturi.length} facturi din baza de date
            </span>
          </div>
          <button type="button" className="btn btn-contrast btn-sm" onClick={openCart}>
            Coș / Factură nouă
          </button>
        </div>

        {/* Mini-Dashboard KPI Facturi */}
        {!loading && facturi.length > 0 && (
          <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="kpi-card">
              <span className="kpi-label">Facturi</span>
              <strong className="kpi-value">{facturi.length}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Total încasări</span>
              <strong className="kpi-value kpi-success">{totalIncasari} RON</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Medie / factură</span>
              <strong className="kpi-value">{medieFactura} RON</strong>
            </div>
          </div>
        )}

        {/* Căutare facturi */}
        <div className="search-input-group" style={{ marginBottom: "16px" }}>
          <input
            type="text"
            placeholder="Caută după client sau nr. factură..."
            value={cautare}
            onChange={(e) => setCautare(e.target.value)}
            aria-label="Căutare facturi"
            style={{ paddingLeft: "14px" }}
          />
          {cautare && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setCautare("")}
              title="Șterge căutarea"
            >
              &times;
            </button>
          )}
        </div>

        {loading && <p className="info">Se încarcă facturile...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && facturiFiltrate.length === 0 && (
          <p className="empty">Nu există nicio factură potrivită căutării.</p>
        )}

        {!loading && facturiFiltrate.length > 0 && (
          <ul className="item-list">
            {facturiFiltrate.map((f) => (
              <li
                key={f.id}
                className="item-card"
                style={{
                  cursor: "pointer",
                  borderColor:
                    selectata?.id === f.id ? "var(--accent-dark)" : undefined,
                  backgroundColor:
                    selectata?.id === f.id ? "var(--accent-soft)" : undefined,
                }}
                onClick={() => handleSelectFactura(f.id)}
              >
                <div className="card-main">
                  <div className="card-header-row">
                    <span className="badge badge-motor">FACTURA #{f.id}</span>
                    <span className="part-code">
                      {f.data ? new Date(f.data).toLocaleDateString("ro-RO") : "-"}
                    </span>
                    <span className="part-price">{f.total ?? 0} RON</span>
                  </div>
                  <h3 className="part-title" style={{ margin: "4px 0" }}>
                    {f.client_nume ?? `Client #${f.id_client}`}
                  </h3>
                  <span className="stock-tag out-of-stock">
                    {f.nr_produse} {f.nr_produse === 1 ? "poziție" : "poziții"} comandate
                    {f.client_telefon ? ` · Tel: ${f.client_telefon}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectFactura(f.id);
                  }}
                >
                  Detalii &rarr;
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Coloana dreaptă: Detaliu factură și linii comandă */}
      <section className="panel printable-invoice">
        <div className="panel-header" style={{ marginBottom: "18px", paddingBottom: "12px" }}>
          <h2 style={{ margin: 0 }}>Detalii factură &amp; produse</h2>
          {selectata && (
            <button
              type="button"
              className="btn btn-secondary no-print"
              onClick={() => window.print()}
            >
              Printează / PDF
            </button>
          )}
        </div>

        {loadingDetaliu && <p className="info">Se încarcă liniile facturii...</p>}

        {!loadingDetaliu && !selectata && (
          <p className="info">
            Selectează o factură din stânga pentru a vedea produsele comandate (din tabela{" "}
            <code>comenzi</code>) și datele clientului.
          </p>
        )}

        {!loadingDetaliu && selectata && (
          <div>
            <dl className="detail-fields">
              <dt>Număr factură</dt>
              <dd>
                <code>FACTURA #{selectata.id}</code>
              </dd>

              <dt>Client</dt>
              <dd>
                <strong>{selectata.client_nume ?? `Client #${selectata.id_client}`}</strong>
              </dd>

              {selectata.client_telefon && (
                <>
                  <dt>Telefon</dt>
                  <dd>{selectata.client_telefon}</dd>
                </>
              )}

              {selectata.client_email && (
                <>
                  <dt>Email</dt>
                  <dd>{selectata.client_email}</dd>
                </>
              )}

              <dt>Data emiterii</dt>
              <dd>
                {selectata.data
                  ? new Date(selectata.data).toLocaleDateString("ro-RO")
                  : "-"}
              </dd>

              <dt>Total factură</dt>
              <dd>
                <strong style={{ fontSize: "1.2rem", color: "var(--accent-dark)" }}>
                  {selectata.total} RON
                </strong>
              </dd>
            </dl>

            <h3 style={{ marginTop: "24px", marginBottom: "12px" }}>
              Produse pe factură ({selectata.linii?.length ?? 0})
            </h3>
            {selectata.linii?.length > 0 ? (
              <ul className="item-list">
                {selectata.linii.map((l) => (
                  <li key={l.id_comanda} className="item-card">
                    <div className="card-main">
                      <div className="card-header-row">
                        <span className="part-code">PRODUS #{l.id_produs}</span>
                        <span className="part-price">
                          {l.cantitate} buc. &times; {l.pret_unitar} RON
                        </span>
                      </div>
                      <h4 className="part-title" style={{ margin: "4px 0 0" }}>
                        {l.produs_nume ?? `Produs #${l.id_produs}`}
                      </h4>
                    </div>
                    <strong style={{ color: "var(--accent-dark)", whiteSpace: "nowrap" }}>
                      {(l.cantitate * l.pret_unitar).toFixed(2)} RON
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty">Această factură nu are linii asociate.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
