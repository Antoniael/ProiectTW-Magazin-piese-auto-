# Redesign VYC PROD: magazin real + gestiune pentru admini

Data: 2026-12-14 · Stare: aprobat în conversație, în așteptarea recitirii finale

## 1. Intenție

Site-ul arată acum ca un panou tehnic de administrare, cu prea multe culori puternice, trei bare în antet și butoane de ștergere puse lângă butoanele de cumpărare. Antonia vrea ca **site-ul să arate și să se comporte ca un magazin online adevărat**. Pentru asta e nevoie de două lucruri:

- **cumpărătorii** văd un magazin curat: catalog, pagina piesei, coș, comandă;
- **administratorii** (Antonia, Adina) au, pe lângă magazin, o zonă de **Gestiune**: piese, facturi, clienți, furnizori, jurnal.

Proiectul e o lucrare de facultate verificată pe etape (tabelele S1–S12 din README). Redesign-ul **nu are voie să strice nicio cerință deja îndeplinită**.

## 2. Obiective, non-obiective, anti-obiective

**Obiective**
- Aspect de magazin: luminos, aerisit, text mare, o singură culoare de brand (violet).
- Două roluri reale, `client` și `admin`, aplicate și în server, nu doar în interfață.
- Catalogul se vede fără cont. Contul e cerut abia la finalizarea comenzii.
- Zona de Gestiune are un meniu propriu.

**Non-obiective**
- Poze reale ale pieselor, recenzii/stele, reduceri, promoții.
- Pagină „Comenzile mele” pentru cumpărători.
- Pagină de Contact.
- Promovarea unui utilizator la admin din interfață.

**Anti-obiective (ar însemna eșec chiar dacă „merge”)**
- Dispare sau se mută vreun `data-testid` de pe pagina pe care o verifică profesorul.
- Se schimbă regula de proprietate din Etapa 11, adică un admin ar putea modifica piesele altui admin.
- Un cumpărător poate citi facturi, clienți sau jurnalul apelând direct API-ul.
- Site-ul arată din nou „tehnic”: etichete mici scrise cu majuscule, mesaje despre MariaDB, trei bare în antet.

## 3. Constrângeri

- **Cerințe pe etape** care trebuie să rămână adevărate:
  - S1-R5: piesa indisponibilă arată diferit (clasa `.done`).
  - S1-R6: o coloană sub 700px.
  - S1-R7: focus vizibil și temă întunecată lizibilă.
  - S7: pe `/` există `form`, iar `item`, `item-toggle`, `item-delete` funcționează și persistă după refresh.
  - S8: rutele `/`, `/piese/:id`, `/despre`, `*`; `NavLink` cu `end` pe rădăcină; click pe titlul piesei deschide detaliul; `detail-edit` și `detail-delete` pe pagina piesei.
  - S11: regula de proprietate; rute protejate; logare/ieșire cu `login-*` și `logout`.
- **Lista completă a `data-testid` care rămân:** `detail`, `detail-delete`, `detail-edit`, `detail-title`, `empty`, `error`, `form`, `form-categorie_id`, `form-error`, `form-inStoc`, `form-submit`, `form-tip`, `form-title`, `item`, `item-delete`, `item-link`, `item-title`, `item-toggle`, `loading`, `login-email`, `login-error`, `login-password`, `login-submit`, `logout`, `nav`, `not-found`.
- **Baza de date folosită** e schema „legacy” `inventory_system` (vezi `docker-compose.yml`), cu tabelele `users`, `produse`, `categorii`, `furnizori`, `clienti`, `facturi`, `comenzi`, `user_log`.
  - `users.role` există deja: `enum('admin','operator','vanzator','client') DEFAULT 'client'`.
  - Backend-ul nu citește acum acest câmp.
- **Fișierul bazei de date** se aplică doar la crearea volumului Docker. Datele noi (conturi, categorii, mutarea pieselor) apar doar după `docker compose down -v` urmat de `docker compose up`. Asta trebuie scris în README.
- **Stack-ul nu se schimbă:** React 19 + Vite + react-router-dom 7, CSS global + CSS Modules, Express 5, MariaDB. Nu se adaugă biblioteci UI.
- **Pe calculatorul Antoniei portul 8080 e ocupat.** Site-ul rulează local cu `FRONTEND_PORT=8081`. Fișierele proiectului rămân pe 8080.

## 4. Abordări luate în calcul

