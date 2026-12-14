# Redesign VYC PROD (magazin + roluri + gestiune) — Plan de implementare

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformă site-ul într-un magazin real (catalog public, listă pe rânduri, coș) cu roluri `client`/`admin` aplicate în server și o zonă de Gestiune pentru admini, fără a strica cerințele S1–S12.

**Architecture:** Rolul existent `users.role` intră în JWT; un middleware `requireAdmin` păzește rutele de gestiune, iar o rută nouă publică `GET /catalog` servește magazinul. Frontendul primește un nou sistem de design (variabile CSS, Plus Jakarta Sans + Inter), un antet pe două bare, catalog cu coloană laterală lipită și listă pe rânduri, pagina piesei refăcută și un layout separat `/gestiune/*`.

**Tech Stack:** React 19, Vite 8, react-router-dom 7, CSS global + CSS Modules, Express 5, mysql2, MariaDB 11.4 (Docker Compose). Teste backend cu `node:test` (încorporat în Node, fără dependențe noi).

**Spec:** `docs/superpowers/specs/2026-12-14-redesign-magazin-design.md`

## Global Constraints

- Niciun `data-testid` nu dispare: `detail`, `detail-delete`, `detail-edit`, `detail-title`, `empty`, `error`, `form`, `form-categorie_id`, `form-error`, `form-inStoc`, `form-submit`, `form-tip`, `form-title`, `item`, `item-delete`, `item-link`, `item-title`, `item-toggle`, `loading`, `login-email`, `login-error`, `login-password`, `login-submit`, `logout`, `nav`, `not-found`.
- Pe `/`, pentru adminul logat, `form` + toate `form-*` sunt în DOM fără niciun click (fereastra e ascunsă, nu demontată).
- Rutele `/`, `/piese/:id`, `/despre`, `*` rămân; `NavLink` spre `/` are `end`.
- Regula de proprietate pe `/piese` (filtru `user_id = req.user.id`) nu se schimbă.
- Piesa indisponibilă păstrează clasa `.done`; o coloană sub 700px; focus vizibil; temă întunecată lizibilă.
- O singură culoare de brand: violet `#7c3aed`. Fără roz nicăieri (inclusiv coș).
- Text normal 17–18px, nume piesă în listă 19px, preț în listă 24px.
- Fonturi: Plus Jakarta Sans (titluri), Inter (text), JetBrains Mono doar pentru cod `AP-00{id}`.
- Fără biblioteci UI noi în frontend; fără dependențe noi în backend.
- Conturi: Antonia `antonia@vycprod.local` (admin), Adina `adina@vycprod.local` (admin), parola `parola123`; Ana (154) și Bogdan (155) devin `client`.
- Orice rol ≠ `admin` este tratat ca client.
- Local, aplicația rulează cu `FRONTEND_PORT=8081 docker compose up -d --build` (8080 e ocupat pe acest calculator); fișierele rămân cu 8080 implicit.

## Review Focus

- Token vechi (emis înainte de Task 2, fără `role`): `GET /auth/me` trebuie să întoarcă rolul din DB, iar interfața să nu crape → test în Task 2.
- Cumpărător care deschide direct `/gestiune/facturi` sau apelează `GET /facturi`: redirect în catalog / 403, nu ecran gol → test în Task 2 (API) și verificare în Task 8.
- Coș plin, utilizator nelogat → login → coșul trebuie să fie intact după login → verificare în Task 7.
- Admin pe `/` vede butoane doar pe piesele lui; pe piesele celeilalte admine apasă „În coș” normal → verificare în Task 5.
- `localStorage` corupt pentru mașină/recente (JSON invalid) nu trebuie să rupă pagina → test logic în Task 4 (`citesteJson`).

---

## Structura fișierelor

