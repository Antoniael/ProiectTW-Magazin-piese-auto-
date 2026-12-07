# Stage 9: AI log

## Tools
- Gemini (AI assistant)

## Conversations
- https://gemini.google.com (Discuție despre crearea unui backend propriu în Node.js cu Express 5, organizarea rutelor REST într-un Router dedicat `/piese`, validarea datelor pe server cu listă albă de câmpuri, configurarea CORS pentru originea frontendului, tratarea centralizată a erorilor în format JSON `{ error: "..." }`, citirea `body.error` în `frontend/src/api.js` și eliminarea completă a `json-server`).

## Key requests
### 1. Crearea proiectului `backend/` și configurarea Express
- **Asked:** Cum se structurează un server Express 5 cu `type: "module"`, separând `app.js` de `server.js`, cu middleware-urile `cors()` și `express.json()`, ruta `/health`, ruta de 404 și handler-ul de erori cu 4 parametri.
- **Got:** Structura `backend/` cu `package.json`, `.env.example`, `.gitignore`, `src/app.js` și `src/server.js`.

### 2. Rute REST și validarea datelor pe server
- **Asked:** Cum se implementează cele 5 rute CRUD (`GET /piese`, `GET /piese/:id`, `POST /piese`, `PATCH /piese/:id`, `DELETE /piese/:id`) în `routes/piese.js` și funcția de validare `valideazaPiesa` în `validation.js` sincronizată cu `constants.js` din frontend.
- **Got:** `routes/piese.js` cu funcția helper `gasesteIndex` (coduri 400 pentru id invalid și 404 pentru element inexistent) și `validation.js` cu listă albă de câmpuri (`titlu`, `tip`, `inStoc`, `pret`) și modul `partial: true` pentru `PATCH`.

### 3. Conectarea frontendului și eliminarea `json-server`
- **Asked:** Ce trebuie actualizat în frontend la trecerea pe backend-ul propriu.
- **Got:** Actualizarea funcției `request` din `frontend/src/api.js` pentru a citi `body.error`, ștergerea `frontend/db.json` și eliminarea `json-server` și a scriptului `api` din `frontend/package.json` (urmată de `npm install`).

## What I learned / what did not work
- Am înțeles de ce browserul blochează cererile între porturi diferite (`:5173` către `:3001`) și cum se rezolvă pe server prin middleware-ul `cors({ origin })`.
- Am învățat că validarea din frontend nu este suficientă, deoarece API-ul poate fi apelat direct (ex: cu `curl`), motiv pentru care serverul trebuie să valideze fiecare câmp și să folosească o listă albă.
- Am observat că separarea `app.js` de `server.js` permite importarea aplicației Express fără a ocupa portul la testare.
