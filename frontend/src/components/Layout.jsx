import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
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
  return isActive ? "ep-nav-link active" : "ep-nav-link";
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { totalItems, totalPrice, toggleCart } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  const urlQuery = searchParams.get("q") ?? "";
  const [draftQuery, setDraftQuery] = useState("");
  const headerQuery = location.pathname === "/" ? urlQuery : draftQuery;

  // Shortcut `/` pentru focus rapid în bara de căutare (stil epiesa.ro)
  useEffect(() => {
    function onKeyDown(e) {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  function handleSearchChange(val) {
    if (location.pathname === "/") {
      if (val.trim()) {
        setSearchParams({ q: val }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
    } else {
      setDraftQuery(val);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = headerQuery.trim();
    if (location.pathname !== "/") {
      setDraftQuery("");
      navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
    } else if (q) {
      setSearchParams({ q }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  const initials = user?.nume
    ? user.nume
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="site-wrapper">
      {/* Nivel 1: Bară utilitară superioară */}
      <div className="ep-utility-bar no-print">
        <div className="ep-utility-inner">
          <div className="ep-utility-left">
            <span className="ep-utility-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <path d="M16 8h4l3 3v5h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              Livrare rapidă 24–48h
            </span>
            <span className="ep-utility-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Garanție &amp; Retur 14 zile
            </span>
            <span className="ep-utility-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4l2.5 2.5" />
              </svg>
              Verificare compatibilitate VIN
            </span>
          </div>

          <div className="ep-utility-right">
            <span className="ep-utility-item">
              Suport: <span className="ep-utility-phone">0311.302.888</span>
            </span>
            <button
              type="button"
              className="ep-theme-btn"
              onClick={handleTema}
              aria-pressed={tema === "dark"}
              title="Schimbă tema între Mod Luminos și Mod Întunecat"
            >
              {tema === "dark" ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                  Mod luminos
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                  Mod întunecat
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Nivel 2: Bară principală sticky cu Brand, Căutare centrală și Coș */}
      <header className="ep-main-header no-print">
        <div className="ep-main-header-inner">
          <Link to="/" className="ep-brand">
            <span className="ep-brand-mark" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span className="ep-brand-text">
              <span className="ep-brand-name">
                VYC<span className="ep-brand-accent">PROD</span>
                <span className="ep-brand-dot">.ro</span>
              </span>
              <span className="ep-brand-sub">Piese Auto &amp; Gestiune</span>
            </span>
          </Link>

          {user ? (
            <form className="ep-header-search" onSubmit={handleSearchSubmit} role="search">
              <span className="ep-header-search-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                ref={searchInputRef}
                type="search"
                value={headerQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cod piesă, cod OE sau denumire (ex: plăcuțe frână, filtru)..."
                aria-label="Căutare piese auto în catalog"
              />
              {headerQuery ? (
                <button
                  type="button"
                  className="ep-search-clear"
                  onClick={() => handleSearchChange("")}
                  aria-label="Șterge căutarea"
                >
                  &times;
                </button>
              ) : (
                <span className="ep-search-kbd" title="Apasă / pentru căutare rapidă">
                  /
                </span>
              )}
              <button
                type="submit"
                className="ep-search-submit"
                aria-label="Caută"
                title="Caută în catalog"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </form>
          ) : (
            <div />
          )}

          <div className="ep-header-actions">
            {user ? (
              <>
                <span className="ep-user-pill" title={`Autentificat ca ${user.nume}`}>
                  <span className="ep-user-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span>{user.nume}</span>
                </span>
                <button
                  type="button"
                  className="ep-logout-btn"
                  onClick={handleLogout}
                  data-testid="logout"
                >
                  Ieșire
                </button>
                <button
                  type="button"
                  className="ep-cart-btn"
                  onClick={toggleCart}
                  title="Deschide coșul de cumpărături"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <span className="ep-cart-badge">{totalItems}</span>
                  <span className="ep-cart-total">{Math.round(totalPrice)} RON</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Autentificare
                </Link>
                <Link to="/register" className="btn btn-violet btn-sm">
                  Cont nou
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Nivel 3: Bară rapidă de navigare */}
      <div className="ep-subnav no-print">
        <div className="ep-subnav-inner">
          <nav className="ep-nav" data-testid="nav">
            {user && (
              <>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    isActive ? "ep-nav-pill active" : "ep-nav-pill"
                  }
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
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

          <div className="ep-subnav-meta">
            <span className="ep-live-dot">Stoc live MariaDB</span>
          </div>
        </div>
      </div>

      {/* Conținutul paginii active */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Sidebar Coș de cumpărături */}
      {user && <CartSidebar />}

      {/* Subsol */}
      <footer className="app-footer no-print">
        <div className="app-footer-inner">
          <div>
            <strong>VYC PROD</strong> &middot; Magazin Piese Auto &amp; Gestiune Stoc &copy; 2026
          </div>
          <div className="app-footer-links">
            {user && (
              <>
                <Link to="/">Catalog</Link>
                <Link to="/facturi">Facturi</Link>
                <Link to="/parteneri">Parteneri</Link>
              </>
            )}
            <Link to="/despre">Despre</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
