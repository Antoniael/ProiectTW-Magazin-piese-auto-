import { useState, useEffect } from "react";
import PiesaList from "../components/PiesaList.jsx";
import PiesaForm from "../components/PiesaForm.jsx";
import { createPiesa, deletePiesa, fetchPiese, updatePiesa } from "../api.js";

export default function PiesePage() {
  const [piese, setPiese] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cautare, setCautare] = useState("");
  const [categorieFiltru, setCategorieFiltru] = useState("toate");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await fetchPiese();
        if (!ignore) setPiese(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleAdd(piesa) {
    const creat = await createPiesa(piesa);
    setPiese((prev) => [...prev, creat]);
  }

  async function handleToggleStoc(id) {
    const piesa = piese.find((p) => p.id === id);
    if (!piesa) return;
    try {
      const actualizat = await updatePiesa(id, { inStoc: !piesa.inStoc });
      setPiese((prev) => prev.map((p) => (p.id === id ? actualizat : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deletePiesa(id);
      setPiese((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReset() {
    setLoading(true);
    setError(null);
    setCautare("");
    setCategorieFiltru("toate");
    try {
      const data = await fetchPiese();
      setPiese(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const active = piese.filter((p) => p.inStoc).length;

  const pieseAfisate = piese.filter((p) => {
    const sePotrivesteText = p.titlu.toLowerCase().includes(cautare.toLowerCase());
    const sePotrivesteCategorie =
      categorieFiltru === "toate" || p.tip === categorieFiltru;
    return sePotrivesteText && sePotrivesteCategorie;
  });

  return (
    <div>
      {/* 1. Meniu orizontal categorii */}
      <nav className="cat-nav" aria-label="Categorii principale">
        <div className="cat-nav-inner">
          <button
            type="button"
            className={categorieFiltru === "toate" ? "cat-btn active" : "cat-btn"}
            onClick={() => setCategorieFiltru("toate")}
          >
            Toate Categoriile
          </button>
          <button
            type="button"
            className={categorieFiltru === "franare" ? "cat-btn active" : "cat-btn"}
            onClick={() => setCategorieFiltru("franare")}
          >
            🛑 Sistem Frânare
          </button>
          <button
            type="button"
            className={categorieFiltru === "motor" ? "cat-btn active" : "cat-btn"}
            onClick={() => setCategorieFiltru("motor")}
          >
            ⚙️ Piese Motor
          </button>
          <button
            type="button"
            className={categorieFiltru === "suspensie" ? "cat-btn active" : "cat-btn"}
            onClick={() => setCategorieFiltru("suspensie")}
          >
            🛞 Suspensie & Direcție
          </button>
          <button
            type="button"
            className={categorieFiltru === "caroserie" ? "cat-btn active" : "cat-btn"}
            onClick={() => setCategorieFiltru("caroserie")}
          >
            🚗 Caroserie
          </button>
        </div>
      </nav>

      {/* 2. Banner Hero & Configurator căutare vehicul */}
      <section className="hero-banner">
        <div className="hero-container">
          <div className="hero-text">
            <span className="hero-badge">Piese Auto</span>
            <h2>Găsește piesele potrivite pentru mașina ta</h2>
            <p>
              Catalog de piese auto originale și compatibile pentru mașina ta.
            </p>
          </div>

          <div className="vehicle-configurator">
            <div className="configurator-title">
              <span>🚗</span> Configurator Rapid Piese
            </div>
            <div className="configurator-grid">
              <select defaultValue="" aria-label="Alege marca">
                <option value="" disabled>Alege Marca (ex: Dacia, Renault...)</option>
                <option value="dacia">Dacia</option>
                <option value="renault">Renault</option>
                <option value="vw">Volkswagen</option>
                <option value="ford">Ford</option>
                <option value="bmw">BMW</option>
              </select>

              <select defaultValue="" aria-label="Alege modelul">
                <option value="" disabled>Alege Modelul (ex: Logan, Duster...)</option>
                <option value="logan">Logan</option>
                <option value="duster">Duster</option>
                <option value="sandero">Sandero</option>
                <option value="golf">Golf</option>
                <option value="megane">Megane</option>
              </select>

              <select
                value={categorieFiltru}
                onChange={(e) => setCategorieFiltru(e.target.value)}
                aria-label="Alege categoria"
              >
                <option value="toate">Toate categoriile</option>
                <option value="franare">Frânare</option>
                <option value="motor">Motor</option>
                <option value="suspensie">Suspensie</option>
                <option value="caroserie">Caroserie</option>
              </select>

              <button
                type="button"
                className="configurator-btn"
                onClick={() => setCategorieFiltru("toate")}
              >
                Filtrează Catalogul
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Conținutul principal: Formular stânga, Catalog dreapta */}
      <div className="container">
        {/* Panou adăugare piesă */}
        <section className="panel">
          <h2>Adaugă piesă</h2>
          <PiesaForm onAdd={handleAdd} />
        </section>

        {/* Panou catalog piese */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Catalog piese</h2>
              <span className="panel-subtitle">
                Produse verificate și pregătite pentru expediere
              </span>
            </div>
            <div className="panel-header-actions">
              <button
                type="button"
                className="btn-reset"
                onClick={handleReset}
                title="Resetează catalogul și reîncarcă datele din server"
              >
                🔄 Resetare
              </button>
              <p className="app-count">
                {piese.length} piese în catalog, dintre care {active} în stoc
              </p>
            </div>
          </div>

          {/* Căutare piese */}
          <div className="search-input-group" style={{ marginBottom: "20px" }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Caută piesă (ex: plăcuțe frână, filtru)..."
              value={cautare}
              onChange={(e) => setCautare(e.target.value)}
              aria-label="Căutare piese auto"
            />
            {cautare && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setCautare("")}
                title="Șterge căutarea"
              >
                ✕
              </button>
            )}
          </div>

          {cautare && (
            <div className="search-feedback">
              <span>
                Rezultate pentru căutarea: &quot;<strong>{cautare}</strong>&quot;
              </span>
              <button
                type="button"
                className="btn-link"
                onClick={() => setCautare("")}
              >
                Resetează căutarea
              </button>
            </div>
          )}

          {loading && (
            <p className="info" data-testid="loading">
              Se încarcă catalogul de piese...
            </p>
          )}

          {error && (
            <div className="error" data-testid="error">
              <p>
                Nu am putut efectua operațiunea: {error}. Rulează <code>npm run api</code>?
              </p>
              <button
                type="button"
                className="btn-retry"
                onClick={handleReset}
              >
                🔄 Reîncearcă
              </button>
            </div>
          )}

          {!loading && (
            <PiesaList
              piese={pieseAfisate}
              onToggle={handleToggleStoc}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>
    </div>
  );
}
