import { useState, useEffect } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import CartSidebar from "./CartSidebar.jsx";

function temaInitiala() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function navClass({ isActive }) {
  return isActive ? "top-nav-link active" : "top-nav-link";
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { totalItems, totalPrice, toggleCart } = useCart();

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
  }, [tema]);

  function handleTema() {
    setTema((prev) => (prev === "dark" ? "light" : "dark"));
  }

  return (
    <div className="site-wrapper">
      {/* 1. Bara superioară: Navigare și comutator temă */}
      <div className="top-bar no-print">
        <div className="top-bar-inner">
          <nav className="top-nav" data-testid="nav">
            <NavLink to="/" end className={navClass}>
              Catalog piese
            </NavLink>
            <NavLink to="/facturi" className={navClass}>
              Facturi &amp; Comenzi
            </NavLink>
            <NavLink to="/parteneri" className={navClass}>
              Clienți &amp; Furnizori
            </NavLink>
            <NavLink to="/despre" className={navClass}>
              Despre magazin
            </NavLink>
            <button
              type="button"
              className="top-nav-link"
              onClick={toggleCart}
              style={{ border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              Coș ({totalItems})
            </button>
          </nav>

          <div className="top-bar-actions">
            <button
              className="theme-toggle"
              onClick={handleTema}
              aria-pressed={tema === "dark"}
              title="Schimbă tema între Mod Luminos și Mod Întunecat"
            >
              {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Antetul principal: Logo VYC PROD și Coșul meu */}
      <header className="app-header no-print">
        <div className="header-container">
          <div className="header-brand">
            <Link to="/" className="brand-logo" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="brand-text">
                <h1>VYC PROD</h1>
                <span className="brand-tagline">Magazin Piese Auto &amp; Accesorii</span>
              </div>
            </Link>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="cart-widget"
              onClick={toggleCart}
              style={{ cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}
              title="Deschide coșul de cumpărături"
            >
              <div className="cart-details">
                <span className="cart-label">Coșul meu</span>
                <span className="cart-count">
                  <strong>{totalItems}</strong> {totalItems === 1 ? "produs" : "produse"} &middot; {totalPrice} RON
                </span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Conținutul paginii active (Outlet) */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* 4. Sidebar Coș de cumpărături */}
      <CartSidebar />

      {/* 5. Subsol */}
      <footer className="app-footer no-print">
        <p>Proiect Tehnologii Web &copy; 2026 - Magazin Piese Auto VYC PROD</p>
      </footer>
    </div>
  );
}
