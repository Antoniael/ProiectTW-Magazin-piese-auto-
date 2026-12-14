import { useEffect, useState } from "react";
import { createClient, fetchClienti } from "../../api.js";
import { useToast } from "../../context/ToastContext.jsx";
import styles from "./gestiune.module.css";

const GOL = { nume: "", telefon: "", email: "" };

export default function ClientiPage() {
  const { showToast } = useToast();
  const [clienti, setClienti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(GOL);
  const [eroareForm, setEroareForm] = useState("");
  const [cautare, setCautare] = useState("");

  useEffect(() => {
    let ignore = false;
    fetchClienti()
      .then((d) => {
        if (!ignore) setClienti(d);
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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nume.trim()) {
      setEroareForm("Numele este obligatoriu.");
      return;
    }
    try {
      const creat = await createClient({
        nume: form.nume.trim(),
        telefon: form.telefon.trim() || null,
        email: form.email.trim() || null,
      });
      setClienti((prev) => [creat, ...prev]);
      setForm(GOL);
      setEroareForm("");
      showToast(`Clientul „${creat.nume}” a fost adăugat`, "success");
    } catch (err) {
      setEroareForm(err.message);
    }
  }

  const q = cautare.trim().toLowerCase();
  const filtrati = clienti.filter((c) => !q || [c.nume, c.telefon, c.email].filter(Boolean).join(" ").toLowerCase().includes(q));
  const camp = (cheie) => ({ value: form[cheie], onChange: (e) => setForm((f) => ({ ...f, [cheie]: e.target.value })) });

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Clienți</h1>
          <p>{loading ? "Se încarcă..." : `${clienti.length} clienți în baza de date`}</p>
        </div>
      </div>

      <div className={styles.twoCol}>
        <section className="panel" aria-labelledby="titlu-client-nou">
          <h2 id="titlu-client-nou" className={styles.sectionTitle}>
            Client nou
          </h2>
          <form className={styles.formGrid} onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Nume complet</span>
              <input className="input" type="text" placeholder="Ex: Ionescu Maria" {...camp("nume")} />
            </label>
            <label className="field">
              <span>Telefon</span>
              <input className="input" type="tel" placeholder="Ex: 0722 000 111" {...camp("telefon")} />
            </label>
            <label className="field">
              <span>Email</span>
              <input className="input" type="email" placeholder="Ex: maria@exemplu.ro" {...camp("email")} />
            </label>
            {eroareForm && (
              <p className="error" role="alert">
                {eroareForm}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              Adaugă client
            </button>
          </form>
        </section>

        <section className="panel" aria-labelledby="titlu-lista-clienti">
          <h2 id="titlu-lista-clienti" className={styles.sectionTitle}>
            Lista clienților
          </h2>
          <div className={styles.toolbar}>
            <label className="sr-only" htmlFor="cauta-clienti">
              Caută clienți
            </label>
            <input id="cauta-clienti" className="input" type="search" placeholder="Nume, telefon sau email..." value={cautare} onChange={(e) => setCautare(e.target.value)} />
          </div>
          {loading && <p className="info">Se încarcă clienții...</p>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && filtrati.length === 0 && <p className="empty">Niciun client găsit.</p>}
          {filtrati.length > 0 && (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Nume</th>
                    <th>Telefon</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrati.map((c) => (
                    <tr key={c.id}>
                      <td className={styles.muted}>#{c.id}</td>
                      <td>
                        <strong>{c.nume}</strong>
                      </td>
                      <td>{c.telefon ?? "—"}</td>
                      <td>{c.email ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
