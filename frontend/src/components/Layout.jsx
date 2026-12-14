import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useMasina } from "../lib/masina.js";
import CartSidebar from "./CartSidebar.jsx";
import styles from "./Layout.module.css";

function temaInitiala() {
  try {
    const saved = localStorage.getItem("color-scheme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignoră erorile de stocare
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function navClass({ isActive }) {
  return isActive ? `${styles.navLink} ${styles.navActive}` : styles.navLink;
}

const formatLei = (n) => `${Math.round(n).toLocaleString("ro-RO")} lei`;

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { totalItems, totalPrice, toggleCart } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const { eticheta: masinaEticheta, seteazaMasina } = useMasina();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);
  const [meniuCont, setMeniuCont] = useState(false);
  const contRef = useRef(null);

  const peCatalog = location.pathname === "/";
  const urlQuery = searchParams.get("q") ?? "";
  const [draftQuery, setDraftQuery] = useState("");
  const headerQuery = peCatalog ? urlQuery : draftQuery;

  // Scurtătura „/” pune focusul în căutare
  useEffect(() => {
    function onKeyDown(e) {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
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

  // Închide meniul „Contul meu” la click în afară sau Esc
  useEffect(() => {
    if (!meniuCont) return undefined;
    function onClick(e) {
      if (!contRef.current?.contains(e.target)) setMeniuCont(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setMeniuCont(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [meniuCont]);

  function handleTema() {
    setTema((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      const sistem = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      try {
        if (next === sistem) localStorage.removeItem("color-scheme");
        else localStorage.setItem("color-scheme", next);
      } catch {
        // ignoră erorile de stocare
      }
      return next;
    });
  }

  function handleLogout() {
    setMeniuCont(false);
    logout();
    navigate("/");
  }

  function handleSearchChange(val) {
    if (peCatalog) {
      setSearchParams(val.trim() ? { q: val } : {}, { replace: true });
    } else {
      setDraftQuery(val);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = headerQuery.trim();
    if (!peCatalog) {
      setDraftQuery("");
      navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
    }
  }

  const initiale = user?.nume
    ? user.nume.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()
    : "";

  return (
    <div className="site-wrapper">
      <a href="#continut" className={styles.skip}>
        Sari la conținut
      </a>

      <header className={`${styles.header} no-print`}>
        {/* Bara 1: logo, căutare, mașina, cont, temă, coș */}
        <div className={styles.bar1}>
          <div className={`container ${styles.bar1Inner}`}>
            <Link to="/" className={styles.brand} aria-label="VYC PROD — pagina principală">
              <span className={styles.brandMark} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3" />
                </svg>
              </span>
              <span className={styles.brandName}>
                VYC<span>PROD</span>
              </span>
            </Link>

            <form className={styles.search} onSubmit={handleSearchSubmit} role="search">
              <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <path d="m20.5 20.5-4.2-4.2" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={headerQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Caută piesă, cod sau mașină…"
                aria-label="Caută în catalogul de piese"
              />
              {!headerQuery && (
                <kbd className={styles.kbd} title="Apasă / pentru căutare rapidă">
                  /
                </kbd>
              )}
            </form>

            <div className={styles.actions}>
              {masinaEticheta && (
                <span className={styles.car} title="Mașina aleasă pentru compatibilitate">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 17h14M6 17l1.5-5.5A2 2 0 0 1 9.4 10h5.2a2 2 0 0 1 1.9 1.5L18 17" />
                    <circle cx="8" cy="17.5" r="1.5" />
                    <circle cx="16" cy="17.5" r="1.5" />
                  </svg>
                  <span className={styles.carText}>
                    <small>Mașina ta</small>
                    {masinaEticheta}
                  </span>
                  <button type="button" className={styles.carClear} onClick={() => seteazaMasina(null)} aria-label="Șterge mașina aleasă">
                    ×
                  </button>
                </span>
              )}

              <button
                type="button"
                className={styles.iconBtn}
                onClick={handleTema}
                aria-pressed={tema === "dark"}
                aria-label={tema === "dark" ? "Treci la modul luminos" : "Treci la modul întunecat"}
                title={tema === "dark" ? "Mod luminos" : "Mod întunecat"}
              >
                {tema === "dark" ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                  </svg>
                )}
              </button>

              {user ? (
                <div className={styles.account} ref={contRef}>
                  <button
                    type="button"
                    className={styles.accountBtn}
                    onClick={() => setMeniuCont((v) => !v)}
                    aria-expanded={meniuCont}
                    aria-haspopup="true"
                  >
                    <span className={styles.avatar} aria-hidden="true">
                      {initiale}
                    </span>
                    <span className={styles.accountLabel}>Contul meu</span>
                  </button>
                  <div className={styles.accountMenu} hidden={!meniuCont}>
                    <div className={styles.accountWho}>
                      <strong>{user.nume}</strong>
                      <span>{user.email}</span>
                      <span className="badge">{isAdmin ? "Administrator" : "Client"}</span>
                    </div>
                    {isAdmin && (
                      <Link to="/gestiune" className={styles.accountItem} onClick={() => setMeniuCont(false)}>
                        Gestiune
                      </Link>
                    )}
                    <button type="button" className={styles.accountItem} onClick={handleLogout} data-testid="logout">
                      Ieșire
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" state={{ from: location }} className={styles.loginLink}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                  </svg>
                  <span>Autentificare</span>
                </Link>
              )}

              <button type="button" className={styles.cartBtn} onClick={toggleCart} aria-label={`Coșul de cumpărături: ${totalItems} produse`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="20" r="1.4" />
                  <circle cx="18" cy="20" r="1.4" />
                  <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6" />
                </svg>
                <span className={styles.cartCount}>{totalItems}</span>
                <span className={styles.cartTotal}>{formatLei(totalPrice)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bara 2: link-urile magazinului */}
        <div className={styles.bar2}>
          <div className="container">
            <nav className={styles.nav} data-testid="nav" aria-label="Navigare principală">
              <NavLink to="/" end className={navClass}>
                Catalog
              </NavLink>
              <NavLink to="/despre" className={navClass}>
                Despre
              </NavLink>
              {isAdmin && (
                <NavLink to="/gestiune" className={navClass}>
                  Gestiune
                </NavLink>
              )}
              {!user && (
                <NavLink to="/register" className={navClass}>
                  Cont nou
                </NavLink>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main id="continut" className={styles.main}>
        <Outlet />
      </main>

      <CartSidebar />

      <footer className={`${styles.footer} no-print`}>
        <div className={`container ${styles.footerInner}`}>
          <span>
            <strong>VYC PROD</strong> © 2026
          </span>
          <span className={styles.footerLinks}>
            <Link to="/">Catalog</Link>
            <Link to="/despre">Despre</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
