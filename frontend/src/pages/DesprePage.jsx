import { Link } from "react-router-dom";

export default function DesprePage() {
  return (
    <div style={{ maxWidth: "960px", margin: "32px auto 48px", padding: "0 24px" }}>
      <section className="panel">
        <div className="ep-eyebrow">Despre platformă</div>
        <h1 style={{ fontSize: "1.75rem", margin: "0 0 8px" }}>
          VYC PROD — Magazin Piese Auto &amp; Gestiune Stoc
        </h1>
        <p style={{ color: "var(--ink-3)", fontSize: "0.95rem", margin: "0 0 22px" }}>
          Platformă completă de e-commerce și gestiune pentru piese auto originale și aftermarket.
        </p>

        <div className="ep-dim-line" aria-hidden="true" style={{ marginBottom: "22px" }} />

        <p style={{ lineHeight: "1.7", fontSize: "0.95rem", color: "var(--ink-2)" }}>
          <strong>VYC PROD</strong> oferă o interfață rapidă de căutare, configurare pe vehicul și comandă a pieselor auto, acoperind sistemele esențiale: frânare, motor, suspensie &amp; direcție și caroserie &amp; iluminare — cu stoc sincronizat în timp real cu baza de date.
        </p>

        <h3 style={{ marginTop: "26px", marginBottom: "12px" }}>
          Avantajele platformei
        </h3>
        <ul style={{ paddingLeft: "20px", lineHeight: "1.85", color: "var(--ink-2)" }}>
          <li>
            <strong>Livrare în 24–48h:</strong> Piesele aflate în stoc sunt expediate rapid în toată țara.
          </li>
          <li>
            <strong>Verificare serie de șasiu (VIN):</strong> Compatibilitate verificată pentru Dacia, Renault, Volkswagen, Ford, BMW și alte mărci.
          </li>
          <li>
            <strong>Facturare integrată:</strong> Coș de cumpărături tip sidebar cu emitere directă de facturi și actualizare automată a stocului.
          </li>
        </ul>

        <h3 style={{ marginTop: "26px", marginBottom: "12px" }}>
          Arhitectura tehnologică
        </h3>
        <ul style={{ paddingLeft: "20px", lineHeight: "1.85", color: "var(--ink-2)" }}>
          <li><strong>Frontend:</strong> React 19, Vite, React Router v7, CSS modern cu Dark &amp; Light Mode.</li>
          <li><strong>Backend:</strong> Node.js + Express REST API cu autentificare JWT.</li>
          <li><strong>Bază de date:</strong> MariaDB (produse, categorii, furnizori, clienți, facturi, comenzi, jurnal activitate).</li>
          <li><strong>Containere:</strong> Docker &amp; Docker Compose (Nginx + Express + MariaDB).</li>
        </ul>

        <div style={{ marginTop: "28px", paddingTop: "20px", borderTop: "1px solid var(--line)" }}>
          <Link to="/" className="btn">
            &larr; Înapoi la catalogul de piese
          </Link>
        </div>
      </section>
    </div>
  );
}
