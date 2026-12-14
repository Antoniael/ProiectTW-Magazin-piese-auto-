import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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
import { getPretPiesa, MODELE_PE_MARCA, formatVehicul } from "../constants.js";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";

const PE_PAGINA = 20;

const QUICK_SEARCH_CHIPS = [
  "Plăcuțe frână",
  "Filtru",
  "Amortizor",
  "Disc frână",
  "Bujii",
  "Far",
];

const CATEGORII_STRIP = [
  {
    key: "toate",
    num: "00",
    label: "Toate sistemele",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    key: "franare",
    num: "01",
    label: "Sistem Frânare",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M21 12h-3M12 21v-3M3 12h3" />
      </svg>
    ),
  },
  {
    key: "motor",
    num: "02",
    label: "Piese Motor",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10V7h10v3" />
        <rect x="4" y="10" width="16" height="9" rx="2" />
        <path d="M2 13h2M20 13h2M9 4h6" />
      </svg>
    ),
  },
  {
    key: "suspensie",
    num: "03",
    label: "Suspensie & Direcție",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4" />
        <path d="M8 6h8l-8 4h8l-8 4h8l-8 4h8" />
      </svg>
    ),
  },
  {
    key: "caroserie",
    num: "04",
    label: "Caroserie & Iluminare",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17H3a2 2 0 0 1-2-2v-3l3-5h11l4 5v3a2 2 0 0 1-2 2h-1" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    ),
  },
];

