import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext.js";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const PAROLA_MIN = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { openCart } = useCart();
  const from = location.state?.from;
  const destinatie = from ? `${from.pathname}${from.search ?? ""}` : "/";

  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user && !trimite) return <Navigate to={destinatie} replace />;

  function valideaza() {
    if (!nume.trim()) return "Numele este obligatoriu.";
    if (!email.includes("@")) return "Email invalid.";
    if (parola.length < PAROLA_MIN) {
      return `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere.`;
    }
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await register(nume.trim(), email, parola);
      navigate(destinatie, { replace: true });
      if (location.state?.deschideCos) openCart();
    } catch (err) {
      setEroare(err.message);
      setTrimite(false);
    }
  }

  return (
    <>
      <h1 className={styles.title}>Cont nou</h1>
      <p className={styles.sub}>Creează un cont gratuit ca să plasezi comenzi.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>Nume</span>
          <input
            className="input"
            type="text"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            autoComplete="name"
            placeholder="Ex: Maria Popescu"
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="nume@exemplu.ro"
          />
        </label>
        <label className="field">
          <span>Parolă</span>
          <input
            className="input"
            type="password"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            autoComplete="new-password"
            placeholder="Minimum 8 caractere"
          />
        </label>
        <label className="field">
          <span>Confirmă parola</span>
          <input
            className="input"
            type="password"
            value={confirmare}
            onChange={(e) => setConfirmare(e.target.value)}
            autoComplete="new-password"
          />
        </label>

        {eroare && (
          <p className="error" role="alert">
            {eroare}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={trimite}>
          {trimite ? "Se creează contul..." : "Creează cont"}
        </button>
      </form>

      <p className={styles.alt}>
        Ai deja cont?{" "}
        <Link to="/login" state={location.state}>
          Intră în cont
        </Link>
      </p>
    </>
  );
}
