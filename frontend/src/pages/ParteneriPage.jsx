import { useState, useEffect } from "react";
import {
  createClient,
  createFurnizor,
  fetchClienti,
  fetchFurnizori,
  fetchLog,
} from "../api.js";

export default function ParteneriPage() {
  const [tab, setTab] = useState("clienti");
  const [clienti, setClienti] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loguri, setLoguri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Formular client nou
  const [cNume, setCNume] = useState("");
  const [cTel, setCTel] = useState("");
  const [cEmail, setCEmail] = useState("");

  // Formular furnizor nou
  const [fNume, setFNume] = useState("");
  const [fTel, setFTel] = useState("");
  const [fEmail, setFEmail] = useState("");
  const [fAdresa, setFAdresa] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchClienti(), fetchFurnizori(), fetchLog()])
      .then(([dClienti, dFurnizori, dLog]) => {
        if (!ignore) {
          setClienti(dClienti);
          setFurnizori(dFurnizori);
          setLoguri(dLog);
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
  }, []);

  async function handleAddClient(e) {
    e.preventDefault();
    if (!cNume.trim()) return;
    try {
      const creat = await createClient({
        nume: cNume.trim(),
        telefon: cTel.trim() || null,
        email: cEmail.trim() || null,
      });
      setClienti((prev) => [creat, ...prev]);
      setCNume("");
      setCTel("");
      setCEmail("");
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddFurnizor(e) {
    e.preventDefault();
    if (!fNume.trim()) return;
    try {
      const creat = await createFurnizor({
        nume: fNume.trim(),
        telefon: fTel.trim() || null,
        email: fEmail.trim() || null,
        adresa: fAdresa.trim() || null,
      });
      setFurnizori((prev) => [creat, ...prev]);
      setFNume("");
      setFTel("");
      setFEmail("");
      setFAdresa("");
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: "1400px", margin: "28px auto 48px", padding: "0 24px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div className="ep-eyebrow">Parteneri &amp; Audit</div>
        <h1 style={{ fontSize: "1.6rem", margin: 0 }}>Clienți, Furnizori &amp; Jurnal activitate</h1>
      </div>
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button
          type="button"
          className={tab === "clienti" ? "btn" : "btn btn-secondary"}
          onClick={() => setTab("clienti")}
        >
          Clienți ({clienti.length})
        </button>
        <button
          type="button"
          className={tab === "furnizori" ? "btn" : "btn btn-secondary"}
          onClick={() => setTab("furnizori")}
        >
          Furnizori ({furnizori.length})
        </button>
        <button
          type="button"
          className={tab === "log" ? "btn" : "btn btn-secondary"}
          onClick={() => setTab("log")}
        >
          Jurnal activitate ({loguri.length})
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="info">Se încarcă datele din MariaDB...</p>}

      {!loading && tab === "clienti" && (
        <div className="container" style={{ margin: 0, padding: 0 }}>
          <section className="panel">
            <h2>Adaugă client</h2>
            <form className="item-form" onSubmit={handleAddClient}>
              <label>
                Nume complet
                <input
                  type="text"
                  value={cNume}
                  onChange={(e) => setCNume(e.target.value)}
                  placeholder="Ex: Ionescu Maria"
                  required
                />
              </label>
              <label>
                Telefon
                <input
                  type="tel"
                  value={cTel}
                  onChange={(e) => setCTel(e.target.value)}
                  placeholder="Ex: 0722 000 111"
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="Ex: maria@example.ro"
                />
              </label>
              <button type="submit" className="submit-btn">
                Adaugă client
              </button>
            </form>
          </section>

          <section className="panel">
            <h2>Lista clienți ({clienti.length})</h2>
            <ul className="item-list">
              {clienti.map((c) => (
                <li key={c.id} className="item-card">
                  <div className="card-main">
                    <div className="card-header-row">
                      <span className="part-code">CLIENT #{c.id}</span>
                    </div>
                    <h3 className="part-title" style={{ margin: "2px 0" }}>
                      {c.nume}
                    </h3>
                    <span className="stock-tag out-of-stock">
                      {c.telefon ? `Tel: ${c.telefon}` : "Fără telefon"}
                      {c.email ? ` · Email: ${c.email}` : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {!loading && tab === "furnizori" && (
        <div className="container" style={{ margin: 0, padding: 0 }}>
          <section className="panel">
            <h2>Adaugă furnizor</h2>
            <form className="item-form" onSubmit={handleAddFurnizor}>
              <label>
                Denumire furnizor
                <input
                  type="text"
                  value={fNume}
                  onChange={(e) => setFNume(e.target.value)}
                  placeholder="Ex: AutoParts SRL"
                  required
                />
              </label>
              <label>
                Telefon
                <input
                  type="tel"
                  value={fTel}
                  onChange={(e) => setFTel(e.target.value)}
                  placeholder="Ex: 0740 123 456"
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={fEmail}
                  onChange={(e) => setFEmail(e.target.value)}
                  placeholder="Ex: contact@autoparts.ro"
                />
              </label>
              <label>
                Adresă
                <input
                  type="text"
                  value={fAdresa}
                  onChange={(e) => setFAdresa(e.target.value)}
                  placeholder="Ex: Str. Industriei nr. 5, București"
                />
              </label>
              <button type="submit" className="submit-btn">
                Adaugă furnizor
              </button>
            </form>
          </section>

          <section className="panel">
            <h2>Lista furnizori ({furnizori.length})</h2>
            <ul className="item-list">
              {furnizori.map((f) => (
                <li key={f.id} className="item-card">
                  <div className="card-main">
                    <div className="card-header-row">
                      <span className="part-code">FURNIZOR #{f.id}</span>
                    </div>
                    <h3 className="part-title" style={{ margin: "2px 0" }}>
                      {f.nume}
                    </h3>
                    <span className="stock-tag out-of-stock">
                      {f.telefon ? `Tel: ${f.telefon}` : ""}
                      {f.email ? ` · Email: ${f.email}` : ""}
                    </span>
                    {f.adresa && (
                      <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "4px" }}>
                        Adresă: {f.adresa}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {!loading && tab === "log" && (
        <section className="panel">
          <h2>Jurnal activitate (<code>user_log</code>)</h2>
          <ul className="item-list" style={{ marginTop: "16px" }}>
            {loguri.map((l) => (
              <li key={l.id} className="item-card">
                <div className="card-main">
                  <div className="card-header-row">
                    <span className="part-code">LOG #{l.id}</span>
                    <span className="part-category">
                      {l.client_nume ?? `Client #${l.id_client}`}
                    </span>
                    <span className="part-code">
                      {l.created_at ? new Date(l.created_at).toLocaleString("ro-RO") : ""}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>{l.action}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