export default function PiesePage() {
  const { orderVersion } = useCart();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [piese, setPiese] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categorieFiltru, setCategorieFiltru] = useState("toate");
  const [stocFiltru, setStocFiltru] = useState("toate");
  const [sortare, setSortare] = useState("nou");
  const [viewMode, setViewMode] = useState("carduri");
  const [pagina, setPagina] = useState(1);

  const [marca, setMarca] = useState("");
  const [model, setModel] = useState("");
  const [marcaActiva, setMarcaActiva] = useState("");
  const [modelActiv, setModelActiv] = useState("");
  const [modalAdaugaDeschis, setModalAdaugaDeschis] = useState(false);

  const vehiculActiv = formatVehicul(marcaActiva, modelActiv) || "";

  const cautare = searchParams.get("q") ?? "";

  function setCautare(val) {
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
    setPagina(1);
  }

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

  useEffect(() => {
    if (!modalAdaugaDeschis) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setModalAdaugaDeschis(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalAdaugaDeschis]);

  async function handleAdd(piesa) {
    const creat = await createPiesa(piesa);
    setPiese((prev) => [creat, ...prev]);
    setPagina(1);
    setModalAdaugaDeschis(false);
    showToast(`Piesa „${creat.titlu}” a fost adăugată`, "success");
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
      showToast("Piesa a fost ștearsă din catalog", "info");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReset() {
    setLoading(true);
    setError(null);
    setSearchParams({}, { replace: true });
    setCategorieFiltru("toate");
    setStocFiltru("toate");
    setSortare("nou");
    setMarca("");
    setModel("");
    setMarcaActiva("");
    setModelActiv("");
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
    setMarcaActiva(marca);
    setModelActiv(marca ? model : "");
    setPagina(1);
  }

  function toggleStocFiltru(tipFiltru) {
    setStocFiltru((prev) => (prev === tipFiltru ? "toate" : tipFiltru));
    setPagina(1);
  }

  const active = piese.filter((p) => p.inStoc).length;
  const stocRedus = piese.filter(
    (p) => p.inStoc && (p.stocCantitate ?? 0) > 0 && p.stocCantitate < 5
  ).length;
  const epuizate = piese.filter((p) => !p.inStoc).length;
  const totalBucati = piese.reduce((sum, p) => sum + (p.stocCantitate ?? 0), 0);

  const countPeTip = {
    toate: piese.length,
    franare: piese.filter((p) => p.tip === "franare").length,
    motor: piese.filter((p) => p.tip === "motor").length,
    suspensie: piese.filter((p) => p.tip === "suspensie").length,
    caroserie: piese.filter((p) => p.tip === "caroserie").length,
  };

  const pieseFiltrate = piese.filter((p) => {
    const q = cautare.trim().toLowerCase();
    const vehiculText = formatVehicul(p.marca, p.model)?.toLowerCase() ?? "";
    const sePotrivesteText =
      !q ||
      p.titlu.toLowerCase().includes(q) ||
      `ap-00${p.id}`.includes(q) ||
      (p.categorie_nume ?? "").toLowerCase().includes(q) ||
      vehiculText.includes(q);
    const sePotrivesteCategorie =
      categorieFiltru === "toate" || p.tip === categorieFiltru;
    const sePotrivesteMarca =
      !marcaActiva || (p.marca ?? "").toLowerCase() === marcaActiva.toLowerCase();
    const sePotrivesteModel =
      !modelActiv || (p.model ?? "").toLowerCase() === modelActiv.toLowerCase();

    let sePotrivesteStoc = true;
    if (stocFiltru === "disponibile") {
      sePotrivesteStoc = Boolean(p.inStoc);
    } else if (stocFiltru === "redus") {
      sePotrivesteStoc =
        Boolean(p.inStoc) && (p.stocCantitate ?? 0) > 0 && p.stocCantitate < 5;
    } else if (stocFiltru === "epuizate") {
      sePotrivesteStoc = !p.inStoc;
    }

    return (
      sePotrivesteText &&
      sePotrivesteCategorie &&
      sePotrivesteMarca &&
      sePotrivesteModel &&
      sePotrivesteStoc
    );
  });

  const pieseSortate = [...pieseFiltrate].sort((a, b) => {
    if (sortare === "pret-asc") return getPretPiesa(a) - getPretPiesa(b);
    if (sortare === "pret-desc") return getPretPiesa(b) - getPretPiesa(a);
    if (sortare === "stoc-asc") return (a.stocCantitate ?? 0) - (b.stocCantitate ?? 0);
    if (sortare === "stoc-desc") return (b.stocCantitate ?? 0) - (a.stocCantitate ?? 0);
    return 0;
  });

  const totalPagini = Math.max(1, Math.ceil(pieseSortate.length / PE_PAGINA));
  const paginaCurenta = Math.min(pagina, totalPagini);
  const startIndex = (paginaCurenta - 1) * PE_PAGINA;
  const piesePagina = pieseSortate.slice(startIndex, startIndex + PE_PAGINA);

  const modeleDisponibile = marca ? MODELE_PE_MARCA[marca] ?? [] : [];

  return (
    <div>
      {/* 1. HERO ASIMETRIC: Stânga "MAȘINA TA" + Dreapta "STARE STOC KPI" */}
      <section className="ep-hero-section">
        <div className="ep-wrap">
          <div className="ep-hero-heading">
            <div className="ep-eyebrow">Piese auto · Catalog live · Livrare 24–48h</div>
            <h1 className="ep-hero-h1">
              Piese auto online pentru orice mașină — stoc sincronizat în timp real
            </h1>
          </div>

          <div className="ep-hero-grid">
            {/* Card Stânga: MAȘINA TA */}
            <div className="ep-card ep-vehicle-card">
              <div className="ep-vehicle-top">
                <div className="ep-vehicle-identity">
                  <span className="ep-vehicle-badge" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 17H3a2 2 0 0 1-2-2v-3l3-5h11l4 5v3a2 2 0 0 1-2 2h-1" />
                      <circle cx="7" cy="17" r="2" />
                      <circle cx="17" cy="17" r="2" />
                    </svg>
                  </span>
                  <div>
                    <div className="ep-vehicle-eyebrow">
                      <span className="ep-dash-bar" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      Mașina ta
                    </div>
                    <h2 className="ep-vehicle-title">
                      {vehiculActiv || "Selectează vehiculul pentru compatibilitate"}
                    </h2>
                    <p className="ep-vehicle-sub">
                      {vehiculActiv
                        ? "Compatibilitate verificată VIN · se afișează reperele recomandate"
                        : "Alege marca și modelul pentru filtrare rapidă în catalogul VYC PROD"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="ep-vehicle-controls">
                <select
                  className="ep-select"
                  value={marca}
                  onChange={(e) => {
                    setMarca(e.target.value);
                    setModel("");
                  }}
                  aria-label="Alege marca"
                >
                  <option value="">Marcă vehicul...</option>
                  <option value="dacia">Dacia</option>
                  <option value="renault">Renault</option>
                  <option value="vw">Volkswagen</option>
                  <option value="ford">Ford</option>
                  <option value="bmw">BMW</option>
                </select>

                <select
                  className="ep-select"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={!marca}
                  aria-label="Alege modelul"
                >
                  <option value="">{marca ? "Alege modelul..." : "Selectează marca întâi"}</option>
                  {modeleDisponibile.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn"
                  onClick={aplicaVehicul}
                >
                  Aplică vehicul &rarr;
                </button>

                {vehiculActiv && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setMarca("");
                      setModel("");
                      setMarcaActiva("");
                      setModelActiv("");
                      setPagina(1);
                    }}
                  >
                    Schimbă
                  </button>
                )}
              </div>

              {vehiculActiv && (
                <>
                  <div className="ep-dim-line" aria-hidden="true" />
                  <div className="ep-spec-matrix">
                    <div className="ep-spec-item">
                      <span className="ep-spec-label">Vehicul activ</span>
                      <span className="ep-spec-val">{vehiculActiv}</span>
                    </div>
                    <div className="ep-spec-item">
                      <span className="ep-spec-label">Repere compatibile</span>
                      <span className="ep-spec-val">{pieseSortate.length} piese în catalog</span>
                    </div>
                    <div className="ep-spec-item">
                      <span className="ep-spec-label">Expediere</span>
                      <span className="ep-spec-val">Curier rapid 24–48h</span>
                    </div>
                  </div>
                </>
              )}

              <div className="ep-quick-chips">
                <span className="ep-quick-label">Căutate des:</span>
                {QUICK_SEARCH_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={
                      cautare.toLowerCase() === chip.toLowerCase()
                        ? "ep-chip active"
                        : "ep-chip"
                    }
                    onClick={() =>
                      setCautare(
                        cautare.toLowerCase() === chip.toLowerCase() ? "" : chip
                      )
                    }
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Dreapta: STARE STOC (KPI clicabile) */}
            <div className="ep-card ep-kpi-panel">
              <div className="ep-kpi-panel-head">
                <div className="ep-eyebrow" style={{ marginBottom: 0 }}>
                  Gestiune stoc
                </div>
                <span className="ep-total-units-pill">
                  {totalBucati} buc. total
                </span>
              </div>

              <div className="ep-kpi-grid">
                <button
                  type="button"
                  className={`ep-kpi-tile ${stocFiltru === "toate" ? "active" : ""}`}
                  onClick={() => toggleStocFiltru("toate")}
                >
                  <span className="ep-kpi-label">
                    <span className="ep-kpi-dot all" /> Total repere
                  </span>
                  <strong className="ep-kpi-value">{piese.length}</strong>
                </button>

                <button
                  type="button"
                  className={`ep-kpi-tile ${stocFiltru === "disponibile" ? "active" : ""}`}
                  onClick={() => toggleStocFiltru("disponibile")}
                >
                  <span className="ep-kpi-label">
                    <span className="ep-kpi-dot ok" /> În stoc
                  </span>
                  <strong className="ep-kpi-value ok">{active}</strong>
                </button>

                <button
                  type="button"
                  className={`ep-kpi-tile ${stocFiltru === "redus" ? "active" : ""}`}
                  onClick={() => toggleStocFiltru("redus")}
                >
                  <span className="ep-kpi-label">
                    <span className="ep-kpi-dot low" /> Stoc redus (&lt; 5)
                  </span>
                  <strong className="ep-kpi-value low">{stocRedus}</strong>
                </button>

                <button
                  type="button"
                  className={`ep-kpi-tile ${stocFiltru === "epuizate" ? "active" : ""}`}
                  onClick={() => toggleStocFiltru("epuizate")}
                >
                  <span className="ep-kpi-label">
                    <span className="ep-kpi-dot out" /> Fără stoc (0)
                  </span>
                  <strong className="ep-kpi-value out">{epuizate}</strong>
                </button>
              </div>

              <p className="ep-kpi-hint">
                <span>
                  {stocFiltru === "toate"
                    ? "Apasă pe orice indicator pentru filtrare instant."
                    : `Filtru activ: ${
                        stocFiltru === "disponibile"
                          ? "În stoc"
                          : stocFiltru === "redus"
                          ? "Stoc redus (< 5 buc.)"
                          : "Fără stoc (0 buc.)"
                      }`}
                </span>
                {stocFiltru !== "toate" && (
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setStocFiltru("toate")}
                  >
                    Arată toate
                  </button>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP (4 coloane) */}
      <section className="ep-trust-strip">
        <div className="ep-trust-grid">
          <div className="ep-trust-item">
            <span className="ep-trust-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <path d="M16 8h4l3 3v5h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </span>
            <div>
              <div className="ep-trust-title">Livrare în 24–48h</div>
              <div className="ep-trust-sub">Expediere rapidă în toată țara</div>
            </div>
          </div>

          <div className="ep-trust-item">
            <span className="ep-trust-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <div>
              <div className="ep-trust-title">Piese originale &amp; OE</div>
              <div className="ep-trust-sub">Garanție și compatibilitate VIN</div>
            </div>
          </div>

          <div className="ep-trust-item">
            <span className="ep-trust-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </span>
            <div>
              <div className="ep-trust-title">Retur simplu 14 zile</div>
              <div className="ep-trust-sub">Schimb rapid fără bătăi de cap</div>
            </div>
          </div>

          <div className="ep-trust-item">
            <span className="ep-trust-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            </span>
            <div>
              <div className="ep-trust-title">Stoc real sincronizat</div>
              <div className="ep-trust-sub">Facturare &amp; actualizare automată</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BANDĂ CATEGORII NUMEROTATE (00–04) */}
      <section className="ep-categories-section">
        <div className="ep-wrap">
          <div className="ep-section-head">
            <div>
              <div className="ep-eyebrow">Catalog pe sisteme</div>
              <h2 className="ep-section-title">Alege sistemul vehiculului</h2>
            </div>
            {categorieFiltru !== "toate" && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => schimbaCategorie("toate")}
              >
                Toate categoriile &rarr;
              </button>
            )}
          </div>

          <div className="ep-cat-strip" role="group" aria-label="Categorii principale">
            {CATEGORII_STRIP.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={
                  categorieFiltru === cat.key
                    ? "ep-cat-tile active"
                    : "ep-cat-tile"
                }
                onClick={() => schimbaCategorie(cat.key)}
              >
                <div className="ep-cat-tile-top">
                  <span className="ep-cat-num">{cat.num}</span>
                  <span className="ep-cat-icon" aria-hidden="true">
                    {cat.icon}
                  </span>
                </div>
                <span className="ep-cat-name">{cat.label}</span>
                <span className="ep-cat-count">
                  {countPeTip[cat.key]} {countPeTip[cat.key] === 1 ? "reper" : "repere"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CATALOG PIESE FULL-WIDTH */}
      <section className="ep-catalog-section">
        <div className="ep-wrap">
          <div className="ep-section-head">
            <div>
              <div className="ep-eyebrow">Catalog produse</div>
              <h2 className="ep-section-title">
                Piese disponibile ({pieseSortate.length}
                {pieseSortate.length !== piese.length ? ` din ${piese.length}` : ""})
              </h2>
            </div>

            <button
              type="button"
              className="btn btn-violet"
              onClick={() => setModalAdaugaDeschis(true)}
            >
              + Adaugă piesă nouă
            </button>
          </div>

          {/* Toolbar sortare, filtre rapide, mod afișare */}
          <div className="ep-toolbar">
            <div className="ep-toolbar-left">
              <select
                className="ep-select"
                style={{ height: "38px" }}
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

              <label className="ep-stock-toggle">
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

            <div className="ep-toolbar-right">
              <div className="view-toggle-group" role="group" aria-label="Mod afișare catalog">
                <button
                  type="button"
                  className={viewMode === "carduri" ? "view-btn active" : "view-btn"}
                  onClick={() => setViewMode("carduri")}
                >
                  Carduri
                </button>
                <button
                  type="button"
                  className={viewMode === "tabel" ? "view-btn active" : "view-btn"}
                  onClick={() => setViewMode("tabel")}
                >
                  Tabel
                </button>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleReset}
                title="Resetează filtrele și reîncarcă datele din server"
              >
                Resetare
              </button>
            </div>
          </div>

          {cautare && (
            <div className="search-feedback">
              <span>
                Rezultate pentru căutarea: &quot;<strong>{cautare}</strong>&quot; ({pieseSortate.length})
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
                viewMode={viewMode}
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
                      className="btn btn-outline btn-sm"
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
                      className="btn btn-outline btn-sm"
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
        </div>
      </section>

      {/* Modal "Adaugă piesă nouă" */}
      {modalAdaugaDeschis && (
        <div
          className="ep-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Adaugă piesă nouă"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalAdaugaDeschis(false);
          }}
        >
          <div className="ep-modal">
            <div className="ep-modal-head">
              <div>
                <div className="ep-eyebrow" style={{ marginBottom: "4px" }}>
                  Administrare catalog
                </div>
                <h2>Adaugă piesă nouă</h2>
              </div>
              <button
                type="button"
                className="ep-modal-close"
                onClick={() => setModalAdaugaDeschis(false)}
                aria-label="Închide fereastra"
              >
                &times;
              </button>
            </div>
            <div className="ep-modal-body">
              <PiesaForm
                categorii={categorii}
                furnizori={furnizori}
                onSubmit={handleAdd}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
