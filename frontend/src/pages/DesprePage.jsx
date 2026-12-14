import { Link } from "react-router-dom";
import styles from "./InfoPage.module.css";

const AVANTAJE = [
  ["Livrare în 24–48h", "Piesele aflate în stoc sunt expediate rapid în toată țara."],
  ["Compatibilitate verificată", "Alegi mașina o singură dată (Dacia, Renault, Volkswagen, Ford, BMW și altele) și vezi doar piesele potrivite."],
  ["Facturare integrată", "Coșul emite direct factura și actualizează automat stocul."],
];

const TEHNOLOGII = [
  ["Frontend", "React 19, Vite, React Router v7, temă luminoasă și întunecată."],
  ["Backend", "Node.js + Express, API REST cu autentificare JWT și roluri (client / administrator)."],
  ["Bază de date", "Bază de date relațională: produse, categorii, furnizori, clienți, facturi, comenzi, jurnal de activitate."],
  ["Containere", "Docker Compose (Nginx + Express + baza de date)."],
];

export default function DesprePage() {
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Despre noi</p>
        <h1>VYC PROD — piese auto și gestiune de stoc</h1>
        <p className={styles.lead}>
          Magazin online pentru piese auto originale și aftermarket, cu căutare rapidă, filtrare după mașină și comandă
          directă. Acoperim sistemele esențiale: frânare, filtre, motor, suspensie, iluminare și baterii, cu stocul
          sincronizat în timp real.
        </p>
      </header>

      <section aria-labelledby="titlu-avantaje">
        <h2 id="titlu-avantaje" className={styles.h2}>
          De ce VYC PROD
        </h2>
        <ul className={styles.cards}>
          {AVANTAJE.map(([titlu, text]) => (
            <li key={titlu} className={styles.card}>
              <h3>{titlu}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titlu-tehnologii" className={`panel ${styles.tech}`}>
        <h2 id="titlu-tehnologii" className={styles.h2}>
          Cum e construit
        </h2>
        <dl>
          {TEHNOLOGII.map(([eticheta, text]) => (
            <div key={eticheta} className={styles.techRow}>
              <dt>{eticheta}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Link to="/" className="btn btn-primary btn-lg">
        ← Înapoi la catalog
      </Link>
    </div>
  );
}