| Abordare | Ce înseamnă | Compromis |
|---|---|---|
| **A. Roluri reale + catalog public separat** (aleasă) | Câmpul `role` existent intră în token. Se adaugă o rută nouă, doar de citire, `GET /catalog` (+ `/catalog/:id`), cu toate piesele tuturor. Rutele `/piese` rămân neschimbate și filtrate pe proprietar. Rutele de gestiune primesc o pază suplimentară pentru admin. | Cere modificări în bază, backend și frontend, dar nu atinge nimic din ce verifică etapele anterioare. |
| B. Roluri reale, `/piese` întoarce totul | Clienții primesc toate piesele direct din ruta existentă. | Mai simplu, dar schimbă regula de proprietate (S11). Respinsă. |
| C. Fără roluri, doar comutator vizual „Mod magazin / Mod gestiune” | Totul se face doar în frontend. | Un cumpărător nou ar vedea un magazin gol (fiecare vede doar piesele lui). Nu e un magazin real. Respinsă. |

**Al doilea compromis, ales explicit:** butoanele de administrare apar pe `/` (catalog) pentru adminul logat, doar pe piesele lui. Altfel S7 nu mai poate fi verificat pe `/`. Profesorul se loghează cu contul Antonia, afișat în caseta demo de pe pagina de login.

## 5. Ce s-a decis

### 5.1 Date și roluri
- **Conturi noi în `database/schema.sql`:**
  - Antonia, `antonia@vycprod.local`, rol `admin`;
  - Adina, `adina@vycprod.local`, rol `admin`;
  - ambele cu parola `parola123`, hash-uită cu bcrypt, ca la conturile demo.
- **Ana Demo (154) și Bogdan Demo (155)** devin `client`.
- **Toate piesele lui Ana Demo** (`produse.user_id = 154`) trec la Antonia.
- **Cele 2 piese ale lui Bogdan Demo** (`user_id = 155`, id-urile 502 și 503) trec la Adina. Așa, fiecare admină are piese, iar verificarea S11 (liste diferite, 404 pe piesele celeilalte) se face cu **Antonia vs. Adina**, în ambele sensuri. Rândurile S11 din README se actualizează în consecință.
- **Celelalte roluri vechi** (`operator`, `vanzator` și conturile vechi din date) rămân neatinse. Interfața tratează orice rol diferit de `admin` ca `client`.
- **Categorii atribuite după nume** (`produse.id_categorie`):
  - „Plăcuțe Frână…” → 1 Sistem Frânare;
  - „Filtru…” → 2 Filtre;
  - „Amortizor…” → 3 Suspensie;
  - „Ulei Motor…” → 4 Motor;
  - „Baterie…” → 6 Baterii;
  - „Far/Stop/Ilumin…” → 5 Iluminare, dacă există astfel de piese.
- **Înregistrarea** creează mereu `client`. Nu există nicio cale din interfață de a deveni admin.
- **Rolul circulă** în payload-ul JWT, în `user` de la login/register și în `GET /auth/me`.

### 5.2 Backend
- **Rute noi, publice, doar de citire:**
  - `GET /catalog` întoarce toate piesele, în aceeași formă ca `/piese`, plus `user_id` al proprietarului;
  - `GET /catalog/:id` întoarce o piesă.
- **Middleware nou `requireAdmin`:** după `requireAuth`, verifică rolul și răspunde 403 dacă nu e admin.
- **Paza pe rute:**

| Rută | Cine are acces |
|---|---|
| `/piese` (toate metodele) | admin |
| `/clienti`, `/furnizori`, `/log` | admin |
| `GET /facturi`, `GET /facturi/:id` | admin |
| `POST /facturi` | orice utilizator logat (comanda din coș) |
| `/categorii` | public, rămâne cum e |

- **La `POST /facturi` făcut de un client**, serverul ignoră `id_client` trimis și folosește doar `client{nume,telefon,email}` din formular.
- **Regula de proprietate pe `/piese` rămâne neatinsă.**

### 5.3 Aspect general (stilul „Atelier luminos”)
- **Fundal și culori:** fundal alb-lila foarte deschis, carduri albe rotunjite (rază ~14px), umbre fine. O singură culoare de brand: violet `#7c3aed`. Rozul dispare complet, inclusiv de pe butoanele de coș, care devin violet.
- **Culori de stare:** verde pentru în stoc, chihlimbar pentru stoc redus, gri pentru epuizat.
- **Text:**
  - text normal 17–18px;
  - numele piesei în listă 19px;
  - prețul în listă 24px;
  - detaliile de sub nume ~15–16px;
  - titlurile de pagină proporțional mai mari.