**Backend**
- Modify `backend/src/routes/auth.js` — rol în token, `userPublic`, `/me`.
- Modify `backend/src/middleware/auth.js` — `req.user.role`; nou `requireAdmin`.
- Create `backend/src/routes/catalog.js` — `GET /catalog`, `GET /catalog/:id` publice.
- Modify `backend/src/routes/piese.js` — exportă `SELECT_LEGACY`, `mapPiesa` pentru reutilizare.
- Modify `backend/src/app.js` — montare `/catalog`, `requireAdmin` pe rute.
- Modify `backend/src/routes/facturi.js` — client ignoră `id_client`.
- Create `backend/test/api.test.js`; Modify `backend/package.json` (script `test`).
- Modify `database/schema.sql` — conturi, roluri, proprietari, categorii (UPDATE-uri la final).

**Frontend**
- Modify `frontend/index.html` (fonturi), `frontend/src/index.css` (rescris: variabile, bază, temă întunecată, utilitare).
- Create `frontend/src/lib/storage.js` — `citesteJson`, `scrieJson`, chei `vycprod_masina`, `vycprod_recente`.
- Create `frontend/src/components/ui/Modal.jsx` + `.module.css`, `ConfirmDialog.jsx`, `CategoryIcon.jsx` + `.module.css`.
- Modify `frontend/src/api.js` (`fetchCatalog`, `fetchCatalogPiesa`), `frontend/src/auth/AuthContext.jsx` (`isAdmin`).
- Create `frontend/src/auth/AdminRoute.jsx`.
- Modify `frontend/src/App.jsx` (rute), `frontend/src/components/Layout.jsx` + `.module.css` (antet 2 bare, subsol), Create `frontend/src/components/AuthLayout.jsx` + `.module.css`.
- Modify `frontend/src/pages/PiesePage.jsx` + `.module.css` (catalog nou); Create `frontend/src/components/CatalogSidebar.jsx` + `.module.css`; Create `frontend/src/components/PiesaRow.jsx` + `.module.css` (înlocuiește `PiesaCard`); Modify `PiesaList.jsx` (doar rânduri); Delete `PiesaCard.jsx` + `.module.css`; Modify `PiesaForm.jsx` + `.module.css` (restil).
- Modify `frontend/src/pages/PiesaDetaliuPage.jsx` + `.module.css`; Create `frontend/src/components/RecentViewed.jsx`.
- Modify `frontend/src/components/CartSidebar.jsx` + `.module.css`.
- Modify `LoginPage.jsx`, `RegisterPage.jsx`, `AuthForm.module.css`.
- Create `frontend/src/pages/gestiune/GestiuneLayout.jsx` + `.module.css`, `PanouPage.jsx`, `PieseleMelePage.jsx`, `ClientiPage.jsx`, `FurnizoriPage.jsx`, `JurnalPage.jsx`; Move `FacturiPage.jsx` → `pages/gestiune/FacturiPage.jsx`; Delete `ParteneriPage.jsx`.
- Modify `DesprePage.jsx`, `NotFoundPage.jsx`.
- Modify `README.md`; Create `ai-log/etapa-13.md`.

---

### Task 1: Date — conturi admin, roluri, proprietari, categorii

**Files:**
- Modify: `database/schema.sql` (bloc nou înainte de ultima linie `SET FOREIGN_KEY_CHECKS = 1;`)

**Interfaces:**
- Produces: users `156` Antonia (admin), `157` Adina (admin); 154/155 `client`; `produse.user_id` 154→156, 155→157; `produse.id_categorie` completat.

- [ ] **Step 1: Adaugă blocul de date** la finalul `schema.sql`, înainte de `SET FOREIGN_KEY_CHECKS = 1;`:
  - `INSERT INTO users (id_user, username, email, password_hash, role) VALUES (156,'Antonia','antonia@vycprod.local',<hash>, 'admin'), (157,'Adina','adina@vycprod.local',<hash>,'admin');` unde `<hash>` = `'$2b$10$IHMwJt.q3JSXASebXnSk7utEeJbOKLC3uLAQvWbuDCoxbnSv8tvCW'` (hash-ul existent pentru `parola123`, copiat de la rândul 154).
  - `UPDATE users SET role='client' WHERE id_user IN (154,155);`
  - `UPDATE produse SET user_id=156 WHERE user_id=154;` și `UPDATE produse SET user_id=157 WHERE user_id=155;`
  - Categorii prin `LIKE` pe `denumire`: `'Plăcuțe Frână%'`→1, `'Filtru%'`→2, `'Amortizor%'`→3, `'Ulei Motor%'`→4, `'Far%' OR 'Stop%' OR '%Ilumin%'`→5, `'Baterie%'`→6 (doar unde `id_categorie IS NULL`).
