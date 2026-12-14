import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCart } from "../context/cartContext.js";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const { openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  // Pagina de unde a venit utilizatorul (ex. coșul de pe o pagină de piesă)
  const from = location.state?.from;
  const destinatie = from ? `${from.pathname}${from.search ?? ""}` : "/";
  const deschideCos = Boolean(location.state?.deschideCos);

  if (user && !trimite) return <Navigate to={destinatie} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează email-ul și parola.");
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
      // Coșul (salvat în browser) se redeschide ca utilizatorul să finalizeze comanda
      if (deschideCos) openCart();
    } catch (err) {
      setEroare(err.message);
      setTrimite(false);
    }
  }

  return (
    <>
      <h1 className={styles.title}>Bine ai revenit</h1>
      <p className={styles.sub}>
        {deschideCos ? "Intră în cont ca să finalizezi comanda. Coșul tău te așteaptă." : "Intră în contul tău VYC PROD."}
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="nume@exemplu.ro"
            data-testid="login-email"
          />
        </label>
        <label className="field">
          <span>Parolă</span>
          <input
            className="input"
            type="password"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            autoComplete="current-password"
            data-testid="login-password"
          />
        </label>

        {eroare && (
          <p className="error" role="alert" data-testid="login-error">
            {eroare}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={trimite} data-testid="login-submit">
          {trimite ? "Se verifică..." : "Intră în cont"}
        </button>
      </form>

      <p className={styles.alt}>
        Nu ai cont?{" "}
        <Link to="/register" state={location.state}>
          Creează unul gratuit
        </Link>
      </p>

      <p className={styles.demo}>
        Conturi demo · <strong>Admin:</strong> antonia@vycprod.local · <strong>Client:</strong> ana@vycprod.local ·{" "}
        <strong>parola:</strong> parola123
      </p>
    </>
  );
}
