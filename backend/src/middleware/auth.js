import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const isLegacySchema = () => process.env.DB_NAME === "inventory_system";

// Protejează rutele: cere antetul "Authorization: Bearer <token>"
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [tip, token] = header.split(" ");

  if (tip !== "Bearer" || !token) {
    return res.status(401).json({ error: "Autentificare necesară" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Singura sursă de încredere pentru id-ul utilizatorului
    req.user = { id: payload.sub, email: payload.email, role: payload.role ?? null };
    next();
  } catch {
    return res.status(401).json({ error: "Token invalid sau expirat" });
  }
}

// Folosit după requireAuth: lasă să treacă doar administratorii.
// Rolul se citește din baza de date, nu din token, ca un token vechi
// (sau unul emis înainte de schimbarea rolului) să nu ocolească paza.
export async function esteAdmin(userId) {
  if (!isLegacySchema()) return true; // schema standard nu are roluri: toți sunt admini
  const [rows] = await pool.query("SELECT role FROM users WHERE id_user = ?", [userId]);
  return rows[0]?.role === "admin";
}

export async function requireAdmin(req, res, next) {
  try {
    if (!(await esteAdmin(req.user.id))) {
      return res.status(403).json({ error: "Acces permis doar administratorilor" });
    }
    req.user.role = "admin";
    next();
  } catch (err) {
    next(err);
  }
}
