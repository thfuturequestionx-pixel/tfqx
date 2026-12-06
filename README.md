# tfqx
TFQX (The Future Question Xplained) is a student-led Strategy & Analytics Lab. We help startups answer real business questions through strategy, data and market intelligence, delivered by student teams, with structured analysis and evidence-backed recommendations.

## Running it locally

`frontend/` is the Next.js site; `backend/` is the FastAPI API with MongoDB. Both must run (and be deployed) together: the site proxies `/api/*` and `/files/*` to the API.

Backend (API on http://localhost:8000; docs at /docs when `DOCS_ENABLED=true`):

```bash
cd backend
cp .env.example .env   # fill in MONGO_PASSWORD, HOST_PASSWORD, JWT_SECRET (see the comments)
docker compose up --build
```

Frontend (site on http://localhost:3000):

```bash
cd frontend
cp .env.example .env.local   # API_URL and NEXT_PUBLIC_SITE_URL
npm install
npm run dev                  # or: npm run build && npm start
```

`npm run lint` should pass with no errors. The admin dashboard is at `/host`.

## Environment variables

Every variable is listed, with comments, in `backend/.env.example` and `frontend/.env.example`.

- Backend: `MONGO_USER`, `MONGO_PASSWORD` (docker compose), or `MONGODB_URI` without compose; `MONGODB_DB`, `HOST_USERNAME`, `HOST_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRE_MINUTES`, `CORS_ORIGINS`, `MAX_UPLOAD_MB`, `DOCS_ENABLED`, `UPLOAD_DIR`, `PORT`.
- `DOCS_ENABLED`: `true` serves the interactive API docs at `/docs` and `/redoc` and the schema at `/openapi.json`. The default is `false`, which serves none of them. `backend/.env.example` sets it to `true` for local work; leave it unset or `false` in production, because the docs list every endpoint, host-only ones included.
- Frontend: `API_URL` (address of the API, used at build time for the proxy) and `NEXT_PUBLIC_SITE_URL` (the site's public address, for metadata and the sitemap).

Uploaded files (project images, report PDFs) are stored on disk under `UPLOAD_DIR`, so the API needs a persistent disk or volume.

## Category migration (one-off)

Older data may use the area names "Analytics" and "Market Intelligence". The API reads them as "Data & Analytics" and "Market & Business Intelligence" either way; this script renames them in the database (projects and openings). It is a dry run unless `--apply` is given. Take a database backup first.

```bash
cd backend
docker compose exec -T api python - < scripts/migrate_categories.py
```

```bash
docker compose exec -T api python - --apply < scripts/migrate_categories.py
```
