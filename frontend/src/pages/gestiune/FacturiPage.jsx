import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchFactura, fetchFacturi, fetchRezumatFacturi } from "../../api.js";
import { useCart } from "../../context/cartContext.js";
import { formatData, formatPret } from "../../lib/piesa.js";
import styles from "./gestiune.module.css";

export default function FacturiPage() {
  const { orderVersion } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const idSelectat = Number(searchParams.get("id")) || null;

  const [facturi, setFacturi] = useState([]);
  const [rezumat, setRezumat] = useState(null);
  const [cautare, setCautare] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detaliu, setDetaliu] = useState({ id: null, factura: null, error: null });

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchFacturi(), fetchRezumatFacturi()])
      .then(([data, rez]) => {
        if (ignore) return;
        setFacturi(data);
        setRezumat(rez);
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

  // Factura aleasă vine din adresă (?id=), ca să poată fi deschisă și din Panou
  useEffect(() => {
    if (!idSelectat) return undefined;
    let ignore = false;
    fetchFactura(idSelectat)
      .then((f) => {
        if (!ignore) setDetaliu({ id: idSelectat, factura: f, error: null });
      })
      .catch((err) => {
        if (!ignore) setDetaliu({ id: idSelectat, factura: null, error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [idSelectat]);

  const seIncarcaDetaliu = idSelectat !== null && detaliu.id !== idSelectat;
  const selectata = !seIncarcaDetaliu && idSelectat ? detaliu.factura : null;

  const q = cautare.trim().toLowerCase();
  const filtrate = [...facturi]
    .sort((a, b) => b.id - a.id)
    .filter((f) => !q || (f.client_nume ?? "").toLowerCase().includes(q) || String(f.id).includes(q));

  const medie = rezumat?.numar ? rezumat.total / rezumat.numar : 0;

  return (
    <>
      <div className={`${styles.head} no-print`}>
        <div>
          <h1>Facturi</h1>
          <p>Toate comenzile magazinului.</p>
        </div>
      </div>

      {!loading && rezumat && (
        <div className={`${styles.stats} no-print`}>
          <div className={styles.stat}>
            <span>Facturi</span>
            <strong>{rezumat.numar}</strong>
          </div>
          <div className={`${styles.stat} ${styles.brandStat}`}>
            <span>Total încasări</span>
            <strong>{formatPret(rezumat.total)}</strong>
          </div>
          <div className={styles.stat}>
            <span>Medie / factură</span>
            <strong>{formatPret(Math.round(medie))}</strong>
          </div>
        </div>
      )}

      <div className={styles.twoCol}>
        <section className="panel no-print" aria-labelledby="titlu-lista-facturi">
          <h2 id="titlu-lista-facturi" className={styles.sectionTitle}>
            Ultimele {facturi.length} facturi
          </h2>
          <div className={styles.toolbar}>
            <label className="sr-only" htmlFor="cauta-facturi">
              Caută facturi
            </label>
            <input
              id="cauta-facturi"
              className="input"
              type="search"
              placeholder="Client sau nr. factură..."
              value={cautare}
              onChange={(e) => setCautare(e.target.value)}
            />
          </div>

          {loading && <p className="info">Se încarcă facturile...</p>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && filtrate.length === 0 && <p className="empty">Nicio factură nu se potrivește căutării.</p>}

          {!loading && filtrate.length > 0 && (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Client</th>
                    <th className={styles.num}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrate.map((f) => (
                    <tr
                      key={f.id}
                      className={`${styles.rowLink} ${f.id === idSelectat ? styles.rowOn : ""}`}
                      onClick={() => setSearchParams({ id: String(f.id) })}
                    >
                      <td>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchParams({ id: String(f.id) });
                          }}
                          aria-current={f.id === idSelectat ? "true" : undefined}
                        >
                          #{f.id}
                        </button>
                      </td>
                      <td>
                        {f.client_nume ?? `Client #${f.id_client}`}
                        <br />
                        <small className={styles.muted}>
                          {formatData(f.data)} · {f.nr_produse} {f.nr_produse === 1 ? "poziție" : "poziții"}
                        </small>
                      </td>
                      <td className={styles.num}>{formatPret(Number(f.total ?? 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="titlu-detaliu-factura">
          <div className="panel-header">
            <h2 id="titlu-detaliu-factura">{selectata ? `Factura #${selectata.id}` : "Detalii factură"}</h2>
            {selectata && (
              <button type="button" className="btn btn-primary no-print" onClick={() => window.print()}>
                Tipărește factura
              </button>
            )}
          </div>

          {!idSelectat && <p className="info">Alege o factură din listă ca să vezi produsele comandate și datele clientului.</p>}
          {seIncarcaDetaliu && <p className="info">Se încarcă factura...</p>}
          {!seIncarcaDetaliu && detaliu.error && idSelectat && (
            <p className="error" role="alert">
              {detaliu.error}
            </p>
          )}

          {selectata && (
            <>
              <dl className={styles.invoiceMeta}>
                <div>
                  <dt>Client</dt>
                  <dd>
                    <strong>{selectata.client_nume ?? `Client #${selectata.id_client}`}</strong>
                    {selectata.client_telefon && <span>{selectata.client_telefon}</span>}
                    {selectata.client_email && <span>{selectata.client_email}</span>}
                  </dd>
                </div>
                <div>
                  <dt>Data emiterii</dt>
                  <dd>{formatData(selectata.data)}</dd>
                </div>
                <div>
                  <dt>Emitent</dt>
                  <dd>VYC PROD — piese auto</dd>
                </div>
              </dl>

              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Produs</th>
                      <th className={styles.num}>Cant.</th>
                      <th className={styles.num}>Preț unitar</th>
                      <th className={styles.num}>Valoare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectata.linii ?? []).map((l) => (
                      <tr key={l.id_comanda}>
                        <td>
                          {l.produs_nume ?? `Produs #${l.id_produs}`}
                          <br />
                          <span className="code">AP-00{l.id_produs}</span>
                        </td>
                        <td className={styles.num}>{l.cantitate}</td>
                        <td className={styles.num}>{formatPret(Number(l.pret_unitar))}</td>
                        <td className={styles.num}>{formatPret(l.cantitate * Number(l.pret_unitar))}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className={styles.num}>
                        Total factură
                      </td>
                      <td className={`${styles.num} ${styles.invoiceTotal}`}>{formatPret(Number(selectata.total ?? 0))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              {(selectata.linii ?? []).length === 0 && <p className="empty">Această factură nu are produse asociate.</p>}
            </>
          )}
        </section>
      </div>
    </>
  );
}
