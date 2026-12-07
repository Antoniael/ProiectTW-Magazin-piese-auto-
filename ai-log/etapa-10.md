# Stage 10: AI log

## Tools
- Gemini (AI assistant)

## Conversations
- https://gemini.google.com (Discuție despre configurarea MariaDB în Docker Compose cu volum persistent și script de inițializare `database/schema.sql`, conectarea backendului Express prin `mysql2` și `dotenv`, rescrierea rutelor CRUD cu interogări parametrizate și `LEFT JOIN`, tratarea erorilor de cheie străină `ER_NO_REFERENCED_ROW_2` și refolosirea formularului `PiesaForm` pentru editare pe pagina de detaliu).

## Key requests
### 1. Configurarea MariaDB în Docker și schema cu 3 tabele
- **Asked:** Cum se configurează `docker-compose.yml`, `.env.example` și `database/schema.sql` cu `users`, `categorii` și `piese`, chei străine (`ON DELETE CASCADE`, `ON DELETE SET NULL`), `ENUM` și `BOOLEAN`.
- **Got:** `docker-compose.yml` cu `mariadb:11.4`, healthcheck și volum `db_data`, plus `database/schema.sql` cu `SET NAMES utf8mb4`, cele 3 tabele și datele inițiale pentru magazinul de piese auto.

### 2. Pool de conexiuni și rute CRUD parametrizate în Express
- **Asked:** Cum se conectează backendul la MariaDB prin `mysql2/promise` și cum se rescriu rutele pentru a preveni SQL injection și a aduce numele categoriei prin `LEFT JOIN`.
- **Got:** `backend/src/db.js`, verificarea conexiunii (`SELECT 1`) în `backend/src/server.js`, ruta `GET /categorii` în `routes/categorii.js`, rutele parametrizate (`?`) în `routes/piese.js` și tratarea `ER_NO_REFERENCED_ROW_2` ca 400 în `app.js`.

### 3. Formular refolosibil și editare/ștergere în pagina de detaliu
- **Asked:** Cum se refolosește `PiesaForm.jsx` atât la adăugare, cât și la editarea din `PiesaDetaliuPage.jsx`.
- **Got:** `PiesaForm` cu prop-urile `categorii`, `initial`, `onSubmit`, `submitLabel`, `resetDupaSalvare`, `arataStatus`, încărcare în paralel cu `Promise.all` în `PiesePage.jsx` și `PiesaDetaliuPage.jsx`, plus butoanele `Editează` (`detail-edit`) și `Șterge` (`detail-delete`).

## What I learned / what did not work
- Am înțeles cum interogările parametrizate cu `?` separă valorile trimise de client de comanda SQL, prevenind atacurile de tip SQL injection.
- Am aflat că `BOOLEAN` în MariaDB se întoarce ca `0` sau `1`, fiind necesară conversia cu `Boolean(row.inStoc)` la maparea rândurilor.
- Am observat că `schema.sql` rulează automat doar la prima inițializare (volum gol); pentru resetare la datele inițiale se folosește `docker compose down -v`.
