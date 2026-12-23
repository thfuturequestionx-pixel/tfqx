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

- Backend: `MONGO_USER`, `MONGO_PASSWORD` (docker compose), or `MONGODB_URI` without compose; `MONGODB_DB`, `HOST_USERNAME`, `HOST_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRE_MINUTES`, `CORS_ORIGINS`, `MAX_UPLOAD_MB`, `MAX_STORAGE_MB`, `DOCS_ENABLED`, `UPLOAD_DIR` (legacy, see below), `PORT`.
- `DOCS_ENABLED`: `true` serves the interactive API docs at `/docs` and `/redoc` and the schema at `/openapi.json`. The default is `false`, which serves none of them. `backend/.env.example` sets it to `true` for local work; leave it unset or `false` in production, because the docs list every endpoint, host-only ones included.
- Frontend: `API_URL` (address of the API, used at build time for the proxy) and `NEXT_PUBLIC_SITE_URL` (the site's public address, for metadata and the sitemap).

## File storage (MongoDB GridFS)

Uploaded files (project cover and link images, Capital Forum report PDFs, event images and team photos) are stored **in the database**, in MongoDB GridFS (bucket `uploads`: collections `uploads.files` and `uploads.chunks`), so they survive restarts and redeploys on hosts without a persistent disk, such as Render's free plan. No disk needs to be attached. Their addresses are unchanged: `/files/<name>`, served by the API with long-lived caching and byte ranges (so PDFs open in Safari). The planned video cover feature will use the same storage.

- `MAX_STORAGE_MB` (default `400`) caps the total size of stored files. MongoDB Atlas's free M0 tier has 512 MB **in all** (data and files together), so the default leaves room for the rest of the data. When the cap is reached, uploads are refused with "Storage is almost full. Delete unused files or ask the host admin." Files are deleted automatically when nothing on the site uses them any more (a project, event or team entry is deleted, or its file replaced).
- **The free Atlas tier has no backups.** Uploaded files now live in the same database, so losing it loses them too. Keep copies of important files (report PDFs, photos), or move to a paid tier with backups.
- The database user needs read and write access to the database (it already has it for the rest of the data). If it can't write the `uploads.*` collections, uploads fail with a clear message and the API log says which permission is missing.

Older uploads saved on disk (`UPLOAD_DIR`, `/data/uploads` in the Docker image) are still served as a fallback when a file isn't in GridFS, so local files from before keep working. To copy them into GridFS (local docker-compose data only; a fresh deployment has nothing to copy), from `backend/`, first the dry run:

```bash
docker compose exec -T api python - < scripts/migrate_uploads_to_gridfs.py
```

Then, after reading the summary:

```bash
docker compose exec -T api python - --apply < scripts/migrate_uploads_to_gridfs.py
```

It never overwrites a file already in GridFS and never deletes the originals.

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

## Live data and caching

The backend sleeps on Render's free plan and takes 30-60 seconds to wake, so the public pages are built to survive it:

- **Fetching.** Public lists (projects and Capital Forum reports, openings, events, team) go through `publicGet` in `frontend/src/lib/api.ts`. Each attempt times out after 25 seconds. Network errors and 502/503/504 are retried twice. The affected pages set `maxDuration = 60` so the retries can finish on Vercel.
- **Caching.** Responses are cached by Next.js with a tag (`projects`, `openings`, `events`, `team`) for 60 seconds. After that, the last good copy is served while a fresh one is fetched in the background. Only successful responses are ever cached, so a failed refresh keeps the previous data. The pages themselves are rendered per request, so a failure is never stored as a page.
- **When the backend can't be reached** and nothing is cached yet, a section shows a short "taking a moment to load" note with a Refresh button instead of disappearing. A section whose list is genuinely empty is still hidden.
- **Changes in /host show up right away.** After every save, publish/hide, reorder or delete of projects, reports, openings, events or team entries, the dashboard calls the server action `refreshPublicPages` (`frontend/src/app/actions.ts`). The action checks the host's login token with the backend (`GET /api/auth/me`) and only then expires the matching cache tag. No secret or extra environment variable is needed. Edits made straight against the API, not through /host, show up within 60 seconds.
- **Health check for keep-alive monitors:** `GET /api/health` (on the live site `https://tfqxofficial.in/api/health`, through the `/api` rewrite) returns `{"status": "ok", "database": true}`. No login is needed and nothing sensitive is returned. `database` is `false` when MongoDB doesn't answer a ping within about 2 seconds; the status code is 200 either way.

Tests: `cd frontend && npm test` (Node's built-in test runner) and `cd backend && python -m unittest discover -s tests -v` (standard library only; run it where the backend's requirements are installed, e.g. the Docker image).

## Team (managed in /host)

The people on the About page and the home page team strip are managed in the `/host` dashboard, **Team** tab: add a person or an open role ("We're hiring" card, linking to Openings), upload a photo, show or hide an entry, move it up or down, and remove it. Uploaded photos are cropped to a square, resized to 800px, converted to WebP and stripped of all metadata (including phone location data) automatically. Changes appear on the website right away (see Live data and caching below).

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
