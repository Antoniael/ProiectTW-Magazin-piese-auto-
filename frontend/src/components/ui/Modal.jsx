import { useEffect, useId, useRef } from "react";
import styles from "./Modal.module.css";

const FOCUSABILE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Fereastră peste pagină, accesibilă: Esc închide, focusul intră în fereastră
// la deschidere, rămâne prins în ea și revine la elementul de dinainte.
// Cu `keepMounted`, conținutul rămâne în DOM (ascuns) cât fereastra e închisă —
// astfel formularul de adăugare există pe pagină pentru verificarea S7.
export default function Modal({ open, onClose, title, keepMounted = false, size = "md", children }) {
  const titluId = useId();
  const panouRef = useRef(null);
  const focusAnterior = useRef(null);
  // Ultima funcție de închidere, ținută separat: efectul de focus rulează doar la deschidere/închidere,
  // nu la fiecare randare a paginii părinte (altfel focusul ar sări înapoi pe primul câmp)
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    focusAnterior.current = document.activeElement;
    const panou = panouRef.current;
    const primul = panou?.querySelector(FOCUSABILE);
    (primul ?? panou)?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== "Tab" || !panou) return;
      const elemente = [...panou.querySelectorAll(FOCUSABILE)];
      if (elemente.length === 0) return;
      const prim = elemente[0];
      const ultim = elemente[elemente.length - 1];
      if (e.shiftKey && document.activeElement === prim) {
        e.preventDefault();
        ultim.focus();
      } else if (!e.shiftKey && document.activeElement === ultim) {
        e.preventDefault();
        prim.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      focusAnterior.current?.focus?.();
    };
  }, [open]);

  if (!open && !keepMounted) return null;

  return (
    <div className={styles.backdrop} hidden={!open} onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={panouRef}
        className={`${styles.panel} ${styles[size] ?? ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titluId}
        tabIndex={-1}
      >
        <div className={styles.header}>
          <h2 id={titluId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Închide fereastra">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
