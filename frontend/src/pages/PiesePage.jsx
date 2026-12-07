import { useState, useEffect } from "react";
import PiesaList from "../components/PiesaList.jsx";
import PiesaForm from "../components/PiesaForm.jsx";
import {
  createPiesa,
  deletePiesa,
  fetchCategorii,
  fetchFurnizori,
  fetchPiese,
  updatePiesa,
} from "../api.js";
import { getPretPiesa } from "../constants.js";
import { useCart } from "../context/cartContext.js";

const PE_PAGINA = 20;

const MODELE_PE_MARCA = {
  dacia: ["Logan", "Duster", "Sandero", "Jogger"],
  renault: ["Megane", "Clio", "Captur", "Kadjar"],
  vw: ["Golf", "Passat", "Tiguan", "Polo"],
  ford: ["Focus", "Fiesta", "Mondeo", "Kuga"],
  bmw: ["Seria 3", "Seria 5", "X3", "X5"],
};

export default function PiesePage() {
  const { orderVersion } = useCart();
  const [piese, setPiese] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cautare, setCautare] = useState("");
  const [categorieFiltru, setCategorieFiltru] = useState("toate");
  const [stocFiltru, setStocFiltru] = useState("toate");
  const [sortare, setSortare] = useState("nou");
  const [pagina, setPagina] = useState(1);

  const [marca, setMarca] = useState("");
  const [model, setModel] = useState("");
  const [vehiculActiv, setVehiculActiv] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [datePiese, dateCategorii, dateFurnizori] = await Promise.all([
          fetchPiese(),
          fetchCategorii(),
          fetchFurnizori(),
        ]);
        if (!ignore) {
          setPiese(datePiese);
          setCategorii(dateCategorii);
          setFurnizori(dateFurnizori);
        }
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
  }, [orderVersion]);

  async function handleAdd(piesa) {
    const creat = await createPiesa(piesa);
    setPiese((prev) => [creat, ...prev]);
    setPagina(1);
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
    setStocFiltru("toate");
    setSortare("nou");
    setMarca("");
    setModel("");
    setVehiculActiv("");
    setPagina(1);
    try {
      const [datePiese, dateCategorii] = await Promise.all([
        fetchPiese(),
        fetchCategorii(),
      ]);
      setPiese(datePiese);
      setCategorii(dateCategorii);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function schimbaCategorie(cat) {
    setCategorieFiltru(cat);
    setPagina(1);
  }

  function aplicaVehicul() {
    if (marca && model) {
      setVehiculActiv(`${marca.toUpperCase()} ${model}`);
    } else if (marca) {
      setVehiculActiv(marca.toUpperCase());
    } else {
      setVehiculActiv("");
    }
    setPagina(1);
  }

  const active = piese.filter((p) => p.inStoc).length;
  const stocRedus = piese.filter(
    (p) => p.inStoc && (p.stocCantitate ?? 0) > 0 && p.stocCantitate < 5
  ).length;
  const epuizate = piese.filter((p) => !p.inStoc).length;
  const totalBucati = piese.reduce((sum, p) => sum + (p.stocCantitate ?? 0), 0);

  const pieseFiltrate = piese.filter((p) => {
    const sePotrivesteText = p.titlu.toLowerCase().includes(cautare.toLowerCase());
    const sePotrivesteCategorie =
      categorieFiltru === "toate" || p.tip === categorieFiltru;

    let sePotrivesteStoc = true;
    if (stocFiltru === "disponibile") {
      sePotrivesteStoc = Boolean(p.inStoc);
    } else if (stocFiltru === "redus") {
      sePotrivesteStoc =
        Boolean(p.inStoc) && (p.stocCantitate ?? 0) > 0 && p.stocCantitate < 5;
    } else if (stocFiltru === "epuizate") {
      sePotrivesteStoc = !p.inStoc;
    }

    return sePotrivesteText && sePotrivesteCategorie && sePotrivesteStoc;
  });

  function toggleStocFiltru(tipFiltru) {
    setStocFiltru((prev) => (prev === tipFiltru ? "toate" : tipFiltru));
    setPagina(1);
  }

  const pieseSortate = [...pieseFiltrate].sort((a, b) => {
    if (sortare === "pret-asc") return getPretPiesa(a) - getPretPiesa(b);
    if (sortare === "pret-desc") return getPretPiesa(b) - getPretPiesa(a);
    if (sortare === "stoc-asc") return (a.stocCantitate ?? 0) - (b.stocCantitate ?? 0);
    if (sortare === "stoc-desc") return (b.stocCantitate ?? 0) - (a.stocCantitate ?? 0);
    return 0; // "nou" (ordinea implicită de la server)
  });

  const totalPagini = Math.max(1, Math.ceil(pieseSortate.length / PE_PAGINA));
  const paginaCurenta = Math.min(pagina, totalPagini);
  const startIndex = (paginaCurenta - 1) * PE_PAGINA;
  const piesePagina = pieseSortate.slice(startIndex, startIndex + PE_PAGINA);

  const modeleDisponibile = marca ? MODELE_PE_MARCA[marca] ?? [] : [];

  return (
    <div>
      {/* 1. Meniu orizontal categorii */}
      <nav className="cat-nav" aria-label="Categorii principale">
        <div className="cat-nav-inner">
          <button
            type="button"
            className={categorieFiltru === "toate" ? "cat-btn active" : "cat-btn"}
            onClick={() => schimbaCategorie("toate")}
          >
            Toate Categoriile
          </button>
          <button
            type="button"
            className={categorieFiltru === "franare" ? "cat-btn active" : "cat-btn"}
            onClick={() => schimbaCategorie("franare")}
          >
            Sistem Frânare
          </button>
          <button
            type="button"
            className={categorieFiltru === "motor" ? "cat-btn active" : "cat-btn"}
            onClick={() => schimbaCategorie("motor")}
          >
            Piese Motor
          </button>
          <button
            type="button"
            className={categorieFiltru === "suspensie" ? "cat-btn active" : "cat-btn"}
            onClick={() => schimbaCategorie("suspensie")}
          >
            Suspensie &amp; Direcție
          </button>
          <button
            type="button"
            className={categorieFiltru === "caroserie" ? "cat-btn active" : "cat-btn"}
            onClick={() => schimbaCategorie("caroserie")}
          >
            Caroserie &amp; Iluminare
          </button>
        </div>
      </nav>

      {/* 2. Banner Hero & Configurator căutare vehicul */}
      <section className="hero-banner">
        <div className="hero-container">
          <div className="hero-text">
            <span className="hero-badge">Piese Auto Certificate</span>
            <h2>Găsește piesele potrivite pentru mașina ta</h2>
            <p>
              Catalog complet de piese auto originale și aftermarket, cu gestiune de stoc și facturare în timp real.
            </p>
          </div>

          <div className="vehicle-configurator">
            <div className="configurator-title">
              Configurator Rapid Piese
            </div>
            <div className="configurator-grid">
              <select
                value={marca}
                onChange={(e) => {
                  setMarca(e.target.value);
                  setModel("");
                }}
                aria-label="Alege marca"
              >
                <option value="">Alege Marca (toate mărcile)</option>
                <option value="dacia">Dacia</option>
                <option value="renault">Renault</option>
                <option value="vw">Volkswagen</option>
                <option value="ford">Ford</option>
                <option value="bmw">BMW</option>
              </select>

              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={!marca}
                aria-label="Alege modelul"
              >
                <option value="">
                  {marca ? "Alege Modelul" : "Selectează întâi marca"}
                </option>
                {modeleDisponibile.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={categorieFiltru}
                onChange={(e) => schimbaCategorie(e.target.value)}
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
                onClick={aplicaVehicul}
              >
                Aplică filtru vehicul
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Conținutul principal: Formular stânga, Catalog dreapta */}
      <div className="container">
        {/* Panou adăugare piesă */}
        <section className="panel panel-sticky">
          <h2>Adaugă piesă</h2>
          <PiesaForm categorii={categorii} furnizori={furnizori} onSubmit={handleAdd} />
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
                title="Resetează filtrele și reîncarcă datele din server"
              >
                Resetare
              </button>
              <p className="app-count">
                {piese.length} piese ({active} în stoc &middot; {totalBucati} buc. total)
              </p>
            </div>
          </div>

          {/* Mini-Dashboard KPI (clicabil pentru filtrare rapidă) */}
          {!loading && piese.length > 0 && (
            <div className="kpi-grid">
              <button
                type="button"
                className={`kpi-card kpi-btn ${stocFiltru === "toate" ? "kpi-active" : ""}`}
                onClick={() => toggleStocFiltru("toate")}
              >
                <span className="kpi-label">Total repere</span>
                <strong className="kpi-value">{piese.length}</strong>
              </button>
              <button
                type="button"
                className={`kpi-card kpi-btn ${stocFiltru === "disponibile" ? "kpi-active" : ""}`}
                onClick={() => toggleStocFiltru("disponibile")}
              >
                <span className="kpi-label">Disponibile</span>
                <strong className="kpi-value kpi-success">{active}</strong>
              </button>
              <button
                type="button"
                className={`kpi-card kpi-btn ${stocFiltru === "redus" ? "kpi-active" : ""}`}
                onClick={() => toggleStocFiltru("redus")}
              >
                <span className="kpi-label">Stoc redus (&lt; 5)</span>
                <strong className="kpi-value kpi-warning">{stocRedus}</strong>
              </button>
              <button
                type="button"
                className={`kpi-card kpi-btn ${stocFiltru === "epuizate" ? "kpi-active" : ""}`}
                onClick={() => toggleStocFiltru("epuizate")}
              >
                <span className="kpi-label">Epuizate (0 buc.)</span>
                <strong className="kpi-value kpi-danger">{epuizate}</strong>
              </button>
            </div>
          )}

          {vehiculActiv && (
            <div className="vehicle-active-banner">
              <span>
                Vehicul selectat: <strong>{vehiculActiv}</strong> — se afișează piesele compatibile
              </span>
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setMarca("");
                  setModel("");
                  setVehiculActiv("");
                }}
              >
                Șterge vehicul
              </button>
            </div>
          )}

          {/* Căutare + Sortare + Filtru doar în stoc */}
          <div className="sort-bar">
            <div className="search-input-group" style={{ flex: 1, minWidth: "220px" }}>
              <input
                type="text"
                placeholder="Caută piesă (ex: plăcuțe frână, filtru)..."
                value={cautare}
                onChange={(e) => {
                  setCautare(e.target.value);
                  setPagina(1);
                }}
                aria-label="Căutare piese auto"
                style={{ paddingLeft: "14px" }}
              />
              {cautare && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    setCautare("");
                    setPagina(1);
                  }}
                  title="Șterge căutarea"
                >
                  &times;
                </button>
              )}
            </div>

            <select
              className="sort-select"
              value={sortare}
              onChange={(e) => {
                setSortare(e.target.value);
                setPagina(1);
              }}
              aria-label="Sortare piese"
            >
              <option value="nou">Sortare: Cele mai noi</option>
              <option value="pret-asc">Preț: Crescător</option>
              <option value="pret-desc">Preț: Descrescător</option>
              <option value="stoc-asc">Stoc: Crescător</option>
              <option value="stoc-desc">Stoc: Descrescător</option>
            </select>

            <label className="stock-filter-toggle">
              <input
                type="checkbox"
                checked={stocFiltru === "disponibile"}
                onChange={(e) => {
                  setStocFiltru(e.target.checked ? "disponibile" : "toate");
                  setPagina(1);
                }}
              />
              <span>Doar în stoc</span>
            </label>
          </div>

          {cautare && (
            <div className="search-feedback">
              <span>
                Rezultate pentru căutarea: &quot;<strong>{cautare}</strong>&quot; ({pieseSortate.length})
              </span>
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setCautare("");
                  setPagina(1);
                }}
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
                Nu am putut efectua operațiunea: {error}. Pornește backendul cu{" "}
                <code>npm run dev</code> din <code>backend/</code>!
              </p>
              <button
                type="button"
                className="btn-retry"
                onClick={handleReset}
              >
                Reîncearcă
              </button>
            </div>
          )}

          {!loading && (
            <>
              <PiesaList
                piese={piesePagina}
                onToggle={handleToggleStoc}
                onDelete={handleDelete}
              />

              {pieseSortate.length > PE_PAGINA && (
                <div className="pagination-bar">
                  <span className="pagination-info">
                    Afișate {startIndex + 1}–
                    {Math.min(startIndex + PE_PAGINA, pieseSortate.length)} din{" "}
                    {pieseSortate.length} piese
                  </span>
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={paginaCurenta <= 1}
                      onClick={() => setPagina((p) => Math.max(1, p - 1))}
                    >
                      &larr; Înapoi
                    </button>
                    <span className="pagination-page">
                      Pagina <strong>{paginaCurenta}</strong> din{" "}
                      <strong>{totalPagini}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={paginaCurenta >= totalPagini}
                      onClick={() => setPagina((p) => Math.min(totalPagini, p + 1))}
                    >
                      Înainte &rarr;
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
