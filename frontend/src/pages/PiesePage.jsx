import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import PiesaList from "../components/PiesaList.jsx";
import PiesaForm from "../components/PiesaForm.jsx";
import CatalogSidebar from "../components/CatalogSidebar.jsx";
import Modal from "../components/ui/Modal.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import {
  createPiesa,
  deletePiesa,
  fetchCatalog,
  fetchCategorii,
  fetchFurnizori,
  updatePiesa,
} from "../api.js";
import { ETICHETA_CATEGORIE, getPretPiesa, formatVehicul } from "../constants.js";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useMasina } from "../lib/masina.js";
import styles from "./PiesePage.module.css";

const PE_PAGINA = 20;

const SORTARI = [
  { value: "relevanta", label: "Relevanță" },
  { value: "pret-asc", label: "Preț crescător" },
  { value: "pret-desc", label: "Preț descrescător" },
  { value: "nume", label: "Nume A–Z" },
];

function sorteaza(lista, sortare) {
  const copie = [...lista];
  switch (sortare) {
    case "pret-asc":
      return copie.sort((a, b) => getPretPiesa(a) - getPretPiesa(b));
    case "pret-desc":
      return copie.sort((a, b) => getPretPiesa(b) - getPretPiesa(a));
    case "nume":
      return copie.sort((a, b) => a.titlu.localeCompare(b.titlu, "ro"));
    default:
      // în stoc întâi, apoi cele mai noi
      return copie.sort((a, b) => Number(b.inStoc) - Number(a.inStoc) || b.id - a.id);
  }
}

// Numerele de pagină afișate: prima, ultima și vecinii paginii curente
function paginiVizibile(curenta, total) {
  const set = new Set([1, total, curenta - 1, curenta, curenta + 1]);
  const lista = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const rezultat = [];
  lista.forEach((n, i) => {
    if (i > 0 && n - lista[i - 1] > 1) rezultat.push(`gap-${n}`);
    rezultat.push(n);
  });
  return rezultat;
}

