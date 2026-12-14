import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import PiesaForm from "../components/PiesaForm.jsx";
import RecentViewed from "../components/RecentViewed.jsx";
import Modal from "../components/ui/Modal.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import CategoryIcon from "../components/ui/CategoryIcon.jsx";
import { deletePiesa, fetchCategorii, fetchFurnizori, fetchPiesa, updatePiesa } from "../api.js";
import { ETICHETA_CATEGORIE, getPretPiesa, formatVehicul } from "../constants.js";
import { stareStoc, formatPret } from "../lib/piesa.js";
import { CHEIE_RECENTE, citesteJson, scrieJson } from "../lib/storage.js";
import { adaugaRecent } from "../lib/recente.js";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./PiesaDetaliuPage.module.css";

export default function PiesaDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { user, isAdmin } = useAuth();

  const [stare, setStare] = useState({ id: null, piesa: null, error: null });
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [cantitate, setCantitate] = useState(1);
  const [editare, setEditare] = useState(false);
  const [confirmare, setConfirmare] = useState(false);
  const [seSterge, setSeSterge] = useState(false);

  // Rezultatul ține minte pentru ce id a fost încărcat: la schimbarea id-ului apare din nou „Se încarcă”
  const loading = stare.id !== id;
  const piesa = loading ? null : stare.piesa;
  const error = loading ? null : stare.error;
  const estePropriu = Boolean(piesa && isAdmin && piesa.user_id === user?.id);

  useEffect(() => {
    let ignore = false;
    fetchPiesa(id)
      .then((date) => {
        if (ignore) return;
        setStare({ id, piesa: date, error: null });
        setCantitate(1);
        scrieJson(CHEIE_RECENTE, adaugaRecent(citesteJson(CHEIE_RECENTE, []), date));
      })
      .catch((err) => {
        if (!ignore) setStare({ id, piesa: null, error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  // Datele pentru formularul de editare: doar pentru proprietarul admin
  useEffect(() => {
    if (!estePropriu) return undefined;
    let ignore = false;
    Promise.all([fetchCategorii(), fetchFurnizori()])
      .then(([c, f]) => {
        if (!ignore) {
          setCategorii(c);
          setFurnizori(f);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [estePropriu]);

  async function handleSave(modificari) {
    const actualizat = await updatePiesa(piesa.id, modificari);
    setStare((s) => ({ ...s, piesa: { ...s.piesa, ...actualizat } }));
    setEditare(false);
    showToast("Modificările au fost salvate", "success");
  }

  async function handleDelete() {
    setSeSterge(true);
    try {
      await deletePiesa(piesa.id);
      showToast(`„${piesa.titlu}” a fost ștearsă`, "info");
      navigate("/");
    } catch (err) {
      showToast(err.message, "error");
      setSeSterge(false);
      setConfirmare(false);
    }
  }

  if (loading) {
    return (
      <div className={`container ${styles.page}`}>
        <p className="info" data-testid="loading">
          Se încarcă detaliile piesei...
        </p>
      </div>
    );
  }

  if (error || !piesa) {
    return (
      <div className={`container ${styles.page}`}>
        <div className="error" data-testid="error" role="alert">
          <p>Nu am găsit această piesă: {error}</p>
          <Link to="/" className="btn btn-ghost">
            ← Înapoi la catalog
          </Link>
        </div>
      </div>
    );
  }

  const pret = getPretPiesa(piesa);
  const stoc = stareStoc(piesa);
  const vehicul = formatVehicul(piesa.marca, piesa.model);
  const categorie = piesa.categorie_nume || ETICHETA_CATEGORIE[piesa.categorie_id];
  const maxCantitate = Math.max(1, piesa.stocCantitate || 1);

  const specificatii = [
    ["Cod piesă", <span className="code" key="c">AP-00{piesa.id}</span>],
    ["Categorie", categorie ?? "—"],
    ["Furnizor", piesa.furnizor_nume ?? "—"],
    ["Compatibilitate", vehicul ?? "Universală"],
    ["Stoc", `${piesa.stocCantitate ?? 0} buc.`],
    ["Descriere", piesa.descriere ?? "—"],
  ];

  return (
    <div className={`container ${styles.page}`} data-testid="detail">
      <nav className={styles.crumbs} aria-label="Navigare">
        <Link to="/">← Înapoi la catalog</Link>
        {categorie && (
          <>
            <span aria-hidden="true">/</span>
            <span>{categorie}</span>
          </>
        )}
      </nav>

      <div className={`${styles.top} ${!piesa.inStoc ? "done" : ""}`}>
        <div className={styles.visual}>
          <CategoryIcon categorieId={piesa.categorie_id} size="lg" />
        </div>

        <div className={styles.summary}>
          <h1 className={styles.title} data-testid="detail-title">
            {piesa.titlu}
          </h1>
          <p className={styles.meta}>
            {vehicul ? <span className={styles.car}>Pentru {vehicul}</span> : <span>Piesă universală</span>}
            <span className="code">AP-00{piesa.id}</span>
          </p>

          <div className={styles.buyBox}>
            <div className={styles.priceRow}>
              <strong className={styles.price}>{formatPret(pret)}</strong>
              <span className={styles.vat}>TVA inclus</span>
            </div>
            <p className={styles.stockLine}>
              <span className={`stock ${stoc.cls}`}>{stoc.text}</span>
              <span>{stoc.detaliu}</span>
            </p>

            <div className={styles.buyRow}>
              <div className={styles.qty} role="group" aria-label="Cantitate">
                <button type="button" onClick={() => setCantitate((c) => Math.max(1, c - 1))} disabled={cantitate <= 1} aria-label="Scade cantitatea">
                  −
                </button>
                <output aria-live="polite">{cantitate}</output>
                <button
                  type="button"
                  onClick={() => setCantitate((c) => Math.min(maxCantitate, c + 1))}
                  disabled={cantitate >= maxCantitate}
                  aria-label="Crește cantitatea"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => addToCart(piesa, cantitate)}
                disabled={!piesa.inStoc}
              >
                {piesa.inStoc ? "Adaugă în coș" : "Indisponibil"}
              </button>
            </div>
          </div>

          {estePropriu && (
            <div className={styles.adminRow}>
              <span className="badge">Piesa ta</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditare(true)} data-testid="detail-edit">
                Editează
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmare(true)} data-testid="detail-delete">
                Șterge
              </button>
            </div>
          )}
        </div>
      </div>

      <section className={styles.specs} aria-labelledby="titlu-spec">
        <h2 id="titlu-spec">Specificații</h2>
        <dl>
          {specificatii.map(([eticheta, valoare]) => (
            <div key={eticheta} className={styles.specRow}>
              <dt>{eticheta}</dt>
              <dd>{valoare}</dd>
            </div>
          ))}
        </dl>
      </section>

      <RecentViewed excludeId={piesa.id} />

      {estePropriu && (
        <>
          <Modal open={editare} onClose={() => setEditare(false)} title="Editează piesa" keepMounted>
            <PiesaForm
              key={`${piesa.id}-${editare}`}
              categorii={categorii}
              furnizori={furnizori}
              initial={piesa}
              onSubmit={handleSave}
              submitLabel="Salvează modificările"
              resetDupaSalvare={false}
              arataStatus
            />
          </Modal>
          <ConfirmDialog
            open={confirmare}
            title="Ștergi piesa?"
            message={`Sigur ștergi „${piesa.titlu}” din catalog? Acțiunea nu poate fi anulată.`}
            onConfirm={handleDelete}
            onCancel={() => setConfirmare(false)}
            busy={seSterge}
          />
        </>
      )}
    </div>
  );
}
