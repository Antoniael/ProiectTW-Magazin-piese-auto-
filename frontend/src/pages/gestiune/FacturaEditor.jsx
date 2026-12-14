import { useEffect, useState } from "react";
import { fetchCatalog } from "../../api.js";
import { formatPret } from "../../lib/piesa.js";
import styles from "./gestiune.module.css";

// Data din server (ISO, în UTC) → „AAAA-LL-ZZ” în ora locală, pentru <input type="date">
function dataPentruInput(valoare) {
  const d = valoare ? new Date(valoare) : new Date();
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

// Formularul de editare a unei facturi: client, dată, produse și cantități.
// Cantitatea maximă pe o linie = cât era deja pe factură + cât mai e în stoc.
export default function FacturaEditor({ factura, onSave, onCancel }) {
  const [client, setClient] = useState({
    nume: factura.client_nume ?? "",
    telefon: factura.client_telefon ?? "",
    email: factura.client_email ?? "",
  });
  const [data, setData] = useState(dataPentruInput(factura.data));
  const [linii, setLinii] = useState(() =>
    (factura.linii ?? []).map((l) => ({
      id_produs: l.id_produs,
      titlu: l.produs_nume ?? `Produs #${l.id_produs}`,
      pret: l.pret_unitar,
      cantitate: l.cantitate,
      maxim: l.cantitate + l.stoc_disponibil,
    }))
  );
  const [catalog, setCatalog] = useState([]);
  const [cautare, setCautare] = useState("");
  const [deAdaugat, setDeAdaugat] = useState("");
  const [eroare, setEroare] = useState("");
  const [seSalveaza, setSeSalveaza] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchCatalog()
      .then((d) => {
        if (!ignore) setCatalog(d);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const q = cautare.trim().toLowerCase();
  const peFactura = new Set(linii.map((l) => l.id_produs));
  const rezultate = catalog
    .filter((p) => p.stocCantitate > 0 && !peFactura.has(p.id))
    .filter((p) => !q || `${p.titlu} ap-00${p.id}`.toLowerCase().includes(q))
    .slice(0, 40);

  const total = linii.reduce((s, l) => s + l.pret * l.cantitate, 0);

  function seteazaCantitate(id, valoare) {
    setLinii((prev) =>
      prev.map((l) => (l.id_produs === id ? { ...l, cantitate: Math.max(1, Math.min(l.maxim, Math.floor(Number(valoare) || 1))) } : l))
    );
  }

  function adaugaProdus() {
    const p = catalog.find((x) => x.id === Number(deAdaugat));
    if (!p) return;
    setLinii((prev) => [...prev, { id_produs: p.id, titlu: p.titlu, pret: Number(p.pret) || 0, cantitate: 1, maxim: p.stocCantitate }]);
    setDeAdaugat("");
    setCautare("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!client.nume.trim()) {
      setEroare("Numele clientului este obligatoriu.");
      return;
    }
    if (linii.length === 0) {
      setEroare("Factura trebuie să aibă cel puțin un produs. Ca să o anulezi complet, folosește „Șterge factura”.");
      return;
    }
    setEroare("");
    setSeSalveaza(true);
    try {
      await onSave({
        client: { nume: client.nume.trim(), telefon: client.telefon.trim() || null, email: client.email.trim() || null },
        data,
        produse: linii.map((l) => ({ id_produs: l.id_produs, cantitate: l.cantitate })),
      });
    } catch (err) {
      setEroare(err.message);
      setSeSalveaza(false);
    }
  }

  const camp = (cheie) => ({ value: client[cheie], onChange: (e) => setClient((c) => ({ ...c, [cheie]: e.target.value })) });

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.editor}>
      <fieldset className={styles.editorGrid}>
        <legend className={styles.sectionTitle}>Client și dată</legend>
        <label className="field">
          <span>Nume client</span>
          <input className="input" type="text" {...camp("nume")} />
        </label>
        <label className="field">
          <span>Telefon</span>
          <input className="input" type="tel" {...camp("telefon")} />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" {...camp("email")} />
        </label>
        <label className="field">
          <span>Data facturii</span>
          <input className="input" type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
      </fieldset>

      <h3 className={styles.sectionTitle}>Produse</h3>
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Produs</th>
              <th className={styles.num}>Preț unitar</th>
              <th className={styles.num}>Cantitate</th>
              <th className={styles.num}>Valoare</th>
              <th className={styles.num}>
                <span className="sr-only">Acțiuni</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {linii.map((l) => (
              <tr key={l.id_produs}>
                <td>
                  {l.titlu}
                  <br />
                  <span className="code">AP-00{l.id_produs}</span>
                </td>
                <td className={styles.num}>{formatPret(l.pret)}</td>
                <td className={styles.num}>
                  <input
                    className={`input ${styles.qtyInput}`}
                    type="number"
                    min={1}
                    max={l.maxim}
                    value={l.cantitate}
                    onChange={(e) => seteazaCantitate(l.id_produs, e.target.value)}
                    aria-label={`Cantitate ${l.titlu}`}
                  />
                  <small className={styles.muted}>max {l.maxim}</small>
                </td>
                <td className={styles.num}>{formatPret(l.pret * l.cantitate)}</td>
                <td className={styles.num}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setLinii((prev) => prev.filter((x) => x.id_produs !== l.id_produs))}
                    aria-label={`Scoate ${l.titlu} de pe factură`}
                  >
                    Scoate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className={styles.num}>
                Total nou
              </td>
              <td className={`${styles.num} ${styles.invoiceTotal}`}>{formatPret(Math.round(total))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className={styles.addLine}>
        <label className="field">
          <span>Adaugă produs pe factură</span>
          <input
            className="input"
            type="search"
            placeholder="Caută după nume sau cod AP-00…"
            value={cautare}
            onChange={(e) => setCautare(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="sr-only">Alege produsul</span>
          <select className="select" value={deAdaugat} onChange={(e) => setDeAdaugat(e.target.value)}>
            <option value="">{catalog.length ? `Alege din ${rezultate.length} rezultate` : "Se încarcă piesele..."}</option>
            {rezultate.map((p) => (
              <option key={p.id} value={p.id}>
                AP-00{p.id} · {p.titlu} · {formatPret(Number(p.pret) || 0)} · stoc {p.stocCantitate}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-ghost" onClick={adaugaProdus} disabled={!deAdaugat}>
          + Adaugă
        </button>
      </div>

      {eroare && (
        <p className="error" role="alert">
          {eroare}
        </p>
      )}

      <div className={styles.editorActions}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Renunță
        </button>
        <button type="submit" className="btn btn-primary" disabled={seSalveaza}>
          {seSalveaza ? "Se salvează..." : "Salvează factura"}
        </button>
      </div>
    </form>
  );
}