- [ ] **Step 2: Resetează baza și verifică**

Run: `docker compose down -v && FRONTEND_PORT=8081 docker compose up -d --build`, apoi
`docker exec magazin-piese-db sh -c 'mariadb -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE" -e "SELECT user_id, COUNT(*) FROM produse GROUP BY user_id; SELECT id_categorie, COUNT(*) FROM produse GROUP BY id_categorie; SELECT id_user,email,role FROM users WHERE id_user>=154;"'`
Expected: `156 → 500`, `157 → 2`; niciun rând cu `id_categorie NULL` (sau doar piese fără prefix cunoscut); 154/155 `client`, 156/157 `admin`.

- [ ] **Step 3: Commit**

```bash
git add database/schema.sql
git commit -m "Date: conturi admin Antonia si Adina, roluri, categorii pe piese"
```

---

### Task 2: Backend — rol în token și paza de admin

**Files:**
- Modify: `backend/src/routes/auth.js`, `backend/src/middleware/auth.js`, `backend/src/app.js`, `backend/src/routes/facturi.js`, `backend/package.json`
- Create: `backend/test/api.test.js`

**Interfaces:**
- Produces: `user` în răspunsul login/register/me = `{ id, nume, email, role }` (`role`: `"admin"` | `"client"`); payload JWT `{ sub, email, role }`; `requireAdmin(req,res,next)` exportat din `middleware/auth.js` (403 `{ error: "Acces permis doar administratorilor" }`).
- Test helper în `api.test.js`: `const API = process.env.API_URL ?? "http://localhost:3001"`; `async function login(email) -> token` (parola `parola123`).

- [ ] **Step 1: Scrie testele care pică** în `backend/test/api.test.js` (`node:test` + `node:assert/strict` + `fetch` global):
  - `login antonia întoarce role admin` → `user.role === "admin"`.
  - `login ana întoarce role client`.
  - `register creează client` (email unic cu `Date.now()`) → `user.role === "client"`.
  - `me întoarce rolul din DB chiar cu token fără role`: semnează local un JWT doar cu `{sub:154,email}` folosind `process.env.JWT_SECRET` → `GET /auth/me` → `role === "client"`. (Rulează doar dacă `JWT_SECRET` e setat; altfel `t.skip()`.)
  - `client primește 403` pe `GET /piese`, `GET /facturi`, `GET /clienti`, `GET /furnizori`, `GET /log`.
  - `admin primește 200` pe aceleași rute.
  - `client poate plasa comandă`: `POST /facturi` cu `{ id_client: 1, client:{nume:"Test Client",telefon:"0700"}, produse:[{id_produs:1,cantitate:1}] }` → 201 și `client_nume === "Test Client"` (id_client ignorat).
  - `Antonia primește 404 pe piesa Adinei`: `GET /piese/502` cu token Antonia → 404; invers `GET /piese/1` cu token Adina → 404.
- [ ] **Step 2: Adaugă scriptul** `"test": "node --test test/"` în `backend/package.json`; rulează `cd backend && npm test`.
Expected: FAIL (fără `role`, fără 403).
- [ ] **Step 3: Implementează**
  - `auth.js`: SELECT-urile legacy citesc `role`; schema standard → `'admin' AS role`. `userPublic` include `role` normalizat (`role === "admin" ? "admin" : "client"`). Register întoarce `role: "client"`. `creeazaToken` pune `role`. `/me` întoarce `role` normalizat.
  - `middleware/auth.js`: `req.user = { id, email, role: payload.role }`; `requireAdmin` verifică rolul **din DB** (`SELECT role FROM users WHERE id_user = ?`), ca tokenurile vechi să nu treacă de pază.
  - `app.js`: `/piese`, `/furnizori`, `/clienti`, `/log` → `requireAuth, requireAdmin`; `/facturi` → `requireAuth` (paza pe GET se pune în router).
  - `facturi.js`: `router.get("/")` și `router.get("/:id")` primesc `requireAdmin`; în `POST`, dacă utilizatorul nu e admin, `id_client` se ignoră.
