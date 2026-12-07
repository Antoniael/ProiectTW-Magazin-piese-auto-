import { useState, useEffect } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import { useAuth } from "../auth/AuthContext.jsx";
import CartSidebar from "./CartSidebar.jsx";

function temaInitiala() {
  try {
    const saved = localStorage.getItem("color-scheme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function navClass({ isActive }) {
  return isActive ? "minimal-nav-link active" : "minimal-nav-link";
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { totalItems, totalPrice, toggleCart } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = tema;
  }, [tema]);

  useEffect(() => {
    function onStorage(e) {
      if (e.key === "color-scheme") {
        setTema(
          e.newValue === "light" || e.newValue === "dark"
            ? e.newValue
            : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
        );
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleTema() {
    setTema((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      const systemPref = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      try {
        if (next === systemPref) {
          localStorage.removeItem("color-scheme");
        } else {
          localStorage.setItem("color-scheme", next);
        }
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="site-wrapper">
      {/* Antet minimalist pe un singur rând */}
      <header className="minimal-header no-print">
        <div className="minimal-header-inner">
          <div className="minimal-brand-group">
            <Link to="/" className="minimal-brand">
              <span className="minimal-brand-name">VYC PROD</span>
              <span className="minimal-brand-tag">Piese Auto</span>
            </Link>

            <nav className="minimal-nav" data-testid="nav">
              {user && (
                <>
                  <NavLink to="/" end className={navClass}>
                    Catalog piese
                  </NavLink>
                  <NavLink to="/facturi" className={navClass}>
                    Facturi &amp; Comenzi
                  </NavLink>
                  <NavLink to="/parteneri" className={navClass}>
                    Clienți &amp; Furnizori
                  </NavLink>
                </>
              )}
              <NavLink to="/despre" className={navClass}>
                Despre
              </NavLink>
              {!user && (
                <>
                  <NavLink to="/login" className={navClass}>
                    Autentificare
                  </NavLink>
                  <NavLink to="/register" className={navClass}>
                    Cont nou
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          <div className="minimal-actions">
            {user && (
              <>
                <span className="minimal-user">{user.nume}</span>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={handleLogout}
                  data-testid="logout"
                >
                  Ieșire
                </button>
                <button
                  type="button"
                  className="btn btn-contrast btn-sm"
                  onClick={toggleCart}
                  title="Deschide coșul de cumpărături"
                >
                  Coș ({totalItems}) &middot; {Math.round(totalPrice)} RON
                </button>
              </>
            )}

            <button
              type="button"
              className="btn-ghost-sm"
              onClick={handleTema}
              aria-pressed={tema === "dark"}
              title="Schimbă tema între Mod Luminos și Mod Întunecat"
            >
              {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
            </button>
          </div>
        </div>
      </header>

      {/* Conținutul paginii active (Outlet) */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Sidebar Coș de cumpărături */}
      {user && <CartSidebar />}

      {/* Subsol */}
      <footer className="app-footer no-print">
        <p>Proiect Tehnologii Web &copy; 2026 - Magazin Piese Auto VYC PROD</p>
      </footer>
    </div>
  );
}
