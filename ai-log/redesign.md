# Redesign: AI log

## Tools
- Claude Code (asistent AI în terminal)

## Conversations
- Sesiune Claude Code locală (discuție de design cu întrebări cu variante de răspuns, document de design, plan de implementare pe 9 pași, apoi implementare pas cu pas cu verificare în browser).

## Key requests
### 1. Designul magazinului
- **Asked:** Să arate ca un magazin adevărat: catalog pe rânduri (o piesă pe linie), categoriile și căutarea după mașină în stânga, text mai mare, antet pe două bare, fără banner.
- **Got:** Un document de design (`docs/superpowers/specs/2026-12-14-redesign-magazin-design.md`) cu deciziile luate prin întrebări cu variante, apoi un sistem de design nou (violet `#7c3aed`, Plus Jakarta Sans + Inter, temă întunecată) și componente comune: fereastră (`Modal`), confirmare, pictograme pe categorie.

### 2. Cumpărători și administratori
- **Asked:** Două tipuri de utilizatori; Antonia și Adina administratori, conturile noi cumpărători; catalog public separat.
- **Got:** Rolul în JWT, middleware `requireAdmin` (403), ruta publică `/catalog`, piesele lui Bogdan mutate la Adina, categorii pe piese și teste automate cu `node:test` (`backend/test/api.test.js`).

### 3. Coș, comandă și Gestiune
- **Asked:** Coș în panou lateral, comandă cu login la final, pagina piesei ca în magazin, „Vizualizate recent” și o zonă de Gestiune cu meniu în stânga.
- **Got:** Coșul păstrat peste login, date de livrare precompletate, pagina piesei cu cantitate și specificații, zona `/gestiune` (Panou, Piesele mele, Facturi cu tipărire, Clienți, Furnizori, Jurnal).

## What I learned / what did not work
- Rolul trebuie verificat în server, nu doar ascuns în interfață: un cumpărător care apelează direct API-ul primește 403.
- Testele `data-testid` cer ca formularul să existe în pagină fără click, așa că fereastra „Adaugă piesă” este ascunsă, nu demontată.
- `node --test test/` nu merge pe Node 24; am folosit forma cu glob `node --test "test/*.test.js"`.
- Ordinea fișierelor CSS contează: stilurile globale trebuie încărcate înaintea modulelor componentelor, altfel le suprascriu.
