# ProiectTW-Magazin-piese-auto-
# Magazin de piese auto

O aplicație web pentru gestionarea inventarului de piese auto, destinată clienților și administratorilor de service-uri.

## Modelul de date

| Câmp | Tip | Note |
| :--- | :--- | :--- |
| id | număr | unic, generat automat (începând cu Etapa 2) |
| titlu | text | obligatoriu, max 100 caractere (denumirea piesei) |
| inStoc | boolean | starea piesei (în stoc / indisponibil), valoare implicită true |
| tip | valori fixe | `motor`, `franare`, `suspensie`, `caroserie` |
| utilizator | relație | proprietarul sau gestionarul piesei (din Etapa 11) |

### Date de test (folosite în toate etapele):
1. Plăcuțe frână față, în stoc, franare
2. Filtru ulei motor, în stoc, motor
3. Amortizor spate, indisponibil (gata), suspensie

---

## Cum se rulează
- **Etapa 1 (Mockup HTML & CSS):** Deschide fișierul `index.html` într-un browser modern. Nu este necesar un server local.
- **Etapa 2 (Logica JavaScript):** Deschide fișierul `index.html` în browser și apasă tasta `F12` (sau `Ctrl + Shift + J`) pentru a vizualiza rezultatele testelor în consola browserului.

---

## Utilizarea instrumentelor AI
- **Instrumente folosite:** ChatGPT / Gemini / Copilot
- **Detalii per etapă:**
  - *Etapa 1:* Utilizat pentru structurarea semantică a paginii HTML și crearea regulilor de layout cu CSS Grid, Flexbox și temă întunecată (`prefers-color-scheme: dark`).
  - *Etapa 2:* Utilizat pentru implementarea funcțiilor imutabile în JavaScript (`map`, `filter`, `find`, `reduce`) și gestionarea validărilor pentru adăugarea pieselor.

---

## Stadiul proiectului
- [x] Etapa 1: Mockup static în HTML și CSS
- [x] Etapa 2: Logica pe date în JavaScript
- [ ] Etapa 3: Inițializarea proiectului React (Vite)

---

## Tabele de verificare

### Tabel de verificare - Etapa 1
| ID | Cerință | Unde se verifică | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S1-R1 | README: descriere, câmpuri, date de test, mod de rulare | README.md | citire |
| S1-R2 | Secțiunea privind utilizarea AI | README.md | citire |
| S1-R3 | Jurnalul AI pentru etapa 1 | ai-log/etapa-01.md | citire |
| S1-R4 | Antet, formular (text + select), 3 carduri cu datele proprii | index.html | deschiderea paginii |
| S1-R5 | Cardul finalizat arată diferit (.done) | style.css | vizualizarea cardului |
| S1-R6 | 2 coloane pe desktop, 1 coloană sub 700px (@media) | style.css | redimensionare fereastră < 700px |
| S1-R7 | Focus vizibil, temă întunecată lizibilă | style.css | tasta Tab; mod întunecat |
| S1-R8 | Commit-ul „Stage 1” publicat pe GitHub | Istoricul de commit-uri | istoricul git |

### Tabel de verificare - Etapa 2
| ID | Cerință | Unde se verifică | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S2-R1 | Fișierul JS este legat de pagină și scrie în consolă | index.html / piese.js | deschidere pagină, F12 |
| S2-R2 | 3+ elemente cu id, nume, stare și etichetă fixă | piese.js | citire cod |
| S2-R3 | Listare, numărare, căutare, adăugare, comutare, ștergere | piese.js | ieșirea în consolă |
| S2-R4 | Adăugarea respinge numele gol și eticheta invalidă | piese.js | ultimele rânduri din consolă |
| S2-R5 | Array-ul original rămâne neschimbat după adăugare | piese.js | rândul corespunzător din consolă |
| S2-R6 | Secțiunea Etapa 2 în README + Jurnalul AI | README.md & ai-log/etapa-02.md | citire |
| S2-R7 | Commit-ul „Stage 2” publicat pe GitHub | Istoricul de commit-uri | istoricul git |

