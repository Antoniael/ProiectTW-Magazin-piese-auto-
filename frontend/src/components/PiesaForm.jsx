import { useState } from "react";
import { TIPURI, MODELE_PE_MARCA, ETICHETE_MARCA } from "../constants.js";
import styles from "./PiesaForm.module.css";

const TITLU_MAX = 100;
const GOL = {
  titlu: "",
  tip: "motor",
  categorie_id: null,
  furnizor_id: null,
  inStoc: true,
  pret: "",
  stocCantitate: "",
  marca: "",
  model: "",
};

// Formular controlat și refolosibil: atât pentru adăugare, cât și pentru editare
export default function PiesaForm({
  categorii = [],
  furnizori = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă piesa",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu ?? "");
  const [tip, setTip] = useState(initial.tip ?? "motor");
  const [categorieId, setCategorieId] = useState(initial.categorie_id ?? null);
  const [furnizorId, setFurnizorId] = useState(initial.furnizor_id ?? null);
  const [inStoc, setInStoc] = useState(initial.inStoc ?? true);
  const [pret, setPret] = useState(
    initial.pret !== null && initial.pret !== undefined ? String(initial.pret) : ""
  );
  const [stocCantitate, setStocCantitate] = useState(
    initial.stocCantitate !== null && initial.stocCantitate !== undefined
      ? String(initial.stocCantitate)
      : ""
  );
  const [marca, setMarca] = useState(initial.marca ?? "");
  const [model, setModel] = useState(initial.model ?? "");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul este obligatoriu.";
    if (t.length > TITLU_MAX) {
      return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    }
    if (pret !== "" && (Number.isNaN(Number(pret)) || Number(pret) <= 0)) {
      return "Prețul trebuie să fie un număr pozitiv.";
    }
    if (
      stocCantitate !== "" &&
      (!Number.isInteger(Number(stocCantitate)) || Number(stocCantitate) < 0)
    ) {
      return "Cantitatea în stoc trebuie să fie un număr întreg >= 0.";
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault(); // oprește reîncărcarea paginii
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      const payload = {
        titlu: titlu.trim(),
        tip,
        categorie_id: categorieId,
        furnizor_id: furnizorId,
        inStoc,
        marca: marca || null,
        model: marca && model ? model : null,
      };
      if (pret !== "") {
        payload.pret = Number(pret);
      } else if (!resetDupaSalvare) {
        payload.pret = null;
      }
      if (stocCantitate !== "") {
        const cant = Number(stocCantitate);
        payload.stocCantitate = cant;
        payload.inStoc = cant > 0;
      }

      await onSubmit(payload);
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setTip(GOL.tip);
        setCategorieId(GOL.categorie_id);
        setFurnizorId(GOL.furnizor_id);
        setInStoc(GOL.inStoc);
        setPret(GOL.pret);
        setStocCantitate(GOL.stocCantitate);
        setMarca(GOL.marca);
        setModel(GOL.model);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label className={styles.full}>
        Denumire piesă
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Filtru de ulei"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>

      <label>
        Sistem / Tip
        <select
          value={tip}
          onChange={(e) => setTip(e.target.value)}
          data-testid="form-tip"
        >
          {TIPURI.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Categorie produs
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={categorieId ?? ""}
          onChange={(e) =>
            setCategorieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>

      <label>
        Furnizor
        <select
          value={furnizorId ?? ""}
          onChange={(e) =>
            setFurnizorId(e.target.value === "" ? null : Number(e.target.value))
          }
        >
          <option value="">Fără furnizor</option>
          {furnizori.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nume}
            </option>
          ))}
        </select>
      </label>

      <label>
        Preț (RON) — opțional
        <input
          type="number"
          min="1"
          step="1"
          value={pret}
          onChange={(e) => setPret(e.target.value)}
          placeholder="Ex: 195 (implicit 150)"
        />
      </label>

      <label>
        Cantitate în stoc (buc.) — opțional
        <input
          type="number"
          min="0"
          step="1"
          value={stocCantitate}
          onChange={(e) => setStocCantitate(e.target.value)}
          placeholder="Ex: 10 (implicit 10)"
        />
      </label>

      <label>
        Marcă vehicul — opțional
        <select
          value={marca}
          onChange={(e) => {
            setMarca(e.target.value);
            setModel("");
          }}
        >
          <option value="">Universal / Nespecificată</option>
          {Object.entries(ETICHETE_MARCA).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Model vehicul — opțional
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          disabled={!marca}
        >
          <option value="">{marca ? "Toate modelele" : "Selectează marca întâi"}</option>
          {(MODELE_PE_MARCA[marca] ?? []).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      {arataStatus && (
        <label className={`checkbox ${styles.full}`}>
          <input
            type="checkbox"
            checked={inStoc}
            onChange={(e) => setInStoc(e.target.checked)}
            data-testid="form-inStoc"
          />
          <span>În stoc (disponibil pentru livrare)</span>
        </label>
      )}

      {eroare && (
        <p className={`error ${styles.full}`} data-testid="form-error">
          {eroare}
        </p>
      )}

      <button
        type="submit"
        className={`btn btn-primary btn-lg ${styles.full}`}
        disabled={trimite}
        data-testid="form-submit"
      >
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
