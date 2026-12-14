import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{ maxWidth: "560px", margin: "56px auto", padding: "0 24px" }}>
      <section
        className="panel"
        data-testid="not-found"
        style={{ textAlign: "center", padding: "44px 32px" }}
      >
        <div className="ep-eyebrow" style={{ justifyContent: "center" }}>
          Eroare 404
        </div>
        <h2 style={{ fontSize: "1.65rem", margin: "4px 0 12px" }}>
          Pagina nu a fost găsită
        </h2>
        <p style={{ margin: "0 0 26px", color: "var(--ink-3)", lineHeight: "1.6" }}>
          Adresa accesată nu există sau piesa căutată a fost eliminată din catalogul VYC PROD.
        </p>
        <Link to="/" className="btn btn-violet">
          &larr; Înapoi la catalogul de piese
        </Link>
      </section>
    </div>
  );
}
