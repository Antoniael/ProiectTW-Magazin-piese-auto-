# Stage 12: AI log

## Tools
- Gemini (AI assistant)

## Conversations
- https://gemini.google.com (Discuție despre containerizarea completă a aplicației cu Docker Compose: `Dockerfile` pentru backend cu utilizator non-root `node`, `Dockerfile` multi-step pentru frontend cu Vite build + `nginx:1.27-alpine`, configurarea `nginx.conf` cu `try_files` pentru React Router, diferența dintre rețeaua internă Docker (`db:3306`) și adresa din browser (`VITE_API_URL=http://localhost:3001`), și reîncercările de conectare la MariaDB din `server.js`).

## Key requests
### 1. Pregătirea backendului și `Dockerfile` pentru Node.js
- **Asked:** Cum se adaptează `backend/src/server.js` pentru pornirea în Docker și cum se scrie un `Dockerfile` optimizat și sigur pentru backend.
- **Got:** Funcția `asteaptaDb()` cu 10 reîncercări în `server.js`, `backend/.dockerignore` și `backend/Dockerfile` care copiază întâi `package*.json`, rulează `npm ci --omit=dev` și pornește procesul ca `USER node` (non-root).

### 2. Build multi-step și configurare `nginx` pentru React Router
- **Asked:** Cum se construiește o imagine ușoară de producție pentru frontend fără Node în imaginea finală și cum se evită eroarea 404 la refresh pe rutele SPA.
- **Got:** `frontend/Dockerfile` în 2 pași (`node:22-alpine AS build` cu `ARG VITE_API_URL`, apoi `nginx:1.27-alpine`), `frontend/.dockerignore` și `frontend/nginx.conf` cu `try_files $uri $uri/ /index.html;` și caching pe `/assets/`.

### 3. Orchestrarea celor 3 servicii în `docker-compose.yml`
- **Asked:** Cum se leagă `db`, `backend` și `frontend` în `docker-compose.yml` cu variabile obligatorii și ordine de pornire.
- **Got:** `docker-compose.yml` cu `depends_on: db: condition: service_healthy`, `DB_HOST: db`, `CORS_ORIGIN: http://localhost:${FRONTEND_PORT:-8080}`, `VITE_API_URL: http://localhost:${BACKEND_PORT:-3001}` și actualizarea `.env.example`.

## What I learned / what did not work
- Am înțeles diferența esențială dintre rețeaua internă Compose (unde backendul vorbește cu `db:3306`) și codul React rulat în browser (care are nevoie de `http://localhost:3001` la momentul `npm run build` prin `ARG VITE_API_URL`).
- Am învățat de ce `nginx` trebuie configurat explicit cu `try_files $uri $uri/ /index.html;` pentru ca reîncărcarea unei pagini precum `/piese/1` să nu dea 404.
- Am verificat că `npm ci` necesită fișierele `package-lock.json` sincronizate și prezente în repository.
