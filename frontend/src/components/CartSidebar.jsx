import { useState, useEffect } from "react";
import { useCart } from "../context/cartContext.js";
import { ICONS_TIP } from "../constants.js";
import styles from "./CartSidebar.module.css";

export default function CartSidebar() {
  const {
    items,
    isOpen,
    totalItems,
    totalPrice,
    removeFromCart,
    updateQuantity,
    clearCart,
    closeCart,
  } = useCart();

  const [nume, setNume] = useState("");
  const [telefon, setTelefon] = useState("");
  const [adresa, setAdresa] = useState("");
  const [eroare, setEroare] = useState("");
  const [comandaConfirmata, setComandaConfirmata] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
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

  function handlePlaseazaComanda(e) {
    e.preventDefault();
    if (!nume.trim() || !telefon.trim() || !adresa.trim()) {
      setEroare("Te rugăm să completezi numele, telefonul și adresa de livrare.");
      return;
    }
    setEroare("");
    const numarComanda = `VYC-${Math.floor(1000 + Math.random() * 9000)}`;
    setComandaConfirmata({
      numar: numarComanda,
      nume: nume.trim(),
      telefon: telefon.trim(),
      adresa: adresa.trim(),
      total: totalPrice,
      produse: totalItems,
    });
    clearCart();
    setNume("");
    setTelefon("");
    setAdresa("");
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
          <h2>🛒 Coșul meu ({totalItems})</h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleClose}
            aria-label="Închide coșul"
            title="Închide coșul"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          {comandaConfirmata && items.length === 0 ? (
            <div className={styles.successBox}>
              <span className={styles.successIcon}>✅</span>
              <h3>Comanda #{comandaConfirmata.numar} a fost plasată!</h3>
              <p style={{ margin: 0, fontSize: "0.92rem" }}>
                Îți mulțumim pentru comandă. Coletele pleacă în 24-48h prin curier rapid.
              </p>
              <div className={styles.successDetails}>
                <div><strong>Client:</strong> {comandaConfirmata.nume}</div>
                <div><strong>Telefon:</strong> {comandaConfirmata.telefon}</div>
                <div><strong>Adresă:</strong> {comandaConfirmata.adresa}</div>
                <div><strong>Produse:</strong> {comandaConfirmata.produse} buc.</div>
                <div><strong>Total de plată:</strong> {comandaConfirmata.total} RON</div>
              </div>
              <button
                type="button"
                className="btn"
                onClick={handleClose}
              >
                Continuă cumpărăturile
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>🛒</span>
              <p style={{ margin: 0 }}>
                Coșul tău de cumpărături este gol. Adaugă piese din catalog pentru a plasa o comandă!
              </p>
            </div>
          ) : (
            <>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemTop}>
                      <div className={styles.itemInfo}>
                        <span className={styles.itemIcon}>
                          {ICONS_TIP[item.tip] || "🔧"}
                        </span>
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
                        🗑️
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
                        {item.pret * item.cantitate} RON
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.summary}>
                <div className={styles.summaryRow}>
                  <span>Produse ({totalItems} buc.)</span>
                  <span>{totalPrice} RON</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Transport curier (24-48h)</span>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>Gratuit</span>
                </div>
                <div className={styles.totalRow}>
                  <span>Total de plată</span>
                  <span>{totalPrice} RON</span>
                </div>
              </div>

              <form className={styles.checkoutForm} onSubmit={handlePlaseazaComanda}>
                <h3>📦 Date de livrare</h3>

                <label>
                  Nume complet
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
                  Adresă livrare
                  <input
                    type="text"
                    value={adresa}
                    onChange={(e) => setAdresa(e.target.value)}
                    placeholder="Ex: Str. Principala nr. 10, București"
                  />
                </label>

                {eroare && <p className="error" style={{ margin: 0 }}>{eroare}</p>}

                <div className={styles.actions}>
                  <button type="submit" className="btn">
                    ✅ Plasează comanda ({totalPrice} RON)
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearCart}
                  >
                    🗑️ Golește coșul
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
