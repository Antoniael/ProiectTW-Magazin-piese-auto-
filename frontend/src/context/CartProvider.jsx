import { useState, useEffect } from "react";
import { CartContext } from "./cartContext.js";
import { useToast } from "./ToastContext.jsx";
import { getPretPiesa } from "../constants.js";

const STORAGE_KEY = "vyc_prod_cart";

function incarcaCosInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(incarcaCosInitial);
  const [isOpen, setIsOpen] = useState(false);
  const [orderVersion, setOrderVersion] = useState(0);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignoră erorile de stocare
    }
  }, [items]);

  function addToCart(piesa, cantitate = 1) {
    const pret = getPretPiesa(piesa);
    const n = Math.max(1, Math.floor(Number(cantitate) || 1));
    setItems((prev) => {
      const exista = prev.find((item) => item.id === piesa.id);
      if (exista) {
        return prev.map((item) =>
          item.id === piesa.id
            ? { ...item, cantitate: item.cantitate + n }
            : item
        );
      }
      return [
        ...prev,
        {
          id: piesa.id,
          titlu: piesa.titlu,
          categorie_id: piesa.categorie_id ?? null,
          tip: piesa.tip,
          pret,
          cantitate: n,
        },
      ];
    });
    setIsOpen(true);
    showToast(`„${piesa.titlu}” a fost adăugată în coș`, "success");
  }

  function removeFromCart(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function updateQuantity(id, delta) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantitate: item.cantitate + delta } : item
        )
        .filter((item) => item.cantitate > 0)
    );
  }

  function clearCart() {
    setItems([]);
  }

  function openCart() {
    setIsOpen(true);
  }

  function closeCart() {
    setIsOpen(false);
  }

  function toggleCart() {
    setIsOpen((prev) => !prev);
  }

  function notifyOrderPlaced() {
    setOrderVersion((v) => v + 1);
  }

  const totalItems = items.reduce((sum, item) => sum + item.cantitate, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.pret * item.cantitate, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        orderVersion,
        totalItems,
        totalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        openCart,
        closeCart,
        toggleCart,
        notifyOrderPlaced,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
