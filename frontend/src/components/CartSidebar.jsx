import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import { useToast } from "../context/ToastContext.jsx";
import { createFactura, fetchClienti } from "../api.js";
import styles from "./CartSidebar.module.css";

export default function CartSidebar() {
  const navigate = useNavigate();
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

  const [clienti, setClienti] = useState([]);
  const [clientIdSelectat, setClientIdSelectat] = useState("");
  const [nume, setNume] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");
  const [eroare, setEroare] = useState("");
  const [seTrimite, setSeTrimite] = useState(false);
  const [comandaConfirmata, setComandaConfirmata] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    fetchClienti()
      .then((data) => setClienti(data))
      .catch(() => {});

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setComandaConfirmata(null);
        setEroare("");
        closeCart();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  function handleClose() {
    setComandaConfirmata(null);
    setEroare("");
    closeCart();
  }

  async function handlePlaseazaComanda(e) {
    e.preventDefault();
    if (!clientIdSelectat && (!nume.trim() || !telefon.trim())) {
      setEroare("Selectează un client existent sau completează numele și telefonul.");
      return;
    }

    setEroare("");
    setSeTrimite(true);
    try {
      const payload = {
        produse: items.map((item) => ({
          id_produs: item.id,
          cantitate: item.cantitate,
        })),
      };

      if (clientIdSelectat) {
        payload.id_client = Number(clientIdSelectat);
      } else {
        payload.client = {
          nume: nume.trim(),
          telefon: telefon.trim(),
          email: email.trim() || null,
        };
      }

      const factura = await createFactura(payload);
      notifyOrderPlaced();
      showToast(`Factura #${factura.id} a fost emisă cu succes`, "success");
      setComandaConfirmata({
        numar: `FACTURA #${factura.id}`,
        nume: factura.client_nume || nume.trim(),
        telefon: factura.client_telefon || telefon.trim(),
        total: factura.total,
        produse: totalItems,
      });
      clearCart();
      setClientIdSelectat("");
      setNume("");
      setTelefon("");
      setEmail("");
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
      role="dialog"
      aria-modal="true"
      aria-label="Coș de cumpărături"
    >
      <aside className={styles.drawer}>
        <div className={styles.header}>
          <h2>Coșul meu ({totalItems})</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleClose}
            aria-label="Închide coșul"
            title="Închide coșul"
          >
            &times;
          </button>
        </div>

        <div className={styles.body}>
          {comandaConfirmata && items.length === 0 ? (
            <div className={styles.successBox}>
              <h3>{comandaConfirmata.numar} emisă în baza de date</h3>
              <p style={{ margin: 0, fontSize: "0.92rem" }}>
                Comanda a fost înregistrată în facturi, stocul produselor a fost actualizat, iar acțiunea a fost salvată în jurnal.
              </p>
              <div className={styles.successDetails}>
                <div><strong>Client:</strong> {comandaConfirmata.nume}</div>
                {comandaConfirmata.telefon && (
                  <div><strong>Telefon:</strong> {comandaConfirmata.telefon}</div>
                )}
                <div><strong>Produse:</strong> {comandaConfirmata.produse} buc.</div>
                <div><strong>Total factură:</strong> {comandaConfirmata.total} RON</div>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  handleClose();
                  navigate("/facturi");
                }}
              >
                Vezi în Facturi &amp; Comenzi
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
              >
                Continuă cumpărăturile
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.empty}>
              <p style={{ margin: 0 }}>
                Coșul tău de cumpărături este gol. Adaugă piese din catalog pentru a emite o factură.
              </p>
            </div>
          ) : (
            <>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemTop}>
                      <div className={styles.itemInfo}>
                        <div>
                          <h4 className={styles.itemTitle}>{item.titlu}</h4>
                          <span className={styles.itemPrice}>
                            {item.pret} RON / buc.
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeFromCart(item.id)}
                        title="Elimină din coș"
                        aria-label={`Elimină ${item.titlu} din coș`}
                      >
                        Elimină
                      </button>
                    </div>

                    <div className={styles.itemBottom}>
                      <div className={styles.qtyControls}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label="Scade cantitatea"
                        >
                          −
                        </button>
                        <span className={styles.qtyVal}>{item.cantitate}</span>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label="Crește cantitatea"
                        >
                          +
                        </button>
                      </div>
                      <span className={styles.subtotal}>
                        {(item.pret * item.cantitate).toFixed(2)} RON
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.summary}>
                <div className={styles.summaryRow}>
                  <span>Produse ({totalItems} buc.)</span>
                  <span>{totalPrice.toFixed(2)} RON</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Transport curier (24-48h)</span>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>Gratuit</span>
                </div>
                <div className={styles.totalRow}>
                  <span>Total factură</span>
                  <span>{Math.round(totalPrice)} RON</span>
                </div>
              </div>

              <form className={styles.checkoutForm} onSubmit={handlePlaseazaComanda}>
                <h3>Facturare &amp; Client</h3>

                <label>
                  Alege client existent (sau adaugă unul nou)
                  <select
                    value={clientIdSelectat}
                    onChange={(e) => setClientIdSelectat(e.target.value)}
                    style={{
                      padding: "9px 12px",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      background: "var(--bg)",
                      color: "var(--text)",
                      font: "inherit",
                    }}
                  >
                    <option value="">-- Client nou --</option>
                    {clienti.map((c) => (
                      <option key={c.id} value={c.id}>
                        #{c.id} - {c.nume} {c.telefon ? `(${c.telefon})` : ""}
                      </option>
                    ))}
                  </select>
                </label>

                {!clientIdSelectat && (
                  <>
                    <label>
                      Nume complet client
                      <input
                        type="text"
                        value={nume}
                        onChange={(e) => setNume(e.target.value)}
                        placeholder="Ex: Popescu Andrei"
                      />
                    </label>

                    <label>
                      Număr de telefon
                      <input
                        type="tel"
                        value={telefon}
                        onChange={(e) => setTelefon(e.target.value)}
                        placeholder="Ex: 0722 123 456"
                      />
                    </label>

                    <label>
                      Email (opțional)
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Ex: andrei@example.ro"
                      />
                    </label>
                  </>
                )}

                {eroare && <p className="error" style={{ margin: 0 }}>{eroare}</p>}

                <div className={styles.actions}>
                  <button type="submit" className="btn btn-contrast" disabled={seTrimite}>
                    {seTrimite
                      ? "Se emite factura..."
                      : `Emite factura (${Math.round(totalPrice)} RON)`}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearCart}
                  >
                    Golește coșul
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
