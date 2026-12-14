import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import styles from "./GestiuneLayout.module.css";

const MENIU = [
  { to: "/gestiune", label: "Panou", end: true, icon: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-3H4z" },
  { to: "/gestiune/piese", label: "Piesele mele", icon: "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" },
  { to: "/gestiune/facturi", label: "Facturi", icon: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8" },
  { to: "/gestiune/clienti", label: "Clienți", icon: "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8" },
  { to: "/gestiune/furnizori", label: "Furnizori", icon: "M1 4h14v12H1zM15 9h4l3 3v4h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4" },
  { to: "/gestiune/jurnal", label: "Jurnal", icon: "M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18" },
];

// Zona de gestiune: meniu fix în stânga, conținutul paginii în dreapta
export default function GestiuneLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={styles.shell}>
      <aside className={`${styles.side} no-print`}>
        <Link to="/" className={styles.brand} aria-label="VYC PROD — magazin">
          <span className={styles.mark} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3" />
            </svg>
          </span>
          <span>
            VYC<span className={styles.brandAccent}>PROD</span>
            <small>Gestiune</small>
          </span>
        </Link>

        <nav className={styles.menu} aria-label="Meniu gestiune">
          {MENIU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={m.icon} />
              </svg>
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.bottom}>
          <div className={styles.user}>
            <span className={styles.avatar} aria-hidden="true">
              {(user?.nume ?? "?").charAt(0).toUpperCase()}
            </span>
            <span>
              <strong>{user?.nume}</strong>
              <small>Administrator</small>
            </span>
          </div>
          <Link to="/" className={styles.back}>
            ← Înapoi la magazin
          </Link>
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            Ieși din cont
          </button>
        </div>
      </aside>

      <main className={styles.main} id="continut">
        <Outlet />
      </main>
    </div>
  );
}
