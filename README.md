# tfqx
TFQX (The Future Question Xplained) website. TFQX is a Strategy & Analytics Lab working across Strategy, Finance, Data & Analytics, and Market & Business Intelligence.

## Running it locally

`frontend/` is the Next.js site; `backend/` is the FastAPI API with MongoDB. Both must run (and be deployed) together: the site proxies `/api/*` and `/files/*` to the API.

You need Docker with Docker Compose v2 (`docker compose`), and Node.js 20.9 or later with npm. Each block below starts from the repository root, and each needs its own terminal: `docker compose up` and `npm run dev` keep running until you stop them with Ctrl+C.

Backend (API on http://localhost:8000; docs at /docs when `DOCS_ENABLED=true`):

```bash
cd backend
cp .env.example .env
docker compose up --build
```

Before the first `docker compose up`, edit `backend/.env` and replace the three `change-me…` values: `MONGO_PASSWORD`, `HOST_PASSWORD` (at least 8 characters) and `JWT_SECRET` (at least 32 characters). The placeholders are long enough to pass the checks, so the API would start with them; don't leave them in. To make a random value, run `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`.

Frontend (site on http://localhost:3000), in a second terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The defaults in `.env.local` (`API_URL=http://localhost:8000`, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`) work as they are for local use. For a production build, run `npm run build` and then `npm start` instead of `npm run dev`. If you change either value, restart `npm run dev` (or rebuild): they are read at startup and build time.

`npm run lint` should pass with no errors.

The admin dashboard is at http://localhost:3000/host. Sign in with `HOST_USERNAME` (default `host`) and `HOST_PASSWORD` from `backend/.env`. A new database is empty: Work, Openings and Capital Forum show empty states until you add projects, openings and reports in the dashboard.

To stop the backend, press Ctrl+C, or run `docker compose down` in `backend/`. The database and uploads are kept in Docker volumes; `docker compose down -v` deletes them.

MongoDB sets its password only when its volume is first created. If you change `MONGO_PASSWORD` later, the API can no longer log in to the database. Either change it back, or reset the local database with `docker compose down -v`, which deletes all local data.

## Environment variables

Every variable is listed, with comments, in `backend/.env.example` and `frontend/.env.example`.

- Backend: `MONGO_USER`, `MONGO_PASSWORD` (docker compose), or `MONGODB_URI` without compose; `MONGODB_DB`, `HOST_USERNAME`, `HOST_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRE_MINUTES`, `CORS_ORIGINS`, `MAX_UPLOAD_MB`, `DOCS_ENABLED`, `UPLOAD_DIR`, `PORT`.
- `DOCS_ENABLED`: `true` serves the interactive API docs at `/docs` and `/redoc` and the schema at `/openapi.json`. The default is `false`, which serves none of them. `backend/.env.example` sets it to `true` for local work; leave it unset or `false` in production, because the docs list every endpoint, host-only ones included.
- Frontend: `API_URL` (address of the API, used at build time for the proxy) and `NEXT_PUBLIC_SITE_URL` (the site's public address, for metadata and the sitemap).

Uploaded files (project images, report PDFs, event images and team photos) are stored on disk under `UPLOAD_DIR` (`/data/uploads` in the Docker image), so the API needs a persistent disk or volume mounted there. Without one, every upload is lost when the server restarts or redeploys. `docker-compose.yml` mounts the `api_uploads` volume; on a hosting service, attach a persistent disk at `/data/uploads`.

Images uploaded in `/host` are cleaned before they are stored (since 18 December 2026): rotated upright, stripped of all metadata such as phone GPS location, resized (team photos to an 800px square; project and event images to at most 1600px on the longest side) and saved as WebP. PDFs are stored exactly as uploaded. Images uploaded before then were left untouched and may still carry metadata; to clean one, upload it again in `/host`.

## Category migration (one-off)

The four areas are Strategy, Finance, Data & Analytics and Market & Business Intelligence. Older data may use the retired names "Analytics" and "Market Intelligence". The API reads them as "Data & Analytics" and "Market & Business Intelligence" either way; this script renames them in the database (projects and openings). It is a dry run unless `--apply` is given. Take a database backup first.

Run these in `backend/`, with the stack running. First the dry run:

```bash
cd backend
docker compose exec -T api python - < scripts/migrate_categories.py
```

Then, after checking the counts, still in `backend/`:

```bash
docker compose exec -T api python - --apply < scripts/migrate_categories.py
```

## Openings seed (one-off)

`backend/scripts/seed_openings.py` makes sure the "Associates" and "Directorates" openings exist and are open, with their application form links and time commitment. It renames an existing "Junior Analyst" opening to "Associates" (keeping everything else about it) instead of creating a second one, touches no other opening, and is safe to run more than once. It is a dry run unless `--apply` is given. Take a database backup first.

With the stack running, in `backend/`, first the dry run:

```bash
cd backend
docker compose exec -T api python - < scripts/seed_openings.py
```

Then, after reading its summary, still in `backend/`:

```bash
docker compose exec -T api python - --apply < scripts/seed_openings.py
```

Without Docker, from `backend/` on any machine with Python 3 and `pip install pymongo`, using the production connection string (it is never printed):

```bash
MONGODB_URI="<connection string>" MONGODB_DB="tfqx" python scripts/seed_openings.py
```

```bash
MONGODB_URI="<connection string>" MONGODB_DB="tfqx" python scripts/seed_openings.py --apply
```

## Team (managed in /host)

The people on the About page and the home page team strip are managed in the `/host` dashboard, **Team** tab: add a person or an open role ("We're hiring" card, linking to Openings), upload a photo, show or hide an entry, move it up or down, and remove it. Uploaded photos are cropped to a square, resized to 800px, converted to WebP and stripped of all metadata (including phone location data) automatically. Changes appear on the website within about a minute.

While nothing is published in the Team tab (or the API can't be reached), the website shows the built-in list in `frontend/src/lib/team.ts`, so the page never goes blank. Once any entry is published, the dashboard's list is used instead.

### Team seed (one-off)

`backend/scripts/seed_team.py` loads the current team into the database so it can be edited in `/host`: Kartikey and Saumya (leadership), Saniya Singh and three open director roles (directorates), and an "Associates" open role saved as hidden. It only creates entries that are missing, never changes existing ones, touches nothing else, and is safe to run more than once. It is a dry run unless `--apply` is given.

With the stack running, in `backend/`, first the dry run:

```bash
cd backend
docker compose exec -T api python - < scripts/seed_team.py
```

Then, after reading its summary, still in `backend/`:

```bash
docker compose exec -T api python - --apply < scripts/seed_team.py
```

Without Docker, from `backend/` on any machine with Python 3 and `pip install pymongo`:

```bash
MONGODB_URI="<connection string>" MONGODB_DB="tfqx" python scripts/seed_team.py --apply
```