## Modelul de date

| Câmp | Tip | Note |
| :--- | :--- | :--- |
| id | număr | unic, generat automat |
| titlu | text | obligatoriu, max 100 caractere (denumirea piesei) |
| inStoc | boolean | starea piesei (în stoc / indisponibil), valoare implicită true |
| tip | valori fixe | `motor`, `franare`, `suspensie`, `caroserie` |
| utilizator | relație | proprietarul sau gestionarul piesei (din Etapa 11) |

### Date de test (folosite în aplicație):
1. Plăcuțe frână față, în stoc, franare
2. Filtru ulei motor, în stoc, motor
3. Amortizor spate, indisponibil, suspensie

---

## Cum se rulează
1. Deschide un terminal în folderul `frontend/`.
2. Instalează dependențele (dacă nu ai făcut-o deja):
   ```bash
   npm install
   ```

## Etapa 4: Componente construite din date
Lista este desenată integral din date, prin două componente React:
- `PiesaList` primește întregul array de piese și randează câte un card pentru fiecare element (sau un mesaj explicit dacă lista este goală)
- `PiesaCard` primește un singur obiect prin `props` și îi afișează titlul, categoria și starea stocului

## Stadiul proiectului
- [x] Etapa 1: Mockup static în HTML și CSS
- [x] Etapa 2: Logica pe date în JavaScript
- [x] Etapa 3: Inițializarea proiectului React (Vite)
- [x] Etapa 4: Componente construite din date
- [x] Etapa 5: Stare locală și evenimente
- [x] Etapa 6: Încărcarea datelor de la un mock API
- [x] Etapa 7: Formular și validare
- [x] Etapa 8: Rutare și pagină de detaliu
- [x] Etapa 9: Backend propriu (Node.js și Express)
- [x] Etapa 10: Bază de date MariaDB și CRUD complet
- [x] Etapa 11: Autentificare cu JWT
- [x] Etapa 12: Docker Compose complet
- [ ] Etapa 13: Prezentare finală

### Tabel de verificare - Etapa 4
| ID | Cerință | Unde se verifică | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S4-R1 | 2+ componente în src/components/ | frontend/src/components/ | deschidere folder |
| S4-R2 | Cardul primește datele prin props | PiesaCard.jsx | citire cod |
| S4-R3 | map + key={id}, fără avertismente în consolă | PiesaList.jsx | F12, Console |
| S4-R4 | Mesaj pentru lista goală | PiesaList.jsx | setare array la `[]` |
| S4-R5 | Starea modifică aspectul cardului | PiesaCard.jsx | modificare flag `inStoc` |
| S4-R6 | Secțiunea Etapa 4 în README + Jurnalul AI | README.md, ai-log/etapa-04.md | citire |
| S4-R7 | Commit-ul „Stage 4” publicat pe GitHub | Istoricul de commit-uri | istoricul git |

## Etapa 5: State local și evenimente
Lista trăiește acum în `state`-ul componentei React. Piesele pot fi bifate și șterse direct din pagină, iar contorul din antet se actualizează automat. Un buton în antet permite comutarea între tema luminoasă și cea întunecată. La reîncărcarea paginii, datele revin la valorile inițiale (lucru ce va fi rezolvat în etapele următoare).

### Tabel de verificare - Etapa 5
| ID | Cerință | Unde se verifică | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S5-R1 | Lista este păstrată în useState, în App | App.jsx | citire |
| S5-R2 | Bifarea schimbă starea și aspectul cardului | App.jsx, PiesaCard.jsx | clic pe checkbox |
| S5-R3 | Ștergerea elimină elementul | App.jsx, PiesaCard.jsx | clic pe Șterge |
| S5-R4 | Contorul din antet este o valoare derivată | App.jsx | bifează, observă antetul |
| S5-R5 | Actualizări imutabile (fără push/splice) | App.jsx | citire funcții handle |
| S5-R6 | Comutare temă luminos/întunecat | App.jsx, App.css | clic buton temă |
| S5-R7 | Fără avertismente; README + AI log actualizate | README.md, ai-log/etapa-05.md | F12, Consolă |
| S5-R8 | Commit "Stage 5" publicat pe GitHub | Istoric commit-uri | istoric git |

