import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { createFactura, fetchClienti } from "../api.js";
import { formatPret } from "../lib/piesa.js";
import CategoryIcon from "./ui/CategoryIcon.jsx";
import styles from "./CartSidebar.module.css";

export default function CartSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const {
    items,
    isOpen,
    totalItems,
    totalPrice,
    removeFromCart,
    updateQuantity,
    clearCart,
    closeCart,
    notifyOrderPlaced,
  } = useCart();
  const { showToast } = useToast();
  const panelRef = useRef(null);
  // closeCart e recreată la fiecare randare a coșului; o ținem separat ca efectul de focus
  // să ruleze doar la deschidere/închidere, nu după fiecare +/−
  const closeCartRef = useRef(closeCart);
  useEffect(() => {
    closeCartRef.current = closeCart;
  }, [closeCart]);

  const [clienti, setClienti] = useState([]);
  const [clientIdSelectat, setClientIdSelectat] = useState("");
  // null = câmp neatins: se afișează valoarea din cont (date precompletate)
  const [nume, setNume] = useState(null);
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState(null);
  const [eroare, setEroare] = useState("");
  const [seTrimite, setSeTrimite] = useState(false);
  const [comandaConfirmata, setComandaConfirmata] = useState(null);

  const numeVal = nume ?? user?.nume ?? "";
  const emailVal = email ?? user?.email ?? "";

  // Lista de clienți e doar pentru administratori
  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    let ignore = false;
    fetchClienti()
      .then((data) => {
        if (!ignore) setClienti(data);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [isOpen, isAdmin]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const anterior = document.activeElement;
    panelRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setComandaConfirmata(null);
        setEroare("");
        closeCartRef.current();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      if (anterior instanceof HTMLElement) anterior.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  function handleClose() {
    setComandaConfirmata(null);
    setEroare("");
    closeCart();
  }

  function mergiLaLogin() {
    closeCart();
    navigate("/login", { state: { from: location, deschideCos: true } });
  }

  async function handlePlaseazaComanda(e) {
    e.preventDefault();
    if (!clientIdSelectat && (!numeVal.trim() || !telefon.trim())) {
      setEroare(
        isAdmin
          ? "Alege un client existent sau completează numele și telefonul."
          : "Completează numele și telefonul pentru livrare."
      );
      return;
    }

    setEroare("");
    setSeTrimite(true);
    try {
      const payload = {
        produse: items.map((item) => ({ id_produs: item.id, cantitate: item.cantitate })),
      };
      if (clientIdSelectat) {
        payload.id_client = Number(clientIdSelectat);
      } else {
        payload.client = {
          nume: numeVal.trim(),
          telefon: telefon.trim(),
          email: emailVal.trim() || null,
        };
      }

      const factura = await createFactura(payload);
      notifyOrderPlaced();
      showToast(`Comanda a fost plasată (factura #${factura.id})`, "success");
      setComandaConfirmata({
        id: factura.id,
        nume: factura.client_nume || numeVal.trim(),
        total: factura.total,
        produse: totalItems,
      });
      clearCart();
      setClientIdSelectat("");
      setNume(null);
      setTelefon("");
      setEmail(null);
    } catch (err) {
      setEroare(err.message);
    } finally {
      setSeTrimite(false);
    }
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titlu-cos"
        tabIndex={-1}
        ref={panelRef}
      >
        <header className={styles.header}>
          <h2 id="titlu-cos">
            Coșul meu <span className={styles.headCount}>{totalItems} {totalItems === 1 ? "produs" : "produse"}</span>
          </h2>
          <button type="button" className={styles.closeBtn} onClick={handleClose} aria-label="Închide coșul">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.body}>
          {comandaConfirmata && items.length === 0 ? (
            <div className={styles.success}>
              <div className={styles.successIcon} aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <h3>Mulțumim, comanda e plasată!</h3>
              <p>
                Factura <strong>#{comandaConfirmata.id}</strong> pe numele {comandaConfirmata.nume}:{" "}
                {comandaConfirmata.produse} {comandaConfirmata.produse === 1 ? "produs" : "produse"},{" "}
                <strong>{formatPret(Number(comandaConfirmata.total))}</strong>. Livrare în 24–48h.
              </p>
              <button type="button" className="btn btn-primary btn-lg btn-block" onClick={handleClose}>
                Continuă cumpărăturile
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  onClick={() => {
                    handleClose();
                    navigate("/gestiune/facturi");
                  }}
                >
                  Vezi factura în Gestiune
                </button>
              )}
            </div>
          ) : items.length === 0 ? (
            <div className={styles.empty}>
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" />
                <circle cx="10" cy="20" r="1.2" />
                <circle cx="18" cy="20" r="1.2" />
              </svg>
              <h3>Coșul e gol</h3>
              <p>Adaugă piese din catalog și le vei vedea aici.</p>
              <button type="button" className="btn btn-primary" onClick={handleClose}>
                Vezi catalogul
              </button>
            </div>
          ) : (
            <>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <CategoryIcon categorieId={item.categorie_id} size="xs" />
                    <div className={styles.itemMain}>
                      <h3 className={styles.itemTitle}>{item.titlu}</h3>
                      <span className={styles.itemUnit}>{formatPret(item.pret)} / buc.</span>
                      <div className={styles.itemBottom}>
                        <div className={styles.qty} role="group" aria-label={`Cantitate ${item.titlu}`}>
                          <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label="Scade cantitatea">
                            −
                          </button>
                          <span>{item.cantitate}</span>
                          <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label="Crește cantitatea">
                            +
                          </button>
                        </div>
                        <strong className={styles.subtotal}>{formatPret(item.pret * item.cantitate)}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Elimină ${item.titlu} din coș`}
                      title="Elimină"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>

              <div className={styles.summary}>
                <div className={styles.summaryRow}>
                  <span>Produse ({totalItems} buc.)</span>
                  <span>{formatPret(totalPrice)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Livrare prin curier</span>
                  <span className={styles.free}>Gratuită</span>
                </div>
                <div className={styles.totalRow}>
                  <span>Total</span>
                  <span>{formatPret(totalPrice)}</span>
                </div>
              </div>

              {!user ? (
                <div className={styles.loginBox}>
                  <p>Pentru a finaliza comanda trebuie să intri în cont. Coșul tău rămâne salvat.</p>
                  <button type="button" className="btn btn-primary btn-lg btn-block" onClick={mergiLaLogin}>
                    Finalizează comanda
                  </button>
                  <button type="button" className="btn-link" onClick={clearCart}>
                    Golește coșul
                  </button>
                </div>
              ) : (
                <form className={styles.checkout} onSubmit={handlePlaseazaComanda} noValidate>
                  <h3>{isAdmin ? "Date pentru factură" : "Date de livrare"}</h3>

                  {isAdmin && (
                    <label className="field">
                      <span>Client existent</span>
                      <select className="select" value={clientIdSelectat} onChange={(e) => setClientIdSelectat(e.target.value)}>
                        <option value="">Client nou (completează mai jos)</option>
                        {clienti.map((c) => (
                          <option key={c.id} value={c.id}>
                            #{c.id} · {c.nume} {c.telefon ? `(${c.telefon})` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  {!clientIdSelectat && (
                    <>
                      <label className="field">
                        <span>Nume complet</span>
                        <input className="input" type="text" value={numeVal} onChange={(e) => setNume(e.target.value)} autoComplete="name" />
                      </label>
                      <label className="field">
                        <span>Telefon</span>
                        <input
                          className="input"
                          type="tel"
                          value={telefon}
                          onChange={(e) => setTelefon(e.target.value)}
                          placeholder="Ex: 0722 123 456"
                          autoComplete="tel"
                        />
                      </label>
                      <label className="field">
                        <span>Email (opțional)</span>
                        <input className="input" type="email" value={emailVal} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                      </label>
                    </>
                  )}

                  {eroare && (
                    <p className="error" role="alert">
                      {eroare}
                    </p>
                  )}

                  <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={seTrimite}>
                    {seTrimite ? "Se plasează comanda..." : `Finalizează comanda · ${formatPret(totalPrice)}`}
                  </button>
                  <button type="button" className="btn-link" onClick={clearCart}>
                    Golește coșul
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
