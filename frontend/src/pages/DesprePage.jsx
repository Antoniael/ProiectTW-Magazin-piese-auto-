import { Link } from "react-router-dom";

export default function DesprePage() {
  return (
    <div style={{ maxWidth: "900px", margin: "36px auto", padding: "0 20px" }}>
      <section className="panel">
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
          <span style={{ fontSize: "2.5rem" }}>⚙️</span>
          <div>
            <h2 style={{ margin: 0 }}>Despre VYC PROD - Magazin Piese Auto</h2>
            <span style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              Partenerul tău de încredere pentru piese auto originale și aftermarket
            </span>
          </div>
        </div>

        <p style={{ lineHeight: "1.7", fontSize: "1rem" }}>
          <strong>VYC PROD</strong> oferă o platformă modernă și rapidă de căutare și comandă a pieselor auto, acoperind cele mai importante categorii pentru întreținerea și repararea autovehiculului tău: sisteme de frânare, componente de motor, suspensie & direcție și elemente de caroserie.
        </p>

        <h3 style={{ marginTop: "28px", marginBottom: "14px", color: "var(--text)" }}>
          Avantajele Magazinului Nostru
        </h3>
        <ul style={{ paddingLeft: "24px", lineHeight: "1.8", color: "var(--text)" }}>
          <li>
            <strong>Livrare în 24 - 48h:</strong> Produsele marcate ca fiind în stoc sunt expediate în aceeași zi prin curierat rapid în toată țara.
          </li>
          <li>
            <strong>Verificare serie de șasiu (VIN):</strong> Fiecare piesă este verificată pentru a asigura compatibilitatea perfectă cu mașina ta.
          </li>
          <li>
            <strong>Catalog complet:</strong> Piese pentru Dacia, Renault, Volkswagen, Ford, BMW și alte mărci populare.
          </li>
        </ul>

        <h3 style={{ marginTop: "28px", marginBottom: "14px", color: "var(--text)" }}>
          Arhitectura Tehnologică
        </h3>
        <p style={{ lineHeight: "1.7", color: "var(--text)" }}>
          Aplicația este dezvoltată ca un Single Page Application (SPA) folosind:
        </p>
        <ul style={{ paddingLeft: "24px", lineHeight: "1.8", color: "var(--text)" }}>
          <li><strong>React 19 & Vite:</strong> Interfață reactivă, performantă și modularizată.</li>
          <li><strong>React Router v7:</strong> Rutare declarativă pe pagini (Catalog, Detalii piesă, Despre, 404).</li>
          <li><strong>REST API (json-server):</strong> Persistență reală pentru operațiile CRUD (GET, POST, PATCH, DELETE).</li>
          <li><strong>CSS modern & temă dublă:</strong> Suport complet pentru Mod Luminos și Mod Întunecat cu design personalizat Lila / Mov.</li>
        </ul>

        <div style={{ marginTop: "32px", paddingTop: "20px", borderTop: "1px solid var(--border)" }}>
          <Link to="/" className="btn">
            &larr; Înapoi la catalogul de piese
          </Link>
        </div>
      </section>
    </div>
  );
}
