import { useEffect, useState } from "react";
import { createFurnizor, fetchFurnizori } from "../../api.js";
import { useToast } from "../../context/ToastContext.jsx";
import styles from "./gestiune.module.css";

const GOL = { nume: "", telefon: "", email: "", adresa: "" };

export default function FurnizoriPage() {
  const { showToast } = useToast();
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(GOL);
  const [eroareForm, setEroareForm] = useState("");
  const [cautare, setCautare] = useState("");

  useEffect(() => {
    let ignore = false;
    fetchFurnizori()
      .then((d) => {
        if (!ignore) setFurnizori(d);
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
      setEroareForm("Denumirea este obligatorie.");
      return;
    }
    try {
      const creat = await createFurnizor({
        nume: form.nume.trim(),
        telefon: form.telefon.trim() || null,
        email: form.email.trim() || null,
        adresa: form.adresa.trim() || null,
      });
      setFurnizori((prev) => [creat, ...prev]);
      setForm(GOL);
      setEroareForm("");
      showToast(`Furnizorul „${creat.nume}” a fost adăugat`, "success");
    } catch (err) {
      setEroareForm(err.message);
    }
  }

  const q = cautare.trim().toLowerCase();
  const filtrati = furnizori.filter((c) => !q || [c.nume, c.telefon, c.email, c.adresa].filter(Boolean).join(" ").toLowerCase().includes(q));
  const camp = (cheie) => ({ value: form[cheie], onChange: (e) => setForm((f) => ({ ...f, [cheie]: e.target.value })) });

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Furnizori</h1>
          <p>{loading ? "Se încarcă..." : `${furnizori.length} furnizori în baza de date`}</p>
        </div>
      </div>

      <div className={styles.twoCol}>
        <section className="panel" aria-labelledby="titlu-furnizor-nou">
          <h2 id="titlu-furnizor-nou" className={styles.sectionTitle}>
            Furnizor nou
          </h2>
          <form className={styles.formGrid} onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Denumire</span>
              <input className="input" type="text" placeholder="Ex: AutoParts SRL" {...camp("nume")} />
            </label>
            <label className="field">
              <span>Telefon</span>
              <input className="input" type="tel" placeholder="Ex: 0722 000 111" {...camp("telefon")} />
            </label>
            <label className="field">
              <span>Email</span>
              <input className="input" type="email" placeholder="Ex: contact@autoparts.ro" {...camp("email")} />
            </label>
            <label className="field">
              <span>Adresă</span>
              <input className="input" type="text" placeholder="Ex: Str. Industriei nr. 5, București" {...camp("adresa")} />
            </label>
            {eroareForm && (
              <p className="error" role="alert">
                {eroareForm}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              Adaugă furnizor
            </button>
          </form>
        </section>

        <section className="panel" aria-labelledby="titlu-lista-furnizori">
          <h2 id="titlu-lista-furnizori" className={styles.sectionTitle}>
            Lista furnizorilor
          </h2>
          <div className={styles.toolbar}>
            <label className="sr-only" htmlFor="cauta-furnizori">
              Caută furnizori
            </label>
            <input id="cauta-furnizori" className="input" type="search" placeholder="Nume, telefon sau email..." value={cautare} onChange={(e) => setCautare(e.target.value)} />
          </div>
          {loading && <p className="info">Se încarcă furnizorii...</p>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && filtrati.length === 0 && <p className="empty">Niciun furnizor găsit.</p>}
          {filtrati.length > 0 && (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Nume</th>
                    <th>Telefon</th>
                    <th>Email</th>
                    <th>Adresă</th>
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
                      <td>{c.adresa ?? "—"}</td>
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