- **Fonturi:** Plus Jakarta Sans pentru titluri, Inter pentru text, ambele din Google Fonts. JetBrains Mono rămâne doar pentru codul piesei.
- **Mod întunecat:** păstrat și refăcut în același stil (fundal aproape negru-violet, carduri gri-închis, violet luminos). Se comută cu o pictogramă lună/soare în antet. Logica actuală (`localStorage` + `prefers-color-scheme`) rămâne.
- **Pictograme pe categorie** în loc de poze: un desen SVG pe fundal colorat, câte unul pentru fiecare dintre cele 6 categorii, plus unul generic pentru piesele fără categorie.

### 5.4 Antet și subsol
- **Bara 1:**
  - logo VYC PROD;
  - căutare mare (se păstrează scurtătura `/`);
  - „Mașina ta: Dacia Logan”, dacă e aleasă o mașină;
  - „Contul meu”, cu meniu: nume, Ieșire (`logout`); nelogat, apar Autentificare și Cont nou;
  - butonul de temă;
  - coșul, cu număr de produse și total.
- **Bara 2 (`nav`):** Catalog (`NavLink` cu `end`), Despre și, doar la admini, Gestiune.
- **Dispar:** bara de utilitate (livrare, garanție, telefon), „Stoc live MariaDB” și orice mesaj de beneficii (livrare/retur/piese verificate).
- **Subsolul** are un singur rând: „VYC PROD © 2026” și linkurile Catalog și Despre.

### 5.5 Catalog (`/`, public)
- **Fără bandă de sus.** Imediat sub antet începe un layout pe două coloane:
  - **stânga (~260px), lipită pe ecran la scroll:** caseta Categorii, cu „Toate piesele” și cele 6 categorii, fiecare cu număr de piese și cea activă evidențiată; sub ea, caseta „Mașina ta”, cu marcă, model și butonul „Arată piese compatibile”;
  - **dreapta:** titlul (categoria activă și numărul de rezultate), comutatorul „Doar în stoc”, sortarea, apoi lista.
- **Mașina aleasă** se ține minte în `localStorage`, până e ștearsă cu un „×”.
- **Sortare:** Relevanță (în stoc întâi), Preț crescător, Preț descrescător, Nume A–Z.
- **Lista:** o piesă pe rând, pe toată lățimea. Pe fiecare rând, în ordine:
  1. pictograma categoriei;
  2. numele piesei (`item-title` în `item-link`), iar sub el mașina (albastru), categoria, furnizorul (dacă există) și codul `AP-00{id}`;
  3. starea stocului: „În stoc” + bucăți, „Stoc redus” sub 5, sau „Stoc epuizat”;
  4. prețul, cu „cu TVA”;
  5. butonul „În coș”, gri și dezactivat la stoc epuizat.
- **Piesa indisponibilă** păstrează clasa `.done` și arată estompată.
- **Paginare:** câte 20 de piese pe pagină, cu pagini numerotate.
- **Când e logat un admin, în plus:**
  - butonul „+ Adaugă piesă” deasupra listei, care deschide fereastra cu formularul (`form`). *Decizia constructorului:* fereastra (și `form` cu toate `form-*`) e **mereu prezentă în pagină pentru admin, doar ascunsă** până la deschidere. Așa, `querySelectorAll` de la S7-R6 o găsește fără click. La fel pentru fereastra deschisă din `detail-edit`;
  - pe rândurile pieselor lui: comutatorul de stoc (`item-toggle`) și „Șterge” (`item-delete`), cu fereastră de confirmare.
- **Piesele altui admin** se văd ca la un cumpărător.
- **Sursa listei** e `/catalog` pentru toți. Acțiunile de admin folosesc rutele `/piese` existente.
- **Telefon (sub 700px):**
  - coloana din stânga se ascunde după un buton „Filtre”, care o deschide peste pagină;
  - rândurile se strâng: pictograma și numele sus, prețul și „În coș” dedesubt.

### 5.6 Pagina piesei (`/piese/:id`, publică)
- **Sus, pe două coloane:**
  - stânga: pictograma categoriei, mare;
  - dreapta: numele (`detail-title`), mașina, codul, starea stocului, prețul mare, selectorul de cantitate și „Adaugă în coș”.
