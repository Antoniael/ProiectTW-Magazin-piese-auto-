import express from "express";
import cors from "cors";
import pieseRouter from "./routes/piese.js";
import catalogRouter from "./routes/catalog.js";
import categoriiRouter from "./routes/categorii.js";
import furnizoriRouter from "./routes/furnizori.js";
import clientiRouter from "./routes/clienti.js";
import facturiRouter from "./routes/facturi.js";
import logRouter from "./routes/log.js";
import authRouter from "./routes/auth.js";
import { requireAuth, requireAdmin } from "./middleware/auth.js";

const app = express();

// CORS: browserul blochează cererile de pe :5173 către :3001
// dacă serverul nu spune explicit că le permite
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));

// Transformă corpul JSON al cererii în req.body
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

// Rute protejate: cer un token JWT valid
// Catalogul magazinului: public, doar citire
app.use("/catalog", catalogRouter);
app.use("/piese", requireAuth, requireAdmin, pieseRouter);
app.use("/categorii", categoriiRouter);
app.use("/furnizori", requireAuth, requireAdmin, furnizoriRouter);
app.use("/clienti", requireAuth, requireAdmin, clientiRouter);
// Facturi: citirea e doar pentru admini (paza e în router); comanda din coș e pentru orice cont
app.use("/facturi", requireAuth, facturiRouter);
app.use("/log", requireAuth, requireAdmin, logRouter);

// Rută necunoscută
app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

// Tratare centralizată a erorilor (Express 5 trimite aici și erorile async)
app.use((err, req, res, next) => {
  // Cheie străină invalidă, de exemplu categorie_id inexistent
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Categoria sau furnizorul nu există" });
  }
  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    return res
      .status(400)
      .json({ error: "Piesa este asociată unei comenzi și nu poate fi ștearsă" });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Eroare internă" : err.message });
});

export default app;
