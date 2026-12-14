import { useEffect, useMemo, useState } from "react";
import PiesaList from "../../components/PiesaList.jsx";
import PiesaForm from "../../components/PiesaForm.jsx";
import Modal from "../../components/ui/Modal.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { createPiesa, deletePiesa, fetchCategorii, fetchFurnizori, fetchPiese, updatePiesa } from "../../api.js";
import { formatVehicul } from "../../constants.js";
import { useToast } from "../../context/ToastContext.jsx";
import styles from "./gestiune.module.css";

const PE_PAGINA = 20;

export default function PieseleMelePage() {
  const { showToast } = useToast();
  const [piese, setPiese] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [furnizori, setFurnizori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cautare, setCautare] = useState("");
  const [paginaStare, setPaginaStare] = useState({ q: "", n: 1 });

  const [adauga, setAdauga] = useState(false);
  const [deEditat, setDeEditat] = useState(null);
  const [deSters, setDeSters] = useState(null);
  const [seSterge, setSeSterge] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchPiese(), fetchCategorii(), fetchFurnizori()])
      .then(([p, c, f]) => {
        if (ignore) return;
        setPiese(p);
        setCategorii(c);
        setFurnizori(f);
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

  const q = cautare.trim().toLowerCase();
  const filtrate = useMemo(
    () =>
      [...piese]
        .sort((a, b) => b.id - a.id)
        .filter((p) => {
          if (!q) return true;
          return [p.titlu, `ap-00${p.id}`, formatVehicul(p.marca, p.model)].filter(Boolean).join(" ").toLowerCase().includes(q);
        }),
    [piese, q]
  );

  const pagina = paginaStare.q === q ? paginaStare.n : 1;
  const totalPagini = Math.max(1, Math.ceil(filtrate.length / PE_PAGINA));
  const paginaCurenta = Math.min(pagina, totalPagini);
  const vizibile = filtrate.slice((paginaCurenta - 1) * PE_PAGINA, paginaCurenta * PE_PAGINA);

  async function handleAdd(piesa) {
    const creat = await createPiesa(piesa);
    setPiese((prev) => [creat, ...prev]);
    setAdauga(false);
    showToast(`Piesa „${creat.titlu}” a fost adăugată`, "success");
  }

  async function handleEdit(modificari) {
    const actualizat = await updatePiesa(deEditat.id, modificari);
    setPiese((prev) => prev.map((p) => (p.id === actualizat.id ? { ...p, ...actualizat } : p)));
    setDeEditat(null);
    showToast("Modificările au fost salvate", "success");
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

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Piesele mele</h1>
          <p>{loading ? "Se încarcă..." : `${piese.length} piese adăugate de tine`}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdauga(true)}>
          + Adaugă piesă
        </button>
      </div>

      <div className={styles.toolbar}>
        <label className="sr-only" htmlFor="cauta-piesele-mele">
          Caută în piesele mele
        </label>
        <input
          id="cauta-piesele-mele"
          className="input"
          type="search"
          placeholder="Caută după nume, cod sau mașină..."
          value={cautare}
          onChange={(e) => setCautare(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="info">Se încarcă piesele...</p>
      ) : error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : (
        <>
          <PiesaList
            piese={vizibile}
            estePropriu={() => true}
            onToggle={handleToggle}
            onDelete={setDeSters}
            onEdit={setDeEditat}
            mesajGol={q ? "Nicio piesă nu se potrivește căutării." : "Nu ai adăugat încă nicio piesă."}
          />
          <Pagination
            pagina={paginaCurenta}
            totalPagini={totalPagini}
            onChange={(n) => {
              setPaginaStare({ q, n });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}

      <Modal open={adauga} onClose={() => setAdauga(false)} title="Adaugă piesă nouă">
        <PiesaForm categorii={categorii} furnizori={furnizori} onSubmit={handleAdd} arataStatus />
      </Modal>

      <Modal open={Boolean(deEditat)} onClose={() => setDeEditat(null)} title="Editează piesa">
        {deEditat && (
          <PiesaForm
            key={deEditat.id}
            categorii={categorii}
            furnizori={furnizori}
            initial={deEditat}
            onSubmit={handleEdit}
            submitLabel="Salvează modificările"
            resetDupaSalvare={false}
            arataStatus
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deSters)}
        title="Ștergi piesa?"
        message={deSters ? `Sigur ștergi „${deSters.titlu}” din catalog? Acțiunea nu poate fi anulată.` : ""}
        onConfirm={confirmaStergere}
        onCancel={() => setDeSters(null)}
        busy={seSterge}
      />
    </>
  );
}
