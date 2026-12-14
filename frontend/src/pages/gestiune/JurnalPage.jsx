import { useEffect, useState } from "react";
import { fetchLog } from "../../api.js";
import Pagination from "../../components/ui/Pagination.jsx";
import { usePaginare } from "../../lib/paginare.js";
import styles from "./gestiune.module.css";

export default function JurnalPage() {
  const [loguri, setLoguri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cautare, setCautare] = useState("");

  useEffect(() => {
    let ignore = false;
    fetchLog()
      .then((d) => {
        if (!ignore) setLoguri(d);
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
  }, []);

  const q = cautare.trim().toLowerCase();
  const filtrate = loguri.filter((l) => !q || [l.action, l.client_nume].filter(Boolean).join(" ").toLowerCase().includes(q));
  const { pagina, totalPagini, vizibile, schimba } = usePaginare(filtrate, q);

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Jurnal de activitate</h1>
          <p>Fiecare comandă plasată lasă o urmă aici.</p>
        </div>
      </div>

      <section className="panel">
        <div className={styles.toolbar}>
          <label className="sr-only" htmlFor="cauta-jurnal">
            Caută în jurnal
          </label>
          <input id="cauta-jurnal" className="input" type="search" placeholder="Acțiune sau client..." value={cautare} onChange={(e) => setCautare(e.target.value)} />
        </div>
        {loading && <p className="info">Se încarcă jurnalul...</p>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && filtrate.length === 0 && <p className="empty">Nicio intrare în jurnal.</p>}
        {vizibile.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Data și ora</th>
                  <th>Client</th>
                  <th>Acțiune</th>
                </tr>
              </thead>
              <tbody>
                {vizibile.map((l) => (
                  <tr key={l.id}>
                    <td className={styles.muted}>{l.created_at ? new Date(l.created_at).toLocaleString("ro-RO") : "—"}</td>
                    <td>{l.client_nume ?? `Client #${l.id_client}`}</td>
                    <td>{l.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagina={pagina} totalPagini={totalPagini} onChange={schimba} />
      </section>
    </>
  );
}
