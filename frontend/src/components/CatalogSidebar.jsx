import { useState } from "react";
import { CATEGORII, ETICHETE_MARCA, MODELE_PE_MARCA } from "../constants.js";
import CategoryIcon from "./ui/CategoryIcon.jsx";
import styles from "./CatalogSidebar.module.css";

// Coloana din stânga a catalogului: categoriile și căutarea după mașină.
export default function CatalogSidebar({ counts, total, activa, onCategorie, masina, onMasina }) {
  const [marca, setMarca] = useState(masina?.marca ?? "");
  const [model, setModel] = useState(masina?.model ?? "");

  function aplica(e) {
    e.preventDefault();
    onMasina(marca ? { marca, model } : null);
  }

  function sterge() {
    setMarca("");
    setModel("");
    onMasina(null);
  }

  return (
    <div className={styles.side}>
      <section className={styles.box} aria-labelledby="titlu-categorii">
        <h2 id="titlu-categorii" className={styles.boxTitle}>
          Categorii
        </h2>
        <ul className={styles.cats}>
          <li>
            <button
              type="button"
              className={`${styles.cat} ${activa === null ? styles.catOn : ""}`}
              onClick={() => onCategorie(null)}
              aria-pressed={activa === null}
            >
              <CategoryIcon categorieId={0} size="xs" />
              <span className={styles.catName}>Toate piesele</span>
              <span className={styles.count}>{total}</span>
            </button>
          </li>
          {CATEGORII.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`${styles.cat} ${activa === c.id ? styles.catOn : ""}`}
                onClick={() => onCategorie(c.id)}
                aria-pressed={activa === c.id}
              >
                <CategoryIcon categorieId={c.id} size="xs" />
                <span className={styles.catName}>{c.label}</span>
                <span className={styles.count}>{counts[c.id] ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.box} aria-labelledby="titlu-masina">
        <h2 id="titlu-masina" className={styles.boxTitle}>
          Mașina ta
        </h2>
        <form onSubmit={aplica} className={styles.carForm}>
          <label className="sr-only" htmlFor="sel-marca">
            Marcă
          </label>
          <select
            id="sel-marca"
            className="select"
            value={marca}
            onChange={(e) => {
              setMarca(e.target.value);
              setModel("");
            }}
          >
            <option value="">Alege marca</option>
            {Object.entries(ETICHETE_MARCA).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="sel-model">
            Model
          </label>
          <select
            id="sel-model"
            className="select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={!marca}
          >
            <option value="">{marca ? "Toate modelele" : "Alege întâi marca"}</option>
            {(MODELE_PE_MARCA[marca] ?? []).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-contrast btn-block">
            Arată piese compatibile
          </button>
          {masina && (
            <button type="button" className="btn-link" onClick={sterge}>
              Șterge mașina aleasă
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