---

## Stage 6: data from a mock API
Lista de piese este servită de `json-server` din fișierul `frontend/db.json`. Aplicația preia datele la deschiderea paginii prin `useEffect` și gestionează starea de încărcare, starea de succes și starea de eroare.

```bash
# Terminal 1 - Mock API (port 3001)
cd frontend
npm run api

# Terminal 2 - Frontend React Vite (port 5173)
cd frontend
npm run dev
```

### Tabel de verificare - Etapa 6
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S6-R1 | npm run api starts, route shows JSON | frontend/package.json, frontend/db.json | open localhost:3001/piese |
| S6-R2 | data no longer in React code | frontend/src/App.jsx (useState([])) | read |
| S6-R3 | loading message while waiting | frontend/src/App.jsx | --delay 4000 |
| S6-R4 | error message when API is down | frontend/src/App.jsx | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | frontend/src/api.js, frontend/.env.example | search for fetch |
| S6-R6 | README Stage 6 section + AI log | README.md, ai-log/etapa6.md | read |
| S6-R7 | commit "Stage 6" pushed | link to the commit | commit history |

---

## Stage 7: form and validation
Piesele pot fi adăugate direct din pagină folosind formularul controlat și validat (`PiesaForm`). Fiecare modificare (adăugare prin POST, bifare disponibilitate prin PATCH, ștergere prin DELETE) se trimite mai întâi la API înainte de a actualiza starea pe ecran, astfel încât modificările persistă la reîncărcarea paginii.

### Tabel de verificare - Etapa 7
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S7-R1 | controlled form: value + onChange on every field | frontend/src/components/PiesaForm.jsx | read |
| S7-R2 | empty title shows an error, nothing is sent | frontend/src/components/PiesaForm.jsx (valideaza) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | frontend/src/App.jsx (handleAdd), frontend/src/api.js | add, refresh |
| S7-R4 | toggle and delete survive refresh | frontend/src/App.jsx, frontend/src/api.js | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | frontend/src/components/PiesaForm.jsx | --delay 3000; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes from table 7.3 | tw.json, frontend/src/components/PiesaCard.jsx, frontend/src/components/PiesaForm.jsx, frontend/src/App.jsx | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | README.md, ai-log/etapa7.md | read |
| S7-R8 | commit "Stage 7" pushed | link to the commit | commit history |

---

## Stage 8: routing and detail page
Aplicația este organizată acum pe pagini folosind `react-router-dom`:
- `/`: Pagina principală de catalog (`PiesePage`), conținând formularul de adăugare și lista de piese, cu filtre, căutare și resetare.
- `/piese/:id`: Pagina de detaliu a piesei (`PiesaDetaliuPage`), care citește ID-ul dinamic prin `useParams()`, încarcă piesa prin `fetchPiesa(id)` și tratează erorile sau ID-urile inexistente.
- `/despre`: Pagina de prezentare (`DesprePage`) cu detalii despre proiect și stiva tehnologică.
- `*`: Pagină 404 (`NotFoundPage`) cu link de întoarcere la catalog.

Navigația și antetul sunt incluse într-un `Layout` comun partajat folosind `<Outlet />` și `<NavLink>`.
Stilizarea globală a fost refactorizată în fișiere CSS Modules per componentă (`*.module.css`), iar valorile fixe sunt centralizate în `src/constants.js`.

