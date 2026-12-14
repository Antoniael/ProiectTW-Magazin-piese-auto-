import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFacturi, fetchPiese, fetchRezumatFacturi } from "../../api.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { PRAG_STOC_REDUS } from "../../constants.js";
import { formatData, formatPret } from "../../lib/piesa.js";
import styles from "./gestiune.module.css";

export default function PanouPage() {
  const { user } = useAuth();
  const [date, setDate] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchPiese(), fetchFacturi(), fetchRezumatFacturi()])
      .then(([piese, facturi, rezumat]) => {
        if (!ignore) setDate({ piese, facturi, rezumat });
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (error) {
    return (
      <p className="error" role="alert">
        Nu am putut încărca panoul: {error}
      </p>
    );
  }
  if (!date) return <p className="info">Se încarcă panoul...</p>;

  const { piese, facturi, rezumat } = date;
  const inStoc = piese.filter((p) => p.inStoc).length;
  const redus = piese.filter((p) => p.inStoc && (p.stocCantitate ?? 0) > 0 && p.stocCantitate < PRAG_STOC_REDUS).length;
  const epuizate = piese.length - inStoc;
  const ultimele = [...facturi].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Bună, {user?.nume}!</h1>
          <p>Situația pieselor tale și a vânzărilor magazinului.</p>
        </div>
        <Link to="/gestiune/piese" className="btn btn-primary">
          Piesele mele
        </Link>
      </div>

      <h2 className={styles.sectionTitle}>Piesele tale</h2>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span>Total piese</span>
          <strong>{piese.length}</strong>
        </div>
        <div className={`${styles.stat} ${styles.ok}`}>
          <span>În stoc</span>
          <strong>{inStoc}</strong>
        </div>
        <div className={`${styles.stat} ${styles.warn}`}>
          <span>Stoc redus (sub {PRAG_STOC_REDUS})</span>
          <strong>{redus}</strong>
        </div>
        <div className={`${styles.stat} ${styles.out}`}>
          <span>Epuizate</span>
          <strong>{epuizate}</strong>
        </div>
      </div>

      <h2 className={styles.sectionTitle}>Magazinul</h2>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span>Facturi emise</span>
          <strong>{rezumat.numar}</strong>
        </div>
        <div className={`${styles.stat} ${styles.brandStat}`}>
          <span>Total vânzări</span>
          <strong>{formatPret(rezumat.total)}</strong>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Ultimele facturi</h2>
          <Link to="/gestiune/facturi">Toate facturile →</Link>
        </div>
        {ultimele.length === 0 ? (
          <p className="empty">Nu există încă facturi.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Nr.</th>
                  <th>Client</th>
                  <th>Data</th>
                  <th className={styles.num}>Total</th>
                </tr>
              </thead>
              <tbody>
                {ultimele.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <Link to={`/gestiune/facturi?id=${f.id}`}>#{f.id}</Link>
                    </td>
                    <td>{f.client_nume ?? `Client #${f.id_client}`}</td>
                    <td className={styles.muted}>{formatData(f.data)}</td>
                    <td className={styles.num}>{formatPret(Number(f.total ?? 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
