import { useEffect, useMemo, useState } from "react";
import Modal from "../../components/ui/Modal.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { usePaginare } from "../../lib/paginare.js";
import styles from "./gestiune.module.css";

// Pagină comună pentru Clienți și Furnizori: listă pe toată lățimea, cu pagini,
// „+ … nou” într-o fereastră și ștergere cu confirmare (serverul refuză dacă e folosit).
//   campuri: [{ cheie, eticheta, tip, placeholder, obligatoriu }]
export default function ParteneriPagina({ titlu, singular, articol, campuri, fetchLista, creeaza, sterge }) {
  const { showToast } = useToast();
  const gol = useMemo(() => Object.fromEntries(campuri.map((c) => [c.cheie, ""])), [campuri]);

  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cautare, setCautare] = useState("");
  const [adauga, setAdauga] = useState(false);
  const [form, setForm] = useState(gol);
  const [eroareForm, setEroareForm] = useState("");
  const [deSters, setDeSters] = useState(null);
  const [seSterge, setSeSterge] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchLista()
      .then((d) => {
        if (!ignore) setLista(d);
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
  }, [fetchLista]);

  const q = cautare.trim().toLowerCase();
  const filtrate = lista.filter(
    (x) => !q || campuri.map((c) => x[c.cheie]).filter(Boolean).join(" ").toLowerCase().includes(q)
  );
  const { pagina, totalPagini, vizibile, schimba } = usePaginare(filtrate, q);

  function inchideAdauga() {
    setAdauga(false);
    setForm(gol);
    setEroareForm("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const lipsa = campuri.find((c) => c.obligatoriu && !form[c.cheie].trim());
    if (lipsa) {
      setEroareForm(`${lipsa.eticheta} este obligatoriu.`);
      return;
    }
    try {
      const date = Object.fromEntries(campuri.map((c) => [c.cheie, form[c.cheie].trim() || null]));
      const creat = await creeaza(date);
      setLista((prev) => [creat, ...prev]);
      showToast(`${singular} „${creat.nume}” a fost adăugat`, "success");
      inchideAdauga();
    } catch (err) {
      setEroareForm(err.message);
    }
  }

  async function confirmaStergere() {
    setSeSterge(true);
    try {
      await sterge(deSters.id);
      setLista((prev) => prev.filter((x) => x.id !== deSters.id));
      showToast(`„${deSters.nume}” a fost șters`, "info");
      setDeSters(null);
    } catch (err) {
      // Ex. „Clientul are 3 facturi și nu poate fi șters”
      showToast(err.message, "error");
      setDeSters(null);
    } finally {
      setSeSterge(false);
    }
  }

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>{titlu}</h1>
          <p>{loading ? "Se încarcă..." : `${lista.length} în total`}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdauga(true)}>
          + {singular} nou
        </button>
      </div>

      <section className="panel">
        <div className={styles.toolbar}>
          <label className="sr-only" htmlFor="cauta-parteneri">
            Caută
          </label>
          <input
            id="cauta-parteneri"
            className="input"
            type="search"
            placeholder={`Caută după ${campuri.map((c) => c.eticheta.toLowerCase()).join(", ")}...`}
            value={cautare}
            onChange={(e) => setCautare(e.target.value)}
          />
          {!loading && <span className={styles.muted}>{filtrate.length} rezultate</span>}
        </div>

        {loading && <p className="info">Se încarcă...</p>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && filtrate.length === 0 && <p className="empty">Niciun rezultat.</p>}

        {vizibile.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Nr.</th>
                  {campuri.map((c) => (
                    <th key={c.cheie}>{c.eticheta}</th>
                  ))}
                  <th className={styles.num}>
                    <span className="sr-only">Acțiuni</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {vizibile.map((x) => (
                  <tr key={x.id}>
                    <td className={styles.muted}>#{x.id}</td>
                    {campuri.map((c, i) => (
                      <td key={c.cheie}>{i === 0 ? <strong>{x[c.cheie]}</strong> : x[c.cheie] ?? "—"}</td>
                    ))}
                    <td className={styles.num}>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeSters(x)}
                        aria-label={`Șterge ${x.nume}`}
                      >
                        Șterge
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagina={pagina} totalPagini={totalPagini} onChange={schimba} />
      </section>

      <Modal open={adauga} onClose={inchideAdauga} title={`${singular} nou`} size="sm">
        <form className={styles.formGrid} onSubmit={handleSubmit} noValidate>
          {campuri.map((c) => (
            <label key={c.cheie} className="field">
              <span>{c.eticheta}</span>
              <input
                className="input"
                type={c.tip ?? "text"}
                placeholder={c.placeholder}
                value={form[c.cheie]}
                onChange={(e) => setForm((f) => ({ ...f, [c.cheie]: e.target.value }))}
              />
            </label>
          ))}
          {eroareForm && (
            <p className="error" role="alert">
              {eroareForm}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block">
            Adaugă {articol}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deSters)}
        title={`Ștergi ${articol}?`}
        message={deSters ? `Sigur ștergi „${deSters.nume}”? Acțiunea nu poate fi anulată.` : ""}
        onConfirm={confirmaStergere}
        onCancel={() => setDeSters(null)}
        busy={seSterge}
      />
    </>
  );
}