- [ ] **Step 4: Repornește backend-ul și rulează testele**

Run: `FRONTEND_PORT=8081 docker compose up -d --build backend && cd backend && JWT_SECRET=<din .env> npm test`
Expected: toate PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/src backend/test backend/package.json
git commit -m "Backend: rol in token, requireAdmin pe rutele de gestiune"
```

---

### Task 3: Backend — catalog public

**Files:**
- Create: `backend/src/routes/catalog.js`
- Modify: `backend/src/routes/piese.js` (export `SELECT_LEGACY`, `SELECT_STANDARD`, `mapPiesa`, `isLegacySchema`), `backend/src/app.js`, `backend/test/api.test.js`

**Interfaces:**
- Produces: `GET /catalog` (fără token) → `Piesa[]` cu forma din `mapPiesa` + `user_id: number`; `GET /catalog/:id` → `Piesa` sau 404 `{ error: "Piesa nu există" }`, 400 pentru id invalid.

- [ ] **Step 1: Teste care pică**: `catalog fără token întoarce toate piesele` (status 200, `length === 502`, fiecare are `user_id`); `catalog conține piese ale ambelor admine` (există `user_id 156` și `157`); `catalog/:id întoarce piesa 502 fără token`; `catalog/99999 → 404`; `catalog/abc → 400`.
- [ ] **Step 2: Rulează** `npm test` → FAIL (404 pe `/catalog`).
- [ ] **Step 3: Implementează** routerul reutilizând SELECT-ul existent, adăugând `p.user_id` în coloane (legacy: `p.user_id`), ordonat `inStoc DESC, id DESC`; montează `app.use("/catalog", catalogRouter)` fără `requireAuth`.
- [ ] **Step 4: Rulează** `npm test` → PASS.
- [ ] **Step 5: Commit** `git commit -m "Backend: catalog public doar pentru citire"` (fișierele de mai sus).

---

### Task 4: Frontend — fundația de design și piesele comune

**Files:**
- Modify: `frontend/index.html`, `frontend/src/index.css`, `frontend/src/api.js`, `frontend/src/auth/AuthContext.jsx`, `frontend/src/constants.js`
- Create: `frontend/src/lib/storage.js`, `frontend/src/components/ui/Modal.jsx`, `Modal.module.css`, `ConfirmDialog.jsx`, `CategoryIcon.jsx`, `CategoryIcon.module.css`, `frontend/src/auth/AdminRoute.jsx`

**Interfaces:**
- Produces:
  - `api.fetchCatalog(): Promise<Piesa[]>`, `api.fetchCatalogPiesa(id): Promise<Piesa>` (fără token obligatoriu).
  - `useAuth()` adaugă `isAdmin: boolean` (`user?.role === "admin"`).
  - `citesteJson(key: string, fallback: T): T` (întoarce `fallback` la lipsă sau JSON invalid), `scrieJson(key, value): void`; constante `CHEIE_MASINA = "vycprod_masina"`, `CHEIE_RECENTE = "vycprod_recente"`.
  - `<Modal open:boolean onClose:fn title:string keepMounted?:boolean>{children}</Modal>` — când `keepMounted`, conținutul rămâne în DOM cu `hidden` cât e închis; Esc închide; focus mutat în fereastră la deschidere și returnat la închidere; `role="dialog"`, `aria-modal`, `aria-labelledby`.
  - `<ConfirmDialog open title message confirmLabel="Șterge" onConfirm onCancel />` (construit pe `Modal`).
  - `<CategoryIcon categorieId:number|null size?: "sm"|"lg" />` — SVG + fundal colorat; ids 1–6 + generic.
  - `CATEGORII` în `constants.js`: `[{id:1,label:"Sistem frânare"},{id:2,label:"Filtre"},{id:3,label:"Suspensie"},{id:4,label:"Motor"},{id:5,label:"Iluminare"},{id:6,label:"Baterii"}]`.
  - `<AdminRoute />` — fără user → `/login`; user non-admin → `/`; altfel `<Outlet/>`.
  - Variabile CSS în `index.css` (folosite de toate task-urile următoare): `--bg`, `--surface`, `--surface-2`, `--line`, `--ink`, `--ink-2`, `--ink-3`, `--brand` (#7c3aed), `--brand-ink`, `--brand-tint`, `--ok`, `--warn`, `--muted`, `--danger`, `--radius` (14px), `--shadow`, `--f-head` ("Plus Jakarta Sans"), `--f-body` ("Inter"), `--f-mono`, `--fs-body` (17px), `--fs-title-item` (19px), `--fs-price` (24px). Fiecare are valoare pentru `[data-theme="dark"]` și pentru `prefers-color-scheme: dark` fără temă salvată.

- [ ] **Step 1: Test logic pentru storage** — `frontend/src/lib/storage.test.js` rulat cu `node --test` (fără deps; mock minim de `globalThis.localStorage`): `citesteJson întoarce fallback la JSON invalid`, `citesteJson întoarce fallback la cheie lipsă`, `scrieJson apoi citesteJson întoarce valoarea`.
- [ ] **Step 2: Rulează** `cd frontend && node --test src/lib/` → FAIL (modul inexistent).
- [ ] **Step 3: Implementează** `storage.js`, apoi restul fișierelor din listă. `index.css` se rescrie de la zero cu variabilele de mai sus, bază (`body` în `--f-body` `--fs-body`), titluri `--f-head`, `:focus-visible` cu contur `--brand` 3px, clase utilitare păstrate de componente (`.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.info`, `.error`, `.empty`, `.done`, `.no-print`), stil de tipar. Clasele `ep-*` vechi dispar odată cu componentele care le foloseau (Task 5–9); până atunci build-ul trebuie să treacă.
- [ ] **Step 4: Verifică** `node --test src/lib/` → PASS; `npm run lint` → 0 erori; `npm run build` → reușit.
- [ ] **Step 5: Commit** `git commit -m "Frontend: sistem de design nou si componente comune"`.

---

### Task 5: Frontend — antet, rute, catalog pe rânduri

**Files:**
- Modify: `frontend/src/App.jsx`, `frontend/src/components/Layout.jsx`, `Layout.module.css`, `frontend/src/pages/PiesePage.jsx`, `PiesePage.module.css`, `frontend/src/components/PiesaList.jsx`, `PiesaList.module.css`, `PiesaForm.jsx`, `PiesaForm.module.css`
- Create: `frontend/src/components/CatalogSidebar.jsx` + `.module.css`, `frontend/src/components/PiesaRow.jsx` + `.module.css`
- Delete: `frontend/src/components/PiesaCard.jsx`, `PiesaCard.module.css`

**Interfaces:**
- Consumes: Task 4 (`fetchCatalog`, `isAdmin`, `Modal keepMounted`, `ConfirmDialog`, `CategoryIcon`, `CATEGORII`, `citesteJson`/`scrieJson` cu `CHEIE_MASINA`).
- Produces:
  - Rute în `App.jsx`: publice `/`, `/piese/:id`, `/despre`, `/login`, `/register`, `*`; `/gestiune/*` sub `<AdminRoute/>` (completat în Task 8); `/facturi` → `<Navigate to="/gestiune/facturi" replace/>`, `/parteneri` → `<Navigate to="/gestiune/clienti" replace/>`. `/login` și `/register` folosesc `AuthLayout` (Task 7), restul `Layout`.
  - `<PiesaRow piesa esteProprie:boolean onToggle onDelete />` — `<li data-testid="item" class="... done?">`, titlu `item-title` în `Link` `item-link` spre `/piese/:id`; când `esteProprie`: comutator `item-toggle` + buton `item-delete` (care cere confirmare prin callback); altfel buton „În coș”.
  - `<CatalogSidebar categorii counts activa onCategorie masina onMasina />`.
  - `PiesaForm` păstrează toate `form-*` și API-ul de props existent.

- [ ] **Step 1: Antet și rute** — `Layout`: bara 1 (logo, căutare cu scurtătura `/`, „Mașina ta: …” din `CHEIE_MASINA` cu „×”, meniul „Contul meu” cu nume și `logout`; nelogat: Autentificare, Cont nou; buton temă pictogramă cu `aria-label`; coș cu număr și total), bara 2 `nav` (Catalog `end`, Despre, Gestiune doar `isAdmin`), subsol pe un rând. Coșul (`CartSidebar`) se randează pentru toți. Scoate bara de utilitate, „Stoc live MariaDB”.
- [ ] **Step 2: Catalog** — `PiesePage` încarcă doar `fetchCatalog()` (și pentru admin); un rând e „al meu” când `isAdmin && piesa.user_id === user.id`. Layout grid `260px 1fr`; sidebar `position: sticky`. Filtre: categorie (`categorie_id`), mașină (marca/model din `CHEIE_MASINA`, păstrată după refresh), căutarea din URL `?q=`, „Doar în stoc”. Sortare: Relevanță (inStoc întâi, apoi id desc), Preț ↑, Preț ↓, Nume A–Z (`localeCompare("ro")`). Paginare 20/pagină, numerotată. Admin: „+ Adaugă piesă” deschide `<Modal keepMounted>` cu `PiesaForm` (mereu în DOM); toggle/delete apelează `updatePiesa`/`deletePiesa` existente, apoi reîncarcă catalogul; ștergerea trece prin `ConfirmDialog` („Sigur ștergi {titlu}?”). Stările `loading`/`error`/`empty` păstrează testid-urile. Sub 700px: sidebar ascuns, buton „Filtre” care îl deschide într-un `Modal`; rândul se strânge pe două linii.
- [ ] **Step 3: Verifică**
  - `npm run lint` și `npm run build` → fără erori.
  - Pornește stiva (`FRONTEND_PORT=8081 docker compose up -d --build`), deschide `http://localhost:8081/` **nelogat**: lista apare, 20 rânduri, paginare.
  - Logat ca Antonia, în consola browserului: `["form","form-title","form-tip","form-categorie_id","form-inStoc","form-submit","item","item-link","item-title","item-toggle","item-delete","nav","logout"].filter(t=>!document.querySelector(`[data-testid="${t}"]`))` → `[]`.
  - Antonia vede butoane admin pe piesele ei, dar pe 502/503 (Adina) vede „În coș”.
  - Toggle + refresh păstrează starea; ștergere cere confirmare.
  - Redimensionează la 600px: o coloană, butonul „Filtre” funcționează.
- [ ] **Step 4: Commit** `git commit -m "Frontend: antet pe doua bare, catalog public pe randuri"`.

---

### Task 6: Frontend — pagina piesei și „Vizualizate recent”

**Files:**
- Modify: `frontend/src/pages/PiesaDetaliuPage.jsx`, `PiesaDetaliuPage.module.css`
- Create: `frontend/src/components/RecentViewed.jsx` (+ stiluri în modulul paginii)

**Interfaces:**
- Consumes: `fetchCatalogPiesa`, `updatePiesa`, `deletePiesa`, `CategoryIcon size="lg"`, `Modal keepMounted`, `ConfirmDialog`, `CHEIE_RECENTE`, `useCart().addToCart`.
- Produces: în `CHEIE_RECENTE` un array de max. 5 obiecte `{ id, titlu, pret, categorie_id, marca, model }`, cel mai recent primul, fără duplicate; `<RecentViewed excludeId:number />` afișează primele 4 fără `excludeId` și nu randează nimic dacă lista e goală.

- [ ] **Step 1: Implementează** pagina: sus două coloane (pictogramă mare | `detail-title`, mașină, cod, stoc, preț mare, cantitate 1–stoc, „Adaugă în coș”), dedesubt tabel de specificații, apoi `RecentViewed`. Proprietarul admin vede `detail-edit` (deschide `Modal keepMounted` cu `PiesaForm` precompletat) și `detail-delete` (cu `ConfirmDialog`, apoi navighează la `/`). Pentru non-proprietar, `detail-edit`/`detail-delete` nu apar. Păstrează `detail`, `loading`, `error`, mesajul pentru ID inexistent și linkul „înapoi la catalog”. La încărcare reușită, actualizează `CHEIE_RECENTE`.
- [ ] **Step 2: Verifică** — `npm run lint`, `npm run build`; în browser: `/piese/1` nelogat (fără butoane admin), logat Antonia (`detail-edit`, `detail-delete` prezente), `/piese/502` ca Antonia (absente); deschide 3 piese diferite → secțiunea arată celelalte 2; `/piese/99999` → mesaj + link înapoi; `localStorage.setItem("vycprod_recente","{")` + refresh → pagina funcționează.
- [ ] **Step 3: Commit** `git commit -m "Frontend: pagina piesei refacuta si vizualizate recent"`.

---

### Task 7: Frontend — coș, comandă, login și cont nou

**Files:**
- Modify: `frontend/src/components/CartSidebar.jsx`, `CartSidebar.module.css`, `frontend/src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `AuthForm.module.css`
- Create: `frontend/src/components/AuthLayout.jsx` + `.module.css`

**Interfaces:**
- Consumes: `useAuth()` (`user`, `isAdmin`), `createFactura`, `fetchClienti` (doar admin).
- Produces: login acceptă `location.state.from` și `location.state.deschideCos: true`; după login reușit navighează la `from` (implicit `/`) și, dacă `deschideCos`, deschide coșul.

- [ ] **Step 1: Coș** — restil (text mare, buton mare „Finalizează comanda”, violet). Nelogat: butonul trimite la `/login` cu `state { from: location, deschideCos: true }`. Logat client: câmpurile nume/telefon/email precompletate din `user` (nume, email), fără lista de clienți. Admin: păstrează selectorul de client existent. Coșul (deja în `localStorage`) rămâne intact peste login.
- [ ] **Step 2: Login/Cont nou** — `AuthLayout` fără antetul complet: stânga panou lila cu logo și mesaj de bun venit, dreapta formularul; sub 700px panoul devine o bandă îngustă sus. Caseta demo sub login: „Admin: antonia@vycprod.local · Client: ana@vycprod.local · parola: parola123”. Păstrează `login-*`.
- [ ] **Step 3: Verifică** — lint, build; în browser nelogat: adaugă 2 piese în coș → „Finalizează comanda” → login ca Ana → coșul se redeschide cu aceleași 2 piese → plasează comanda → mesaj de confirmare; logat Antonia, comanda apare în Facturi (după Task 8; până atunci verifică cu `GET /facturi` ca admin).
- [ ] **Step 4: Commit** `git commit -m "Frontend: cos pentru cumparatori si pagini de autentificare noi"`.

---

### Task 8: Frontend — zona de Gestiune

**Files:**
- Create: `frontend/src/pages/gestiune/GestiuneLayout.jsx` + `.module.css`, `PanouPage.jsx`, `PieseleMelePage.jsx`, `ClientiPage.jsx`, `FurnizoriPage.jsx`, `JurnalPage.jsx`
- Move: `frontend/src/pages/FacturiPage.jsx` → `frontend/src/pages/gestiune/FacturiPage.jsx`
- Delete: `frontend/src/pages/ParteneriPage.jsx` (conținutul se împarte în Clienți/Furnizori/Jurnal)
- Modify: `frontend/src/App.jsx`

**Interfaces:**
- Consumes: `AdminRoute`, `fetchPiese` (piesele adminului), `fetchFacturi`, `fetchFactura`, `fetchClienti`, `createClient`, `fetchFurnizori`, `createFurnizor`, `fetchLog`, `PiesaRow` (cu `esteProprie` mereu `true`), `PiesaForm`, `Modal`, `ConfirmDialog`.
- Produces: rute `/gestiune` (index Panou), `/gestiune/piese`, `/gestiune/facturi`, `/gestiune/clienti`, `/gestiune/furnizori`, `/gestiune/jurnal`.

- [ ] **Step 1: Implementează** `GestiuneLayout` (meniu fix stânga cu `NavLink`-uri, „← Înapoi la magazin” jos; sub 700px meniul devine bandă orizontală derulabilă) și paginile:
  - Panou: 4 cifre ale pieselor adminului (total, în stoc, stoc redus `<5`, epuizate) + nr. facturi și suma `total` pe tot magazinul + ultimele 5 facturi (link spre detaliu).
  - Piesele mele: listă `PiesaRow` din `fetchPiese()`, „+ Adaugă piesă” în `Modal`, edit în `Modal`, ștergere cu `ConfirmDialog`. (Aici testid-urile se pot repeta; verificarea S7 rămâne pe `/`.)
  - Facturi: structura existentă restilizată + „Tipărește factura” (`window.print()`; în `@media print` se ascund meniul și lista, rămâne detaliul).
  - Clienți, Furnizori, Jurnal: conținutul secțiunilor din `ParteneriPage`, fiecare pe pagina lui.
- [ ] **Step 2: Verifică** — lint, build; ca Antonia toate cele 6 pagini se încarcă; ca Adina „Piesele mele” are 2 piese; ca Ana, `http://localhost:8081/gestiune/facturi` duce în catalog și „Gestiune” lipsește din `nav`; `/facturi` și `/parteneri` redirecționează; tipărirea arată doar factura.
- [ ] **Step 3: Commit** `git commit -m "Frontend: zona de gestiune pentru administratori"`.

---

### Task 9: Despre, 404, temă întunecată, documentație și verificare finală

**Files:**
- Modify: `frontend/src/pages/DesprePage.jsx`, `NotFoundPage.jsx`, `README.md`
- Create: `ai-log/etapa-13.md`

- [ ] **Step 1: Restilizează** Despre (același conținut) și 404 (`not-found`, buton „Înapoi la catalog”).
- [ ] **Step 2: README** — secțiune „Etapa 13: redesign magazin și roluri” cu: conturi demo (Antonia/Adina admin, Ana client), pasul de resetare `docker compose down -v` + `docker compose up -d --build` (șterge datele adăugate manual), cum se rulează `npm test` în backend, tabel de verificare S13 (roluri 403, catalog public, testid-uri pe `/` ca Antonia, Antonia vs. Adina 404). Actualizează rândurile S11 care menționau Ana vs. Bogdan → Antonia vs. Adina. `ai-log/etapa-13.md` în formatul celorlalte jurnale.
- [ ] **Step 3: Verificare finală completă**
  - `cd backend && npm test` → toate PASS.
  - `cd frontend && npm run lint && npm run build && node --test src/lib/` → fără erori.
  - Browser, temă luminoasă și întunecată, la 1440px și la 600px: `/`, `/piese/1`, coș, `/login`, `/register`, `/despre`, `/xyz` (404), toate paginile `/gestiune/*`. Focus vizibil cu Tab pe antet, rânduri, ferestre. Nicio eroare în consolă.
  - Scriptul de testid-uri din Task 5 Step 3 pe `/` (Antonia) → `[]`; pe `/piese/1` (Antonia) pentru `detail`, `detail-title`, `detail-edit`, `detail-delete` → `[]`.
  - `grep -ri "e11d74\|cta\b\|MariaDB" frontend/src` → nicio apariție vizibilă utilizatorului.
- [ ] **Step 4: Commit** `git commit -m "Etapa 13: redesign magazin, roluri si gestiune"`.
