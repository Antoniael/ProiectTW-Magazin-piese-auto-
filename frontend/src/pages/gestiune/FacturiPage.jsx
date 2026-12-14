import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { deleteFactura, fetchFactura, fetchFacturi, fetchRezumatFacturi, updateFactura } from "../../api.js";
import Modal from "../../components/ui/Modal.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { useCart } from "../../context/cartContext.js";
import { useToast } from "../../context/ToastContext.jsx";
import { formatData, formatPret } from "../../lib/piesa.js";
import { usePaginare } from "../../lib/paginare.js";
import FacturaEditor from "./FacturaEditor.jsx";
import styles from "./gestiune.module.css";

export default function FacturiPage() {
  const { orderVersion } = useCart();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const idSelectat = Number(searchParams.get("id")) || null;

  const [facturi, setFacturi] = useState([]);
  const [rezumat, setRezumat] = useState(null);
  const [versiune, setVersiune] = useState(0);
  const [cautare, setCautare] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detaliu, setDetaliu] = useState({ id: null, factura: null, error: null });
  const [editare, setEditare] = useState(false);
  const [confirmStergere, setConfirmStergere] = useState(false);
  const [seSterge, setSeSterge] = useState(false);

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
  }, [orderVersion, versiune]);

  // Factura deschisă vine din adresă (?id=), ca să poată fi deschisă și din Panou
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
  const { pagina, totalPagini, vizibile, schimba } = usePaginare(filtrate, q);

  const medie = rezumat?.numar ? rezumat.total / rezumat.numar : 0;
  const bucati = (selectata?.linii ?? []).reduce((s, l) => s + l.cantitate, 0);

  function deschide(id) {
    setEditare(false);
    setSearchParams({ id: String(id) });
  }

  function inchide() {
    setEditare(false);
    setSearchParams({});
  }

  async function salveaza(payload) {
    const actualizata = await updateFactura(selectata.id, payload);
    setDetaliu({ id: actualizata.id, factura: actualizata, error: null });
    setEditare(false);
    setVersiune((v) => v + 1);
    showToast(`Factura #${actualizata.id} a fost actualizată`, "success");
  }

  async function sterge() {
    setSeSterge(true);
    try {
      await deleteFactura(selectata.id);
      showToast(`Factura #${selectata.id} a fost anulată, piesele au revenit în stoc`, "info");
      setConfirmStergere(false);
      inchide();
      setVersiune((v) => v + 1);
    } catch (err) {
      showToast(err.message, "error");
      setConfirmStergere(false);
    } finally {
      setSeSterge(false);
    }
  }

  return (
    <>
      <div className="no-print">
        <div className={styles.head}>
          <div>
            <h1>Facturi</h1>
            <p>Toate comenzile magazinului. Apasă pe o factură ca s-o vezi, s-o tipărești sau s-o modifici.</p>
          </div>
        </div>

        {rezumat && (
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span>Facturi emise</span>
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

        <section className="panel" aria-labelledby="titlu-lista-facturi">
          <div className="panel-header">
            <h2 id="titlu-lista-facturi">Ultimele {facturi.length} facturi</h2>
          </div>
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
            {!loading && <span className={styles.muted}>{filtrate.length} rezultate</span>}
          </div>

          {loading && <p className="info">Se încarcă facturile...</p>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && filtrate.length === 0 && <p className="empty">Nicio factură nu se potrivește căutării.</p>}

          {vizibile.length > 0 && (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Client</th>
                    <th>Telefon</th>
                    <th>Data</th>
                    <th className={styles.num}>Poziții</th>
                    <th className={styles.num}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {vizibile.map((f) => (
                    <tr key={f.id} className={`${styles.rowLink} ${f.id === idSelectat ? styles.rowOn : ""}`} onClick={() => deschide(f.id)}>
                      <td>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={(e) => {
                            e.stopPropagation();
                            deschide(f.id);
                          }}
                        >
                          #{f.id}
                        </button>
                      </td>
                      <td>
                        <strong>{f.client_nume ?? `Client #${f.id_client}`}</strong>
                      </td>
                      <td className={styles.muted}>{f.client_telefon ?? "—"}</td>
                      <td className={styles.muted}>{formatData(f.data)}</td>
                      <td className={styles.num}>{f.nr_produse}</td>
                      <td className={styles.num}>{formatPret(Number(f.total ?? 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination pagina={pagina} totalPagini={totalPagini} onChange={schimba} />
        </section>
      </div>

      <Modal open={Boolean(idSelectat)} onClose={inchide} title={editare ? `Editează factura #${idSelectat}` : `Factura #${idSelectat ?? ""}`} size="xl">
        {seIncarcaDetaliu && <p className="info">Se încarcă factura...</p>}
        {!seIncarcaDetaliu && detaliu.error && (
          <p className="error" role="alert">
            {detaliu.error}
          </p>
        )}

        {selectata && editare && <FacturaEditor key={selectata.id} factura={selectata} onSave={salveaza} onCancel={() => setEditare(false)} />}

        {selectata && !editare && (
          <>
            <div className={`${styles.invoiceActions} no-print`}>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                Tipărește factura
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditare(true)}>
                Editează
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setConfirmStergere(true)}>
                Șterge factura
              </button>
            </div>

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
      </Modal>

      <ConfirmDialog
        open={confirmStergere}
        title="Ștergi factura?"
        message={
          selectata
            ? `Factura #${selectata.id} (${selectata.client_nume ?? "client"}) va fi anulată, iar cele ${bucati} buc. revin în stoc. Acțiunea nu poate fi anulată.`
            : ""
        }
        confirmLabel="Șterge factura"
        onConfirm={sterge}
        onCancel={() => setConfirmStergere(false)}
        busy={seSterge}
      />
    </>
  );
}