- **Dedesubt:** tabelul de specificații (cod, categorie, furnizor, compatibilitate, descriere).
- **Proprietarul admin** vede și „Editează” (`detail-edit`), care deschide aceeași fereastră de formular, și „Șterge” (`detail-delete`), cu confirmare.
- **„Vizualizate recent”** în locul pieselor similare:
  - ultimele 4 piese deschise, salvate în `localStorage`;
  - fără piesa curentă;
  - secțiunea nu apare dacă lista e goală.
- **ID-ul inexistent și linkul „înapoi”** (S8-R5) rămân.

### 5.7 Coș și comandă
- **Panoul lateral din dreapta** rămâne, restilizat: text mare, buton mare „Finalizează comanda”.
- **Poți adăuga în coș și fără cont.** Coșul trebuie să supraviețuiască login-ului.
- **Fără cont, „Finalizează comanda”** duce la login, apoi te întoarce la coș cu tot ce aveai.
- **Formularul pentru client:** nume, telefon, email, precompletate din cont. Lista de clienți existenți apare doar la admini.
- **Comanda** se salvează ca factură prin `POST /facturi`. Apare la admin în Facturi.

### 5.8 Autentificare și Cont nou
- **Pagina e împărțită în două:**
  - stânga: panou lila cu logo și un mesaj de bun venit;
  - dreapta: formularul.
- **Antetul complet nu apare** pe aceste pagini.
- **Sub formularul de login**, o casetă discretă cu un cont demo de admin (Antonia) și unul de client (Ana).
- **Atributele `login-*` rămân.**

### 5.9 Gestiune (doar admin, `/gestiune/...`)
- **Layout:** meniu fix în stânga, conținutul în dreapta, iar jos în meniu „← Înapoi la magazin”.
- **Intrările din meniu:**
  - **Panou** (`/gestiune`): numărul de piese ale adminului (total, în stoc, stoc redus, epuizate), plus cifrele **întregului magazin**: numărul de facturi, valoarea vânzărilor și ultimele 5 facturi. Facturile nu au proprietar, așa că ambele admine văd toate facturile.
  - **Piesele mele:** aceeași listă de rânduri ca în catalog, doar cu piesele adminului (din `/piese`), cu „+ Adaugă piesă”, comutator, Editează și Șterge cu confirmare. Formularul se deschide într-o fereastră.
  - **Facturi:** structura de acum (lista și căutarea în stânga, detaliul în dreapta), restilizată, plus butonul „Tipărește factura” (`window.print` cu stil de tipar).
  - **Clienți:** listă + adăugare.
  - **Furnizori:** listă + adăugare.
  - **Jurnal activitate:** jurnalul `user_log`.
- **Rutele vechi `/facturi` și `/parteneri`** redirecționează spre noile pagini din Gestiune.
- **Un cumpărător care deschide orice `/gestiune/...`** e trimis în catalog.

### 5.10 Alte pagini
- **Despre și 404:** același conținut, în noul stil. 404 păstrează `not-found` și un buton „Înapoi la catalog”.

## 6. Ce rămâne la latitudinea constructorului

- Organizarea CSS: ce rămâne în `index.css` și ce trece în CSS Modules. Variabilele de design trebuie să rămână centralizate.
- Desenul exact al pictogramelor SVG și nuanțele de fundal pe categorie.
- Forma exactă a ferestrelor (modal) și a meniului „Contul meu”, cu condiția să fie accesibile: focus prins în fereastră, închidere cu Esc, `aria-*`.
- Dacă `/catalog` paginează în server sau trimite tot și filtrează în client. Volumul e mic, ~500 de piese.
- Textele de pe panoul lila de la login și din „Despre”.
- Actualizarea README (secțiune nouă + tabel de verificare) și a jurnalului AI pentru această etapă.
- Cum se aplică modificările de date în `schema.sql` (editare directă a INSERT-urilor sau UPDATE-uri la final), verificarea stocului la comandă și dacă o comandă a unui client refolosește un rând existent din `clienti`.

## 7. Verificare la final

- Toate atributele `data-testid` din §3 există pe paginile lor, verificat cu `querySelectorAll` după logarea ca Antonia pe `/` și `/piese/:id`.
- Un client nou poate naviga, adăuga în coș și plasa o comandă, dar nu vede Gestiune. Apelurile directe la `/facturi`, `/clienti`, `/log` și `/piese` îi întorc 403.
- Antonia nu poate modifica piesele Adinei (502, 503) și nici invers, nici prin interfață, nici prin API (404).
- Sub 700px totul e pe o coloană. Modul întunecat e lizibil. Focusul e vizibil.