export default function PiesePage() {
  const { orderVersion } = useCart();
  const { showToast } = useToast();
  const { user, isAdmin } = useAuth();
  const { masina, eticheta: masinaEticheta, seteazaMasina } = useMasina();
  const [searchParams] = useSearchParams();
  const cautare = (searchParams.get("q") ?? "").trim().toLowerCase();

  const [piese, setPiese] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categorie, setCategorie] = useState(null);
  const [doarInStoc, setDoarInStoc] = useState(false);
  const [sortare, setSortare] = useState("relevanta");
  // Pagina e legată de combinația de filtre: orice filtru nou → pagina 1
  const [paginaStare, setPaginaStare] = useState({ cheie: "", n: 1 });

  const [adaugaDeschis, setAdaugaDeschis] = useState(false);
  const [filtreDeschise, setFiltreDeschise] = useState(false);
  const [deSters, setDeSters] = useState(null);
  const [seSterge, setSeSterge] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [datePiese, dateCategorii, dateFurnizori] = await Promise.all([
          fetchCatalog(),
          fetchCategorii(),
          isAdmin ? fetchFurnizori() : Promise.resolve([]),
        ]);
        if (!ignore) {
          setPiese(datePiese);
          setCategorii(dateCategorii);
          setFurnizori(dateFurnizori);
          setError(null);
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
  }, [orderVersion, isAdmin]);

  const estePropriu = (p) => isAdmin && p.user_id === user?.id;

  // Filtrele în afară de categorie (pentru numărătoarea din stânga)
  const filtrateFaraCategorie = useMemo(
    () =>
      piese.filter((p) => {
        if (doarInStoc && !p.inStoc) return false;
        if (masina) {
          if ((p.marca ?? "").toLowerCase() !== masina.marca.toLowerCase()) return false;
          if (masina.model && (p.model ?? "").toLowerCase() !== masina.model.toLowerCase()) return false;
        }
        if (cautare) {
          const text = [p.titlu, `ap-00${p.id}`, formatVehicul(p.marca, p.model), p.categorie_nume, p.furnizor_nume]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!text.includes(cautare)) return false;
        }
        return true;
      }),
    [piese, doarInStoc, masina, cautare]
  );

  const counts = useMemo(() => {
    const c = {};
    filtrateFaraCategorie.forEach((p) => {
      if (p.categorie_id) c[p.categorie_id] = (c[p.categorie_id] ?? 0) + 1;
    });
    return c;
  }, [filtrateFaraCategorie]);

  const rezultate = useMemo(
    () =>
      sorteaza(
        categorie === null ? filtrateFaraCategorie : filtrateFaraCategorie.filter((p) => p.categorie_id === categorie),
        sortare
      ),
    [filtrateFaraCategorie, categorie, sortare]
  );

  const cheieFiltre = JSON.stringify([cautare, categorie, doarInStoc, sortare, masina]);
  const pagina = paginaStare.cheie === cheieFiltre ? paginaStare.n : 1;
  const totalPagini = Math.max(1, Math.ceil(rezultate.length / PE_PAGINA));
  const paginaCurenta = Math.min(pagina, totalPagini);
  const vizibile = rezultate.slice((paginaCurenta - 1) * PE_PAGINA, paginaCurenta * PE_PAGINA);

  function schimbaPagina(n) {
    setPaginaStare({ cheie: cheieFiltre, n });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleAdd(piesa) {
    const creat = await createPiesa(piesa);
    setPiese((prev) => [creat, ...prev]);
    setAdaugaDeschis(false);
    setCategorie(null);
    setSortare("relevanta");
    showToast(`Piesa „${creat.titlu}” a fost adăugată`, "success");
  }

  async function handleToggle(id) {
    const piesa = piese.find((p) => p.id === id);
    if (!piesa) return;
    try {
      const actualizat = await updatePiesa(id, { inStoc: !piesa.inStoc });
      setPiese((prev) => prev.map((p) => (p.id === id ? { ...p, ...actualizat } : p)));
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function confirmaStergere() {
    if (!deSters) return;
    setSeSterge(true);
    try {
      await deletePiesa(deSters.id);
      setPiese((prev) => prev.filter((p) => p.id !== deSters.id));
      showToast(`„${deSters.titlu}” a fost ștearsă`, "info");
      setDeSters(null);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSeSterge(false);
    }
  }

  const sidebar = (
    <CatalogSidebar
      key={masina ? `${masina.marca}-${masina.model}` : "fara"}
      counts={counts}
      total={filtrateFaraCategorie.length}
      activa={categorie}
      onCategorie={(id) => {
        setCategorie(id);
        setFiltreDeschise(false);
      }}
      masina={masina}
      onMasina={(m) => {
        seteazaMasina(m);
        setFiltreDeschise(false);
      }}
    />
  );

  const titlu = categorie === null ? "Toate piesele" : ETICHETA_CATEGORIE[categorie];

  return (
    <div className={`container ${styles.page}`}>
      <aside className={styles.side} aria-label="Filtre catalog">
        {sidebar}
      </aside>

      <section className={styles.content} aria-labelledby="titlu-catalog">
        <div className={styles.head}>
          <div>
            <h1 id="titlu-catalog" className={styles.title}>
              {titlu}
              <span className={styles.countLabel}>
                {loading ? "" : `${rezultate.length} ${rezultate.length === 1 ? "rezultat" : "rezultate"}`}
              </span>
            </h1>
            {(masinaEticheta || cautare) && (
              <p className={styles.filtersNote}>
                {masinaEticheta && (
                  <span>
                    Compatibile cu <strong>{masinaEticheta}</strong>
                  </span>
                )}
                {cautare && (
                  <span>
                    Căutare: <strong>„{searchParams.get("q")}”</strong>
                  </span>
                )}
              </p>
            )}
          </div>

          {isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setAdaugaDeschis(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Adaugă piesă
            </button>
          )}
        </div>

        <div className={styles.toolbar}>
          <button type="button" className={`btn btn-ghost ${styles.filterBtn}`} onClick={() => setFiltreDeschise(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 6h18M6 12h12M10 18h4" />
            </svg>
            Filtre
          </button>
          <label className="checkbox">
            <input type="checkbox" checked={doarInStoc} onChange={(e) => setDoarInStoc(e.target.checked)} />
            Doar în stoc
          </label>
          <label className={styles.sort}>
            <span>Sortare</span>
            <select className="select" value={sortare} onChange={(e) => setSortare(e.target.value)}>
              {SORTARI.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <p className="info" data-testid="loading">
            Se încarcă piesele...
          </p>
        ) : error ? (
          <div className="error" data-testid="error" role="alert">
            Nu am putut încărca catalogul: {error}
          </div>
        ) : (
          <>
            <PiesaList
              piese={vizibile}
              estePropriu={estePropriu}
              onToggle={handleToggle}
              onDelete={setDeSters}
            />

            {totalPagini > 1 && (
              <nav className={styles.pagination} aria-label="Pagini catalog">
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => schimbaPagina(paginaCurenta - 1)}
                  disabled={paginaCurenta === 1}
                  aria-label="Pagina anterioară"
                >
                  ‹
                </button>
                {paginiVizibile(paginaCurenta, totalPagini).map((n) =>
                  typeof n === "string" ? (
                    <span key={n} className={styles.gap} aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      className={`${styles.pageBtn} ${n === paginaCurenta ? styles.pageOn : ""}`}
                      onClick={() => schimbaPagina(n)}
                      aria-current={n === paginaCurenta ? "page" : undefined}
                    >
                      {n}
                    </button>
                  )
                )}
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => schimbaPagina(paginaCurenta + 1)}
                  disabled={paginaCurenta === totalPagini}
                  aria-label="Pagina următoare"
                >
                  ›
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {/* Filtrele pe telefon */}
      <Modal open={filtreDeschise} onClose={() => setFiltreDeschise(false)} title="Filtre">
        {filtreDeschise && sidebar}
      </Modal>

      {/* Formularul de adăugare: mereu în pagină pentru admin (ascuns până la deschidere) */}
      {isAdmin && (
        <Modal open={adaugaDeschis} onClose={() => setAdaugaDeschis(false)} title="Adaugă piesă nouă" keepMounted>
          <PiesaForm categorii={categorii} furnizori={furnizori} onSubmit={handleAdd} arataStatus />
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(deSters)}
        title="Ștergi piesa?"
        message={deSters ? `Sigur ștergi „${deSters.titlu}” din catalog? Acțiunea nu poate fi anulată.` : ""}
        onConfirm={confirmaStergere}
        onCancel={() => setDeSters(null)}
        busy={seSterge}
      />
    </div>
  );
}
