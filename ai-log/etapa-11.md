# Stage 11: AI log

## Tools
- Gemini (AI assistant)

## Conversations
- https://gemini.google.com (Discuție despre implementarea autentificării cu JWT și bcryptjs, protejarea rutelor pe server cu middleware-ul `requireAuth`, aplicarea regulii de proprietate `user_id = req.user.id` din token, configurarea `JWT_SECRET` cu verificare la pornire și construirea fluxului de autentificare în React cu `AuthContext`, `ProtectedRoute`, `LoginPage` și `RegisterPage`).

## Key requests
### 1. Rutele de autentificare și hash-uirea parolelor cu `bcryptjs`
- **Asked:** Cum se implementează `/auth/register`, `/auth/login` și `/auth/me` în Express cu parole salvate ca hash bcrypt (cost 10) și token JWT semnat cu `JWT_SECRET`.
- **Got:** `backend/src/routes/auth.js` cu funcția `userPublic` (care exclude hash-ul din răspuns), tratarea `ER_DUP_ENTRY` ca `409 Conflict`, mesaj identic `401` pentru email inexistent/parolă greșită și verificarea lungimii `JWT_SECRET` la pornire în `server.js`.

### 2. Middleware-ul `requireAuth` și regula de proprietate
- **Asked:** Cum se protejează rutele API și cum se garantează că fiecare utilizator vede și modifică doar propriile piese.
- **Got:** `backend/src/middleware/auth.js` care extrage și verifică token-ul `Bearer` din `Authorization`, setând `req.user`, plus filtrarea tuturor interogărilor din `routes/piese.js` cu `AND user_id = ?` folosind `req.user.id` (returnând `404` pentru resursele altui utilizator).

### 3. Autentificarea în React (`AuthContext`, `ProtectedRoute`, `/login`, `/register`)
- **Asked:** Cum se integrează token-ul JWT în `api.js`, protejarea rutelor private și afișarea utilizatorului curent în antet.
- **Got:** `frontend/src/auth/AuthContext.jsx`, `ProtectedRoute.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, interceptarea codului `401` în `api.js` pentru ieșire automată din cont și butonul `Ieșire` (`data-testid="logout"`) în `Layout.jsx`.

## What I learned / what did not work
- Am înțeles că securitatea stă exclusiv pe server: `user_id` nu se citește niciodată din `req.body`, ci doar din `req.user.id` verificat din semnătura JWT.
- Am aflat de ce la încercarea de acces pe elementul altui utilizator serverul răspunde cu `404` în loc de `403`, pentru a nu confirma existența resursei.
- Am observat cum `AuthContext` validează sesiunea la reîncărcarea paginii prin `/auth/me` și scoate utilizatorul din cont dacă token-ul a expirat.