### Tabel de verificare - Etapa 8
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S8-R1 | react-router-dom installed, BrowserRouter wraps App | frontend/package.json, frontend/src/main.jsx | read |
| S8-R2 | 4 routes functional: /, /piese/:id, /despre, * | frontend/src/App.jsx | navigate to each |
| S8-R3 | shared layout with Outlet and NavLink (marks active, end on root) | frontend/src/components/Layout.jsx | navigate, check active style |
| S8-R4 | detail page reads :id via useParams, fetches item via fetchPiesa | frontend/src/pages/PiesaDetaliuPage.jsx, frontend/src/api.js | open /piese/1, check network |
| S8-R5 | detail page handles nonexistent ID and has back link | frontend/src/pages/PiesaDetaliuPage.jsx | open /piese/9999, click back link |
| S8-R6 | clicking an item title in the list opens its detail page | frontend/src/components/PiesaCard.jsx | click on item title |
| S8-R7 | fixed options and labels stored in constants.js | frontend/src/constants.js | read |
| S8-R8 | scoped styles via CSS Modules, App.css cleaned up | frontend/src/components/*.module.css, frontend/src/pages/*.module.css, frontend/src/index.css | inspect elements |
| S8-R9 | all data-testid attributes from table 8.2 present | frontend/src/ | querySelectorAll in console |
| S8-R10 | README Stage 8 section + AI log | README.md, ai-log/etapa8.md | read |
| S8-R11 | commit "Stage 8" pushed | link to the commit | commit history |

---

## Stage 9: own backend
`json-server` a fost eliminat complet. API-ul este acum un server Express 5 propriu în folderul `backend/`, cu rute REST complete pentru `/piese`, validare pe server în `validation.js` (sincronizată cu `frontend/src/constants.js`), configurare CORS și tratare centralizată a erorilor. Datele sunt păstrate momentan în memorie și se resetează la repornirea serverului.

### How to run
```bash
# Terminal 1 - Backend Express (port 3001)
cd backend && npm install && npm run dev

# Terminal 2 - Frontend React Vite (port 5173)
cd frontend && npm install && npm run dev
```

### Tabel de verificare - Etapa 9
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | backend/package.json, backend/src/server.js | run it, open /health |
| S9-R2 | all five routes answer with the right codes | backend/src/routes/piese.js | curl requests to /piese |
| S9-R3 | invalid data returns 400 with a clear message | backend/src/validation.js | POST with empty title |
| S9-R4 | React app works with json-server removed | frontend/package.json, frontend/src/api.js | stop everything but backend |
| S9-R5 | no CORS errors in the browser console | backend/src/app.js | open console |
| S9-R6 | README Stage 9 section + AI log | README.md, ai-log/etapa-09.md | read |
| S9-R7 | commit "Stage 9" pushed | link to the commit | commit history |

---

## Stage 10: MariaDB and full CRUD
MariaDB rulează în Docker Compose (`docker-compose.yml`). Datele sunt stocate persistent în trei tabele (`users`, `categorii`, `piese`) cu chei străine, interogări SQL parametrizate (`?`) și un `LEFT JOIN` care aduce numele categoriei la fiecare piesă. Editarea și ștergerea completă se pot realiza și din pagina de detaliu (`/piese/:id`).

### Cum se pornește cu MariaDB
```bash
# 1. Copiază variabilele de mediu (o singură dată)
cp .env.example .env
cp backend/.env.example backend/.env

# 2. Pornește baza de date MariaDB în Docker
docker compose up -d

# 3. Pornește backendul (Terminal 1)
cd backend && npm install && npm run dev

# 4. Pornește frontendul (Terminal 2)
cd frontend && npm install && npm run dev
```

*(Pentru resetarea bazei la datele inițiale din `database/schema.sql`: `docker compose down -v` urmat de `docker compose up -d`)*

### Tabel de verificare - Etapa 10
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S10-R1 | three tables with primary and foreign keys | database/schema.sql | read |
| S10-R2 | data survives server and container restart | docker-compose.yml (volume) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | backend/src/routes/piese.js (SELECT_PIESA) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | frontend/src/pages/PiesaDetaliuPage.jsx | try each |
| S10-R5 | no SQL built from client values | backend/src/routes/piese.js (all queries use ?) | search for `${` in queries |
| S10-R6 | .env not on GitHub, app user is not root | .gitignore, backend/.env.example | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | docker-compose.yml | run both |
| S10-R8 | README Stage 10 section + AI log | README.md, ai-log/etapa-10.md | read |
| S10-R9 | commit "Stage 10" pushed | link to the commit | commit history |

---

## Stage 11: authentication
Înregistrare (`/register`), autentificare (`/login`) și ieșire din cont cu parole hash-uite (`bcryptjs`) și token-uri JWT (`jsonwebtoken`). Rutele protejate ale serverului verifică token-ul prin middleware-ul `requireAuth`, iar fiecare piesă aparține utilizatorului care a creat-o (`user_id` vine exclusiv din `req.user.id`, niciodată din corpul cererii).
- Conturi demo: `ana@vycprod.local` și `bogdan@vycprod.local` (parola: `parola123`).
- Din Etapa 13, piesele aparțin celor două administratoare: **Antonia** (`antonia@vycprod.local`) și **Adina** (`adina@vycprod.local`); Ana și Bogdan sunt cumpărători. Verificările S11-R4 și S11-R5 se fac acum cu Antonia vs. Adina.

### Tabel de verificare - Etapa 11
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | backend/src/routes/auth.js | SELECT parola_hash FROM users |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | backend/src/routes/auth.js | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | backend/src/app.js, backend/src/middleware/auth.js | curl without header |
| S11-R4 | two users see different lists | backend/src/routes/piese.js (req.user.id) | log in as Antonia, then Adina (Gestiune → Piesele mele: 500 vs. 2 piese) |
| S11-R5 | another user's item gives 404 on read, update and delete | backend/src/routes/piese.js (loadPiesa) | curl with Antonia's token on Adina's id 502 (and Adina's token on id 1) |
| S11-R6 | user_id comes only from req.user.id | backend/src/routes/piese.js | search for DEMO_USER_ID, req.body.user_id |
| S11-R7 | refresh keeps the session, logout closes it | frontend/src/auth/AuthContext.jsx | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | README.md, ai-log/etapa-11.md | read |
| S11-R9 | commit "Stage 11" pushed | link to the commit | commit history |

---

## Stage 12: Docker Compose
Întreaga aplicație pornește acum cu o singură comandă: `nginx` servește frontendul construit (build multi-step), `Node.js` rulează API-ul Express (ca utilizator non-root `node`), iar `MariaDB` păstrează datele persistent în volumul `db_data`.

```bash
cp .env.example .env
docker compose up --build
```

- **App (Frontend):** `http://localhost:8080`
- **API (Backend):** `http://localhost:3001`

### Tabel de verificare - Etapa 12
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S12-R1 | on a clean clone, compose up --build starts all three services | docker-compose.yml, backend/Dockerfile, frontend/Dockerfile | clone, cp .env.example .env, up |
| S12-R2 | app opens on 8080 and login works | docker-compose.yml (CORS_ORIGIN, VITE_API_URL) | open localhost:8080 |
| S12-R3 | refresh on a detail page is not a 404 | frontend/nginx.conf (try_files) | refresh /piese/1 |
| S12-R4 | data survives compose down + up | docker-compose.yml (db_data) | down, up, check |
| S12-R5 | .env.example in the repo, .env not | .env.example, .gitignore | repo file list |
| S12-R6 | package-lock.json committed for both projects | backend/, frontend/ | repo file list |
| S12-R7 | README Stage 12 section + AI log | README.md, ai-log/etapa-12.md | read |
| S12-R8 | commit "Stage 12" pushed | link to the commit | commit history |

---

## Etapa 13: redesign magazin și roluri
Site-ul arată și funcționează acum ca un magazin online real, cu două tipuri de utilizatori:
- **Cumpărător (client):** vede catalogul fără cont, filtrează după categorie și după mașina lui, adaugă în coș; la „Finalizează comanda” intră în cont și revine cu coșul neschimbat.
- **Administrator:** pe lângă magazin, are zona **Gestiune** (`/gestiune`): Panou cu cifre, Piesele mele, Facturi (cu tipărire), Clienți, Furnizori și Jurnal. Butoanele de modificare apar doar pe piesele proprii.

În Gestiune, listele (facturi, clienți, furnizori, jurnal) ocupă toată lățimea și au câte 20 de rânduri pe pagină. Un client se poate șterge doar dacă nu are facturi, iar un furnizor doar dacă nicio piesă nu îl folosește. O factură se deschide într-o fereastră din care se tipărește, se editează (client, dată, produse, cantități; stocul se ajustează cu diferența și nu poate fi depășit) sau se șterge (piesele revin în stoc).

Rolul este scris în token și verificat în server: rutele de gestiune (`/piese`, `/clienti`, `/furnizori`, `/log`, `GET /facturi`) răspund **403** unui cumpărător, iar catalogul public (`GET /catalog`, `GET /catalog/:id`) nu cere token.

### Conturi demo (parola pentru toate: `parola123`)
| Cont | Rol | Ce vede |
| :--- | :--- | :--- |
| `antonia@vycprod.local` | administrator | 500 de piese proprii + Gestiune |
| `adina@vycprod.local` | administrator | 2 piese proprii (id 502 și 503) + Gestiune |
| `ana@vycprod.local` | cumpărător | magazin, coș, comenzi |

### Pornire de la zero (resetează datele)
Conturile noi, rolurile și categoriile pieselor sunt create de `database/schema.sql`, care rulează doar la prima pornire a volumului. Pentru a le aplica pe o bază existentă:
```bash
docker compose down -v        # ATENȚIE: șterge datele adăugate manual
docker compose up -d --build
```

### Teste automate pentru server
Cu aplicația pornită (API pe `localhost:3001`):
```bash
cd backend
npm test
```
Testele verifică rolurile (403 pentru cumpărător, 200 pentru administrator), token-urile vechi fără rol, catalogul public și separarea pieselor între Antonia și Adina.

### Tabel de verificare - Etapa 13
| ID | Requirement | Where (permalink) | How to check |
| :--- | :--- | :--- | :--- |
| S13-R1 | a client gets 403 on management routes, an admin gets 200 | backend/src/middleware/auth.js (requireAdmin), backend/src/app.js | `cd backend && npm test` |
| S13-R2 | the catalog is public (no token) | backend/src/routes/catalog.js | open `/` logged out; `curl localhost:3001/catalog` |
| S13-R3 | all required data-testid are on `/` for a logged-in admin, without clicks | frontend/src/pages/PiesePage.jsx (Modal keepMounted) | log in as Antonia, run the testid script in the console |
| S13-R4 | Antonia gets 404 on Adina's piece and the other way round | backend/src/routes/piese.js (loadPiesa) | `GET /piese/502` with Antonia's token, `GET /piese/1` with Adina's |
| S13-R5 | admin buttons only on the admin's own pieces | frontend/src/components/PiesaRow.jsx, frontend/src/pages/PiesaDetaliuPage.jsx | as Antonia, pieces 502/503 show „În coș” |
| S13-R6 | guest cart survives login and the order is placed | frontend/src/components/CartSidebar.jsx, frontend/src/pages/LoginPage.jsx | add 2 pieces logged out → Finalizează comanda → log in as Ana |
| S13-R7 | a client cannot open Gestiune | frontend/src/auth/AdminRoute.jsx | as Ana open `/gestiune/facturi` → back to catalog |
| S13-R8 | one column under 700px, visible focus, readable dark theme | frontend/src/index.css | 600px width, Tab, theme button |
| S13-R9 | client with invoices / supplier in use cannot be deleted (409); invoice edit adjusts stock, invoice delete restores it | backend/src/routes/clienti.js, furnizori.js, facturi.js | `cd backend && npm test` |
| S13-R10 | README Etapa 13 section + AI log | README.md, ai-log/etapa-13.md | read |
