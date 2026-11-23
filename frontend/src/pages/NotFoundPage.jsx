import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{ maxWidth: "600px", margin: "48px auto", padding: "0 20px" }}>
      <section
        className="panel"
        data-testid="not-found"
        style={{ textAlign: "center", padding: "48px 32px" }}
      >
        <div style={{ fontSize: "3.5rem", marginBottom: "16px" }}>🔍</div>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "12px" }}>
          Pagina nu a fost găsită (404)
        </h2>
        <p style={{ margin: "16px 0 28px", color: "var(--muted)", lineHeight: "1.6" }}>
          Adresa accesată nu există sau piesa căutată a fost eliminată din catalogul magazinului nostru.
        </p>
        <Link to="/" className="btn">
          &larr; Înapoi la catalogul de piese
        </Link>
      </section>
    </div>
  );
}
