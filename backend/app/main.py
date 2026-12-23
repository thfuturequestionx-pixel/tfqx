import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient

from .config import get_settings
from . import storage
from .routers import applications, auth, enquiries, events, file_serving, openings, projects, team, uploads

logger = logging.getLogger("tfqx")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    client = AsyncMongoClient(settings.mongodb_uri, tz_aware=True, serverSelectionTimeoutMS=5000)
    try:
        await client.admin.command("ping")
    except Exception:
        logger.error(
            "Could not connect to MongoDB. Check MONGODB_URI, and that your current IP "
            "address is allowed under Network Access in MongoDB Atlas."
        )
        raise
    app.state.db = client[settings.mongodb_db]
    await app.state.db.projects.create_index([("featured", -1), ("created_at", -1)])
    await app.state.db.projects.create_index([("views", -1), ("created_at", -1)])
    await app.state.db.projects.create_index("category")
    await app.state.db.projects.create_index("author_type")
    await app.state.db.projects.create_index("kind")
    await app.state.db.enquiries.create_index([("created_at", -1)])
    await app.state.db.enquiries.create_index("status")
    await app.state.db.openings.create_index([("status", 1), ("order", 1), ("created_at", 1)])
    # One application per email per position, enforced by the database itself
    await app.state.db.applications.create_index([("opening_id", 1), ("email", 1)], unique=True)
    await app.state.db.applications.create_index([("created_at", -1)])
    await app.state.db.applications.create_index("status")
    # Events: the public upcoming / past split and the host's list
    await app.state.db.events.create_index([("status", 1), ("finishes_at", 1), ("starts_at", 1)])
    await app.state.db.events.create_index([("starts_at", -1)])
    # Team: the public list (published, by section and order)
    await app.state.db.team.create_index([("status", 1), ("section", 1), ("order", 1)])
    # Uploaded files (GridFS bucket "uploads"): one file per generated name
    await storage.ensure_indexes(app.state.db)
    yield
    await client.close()


app = FastAPI(
    title="TFQX API",
    lifespan=lifespan,
    # DOCS_ENABLED=false (the default): /docs, /redoc and /openapi.json are not served at all
    docs_url="/docs" if settings.docs_enabled else None,
    redoc_url="/redoc" if settings.docs_enabled else None,
    openapi_url="/openapi.json" if settings.docs_enabled else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def nosniff(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(enquiries.router)
app.include_router(openings.router)
app.include_router(applications.router)
app.include_router(events.router)
app.include_router(team.router)
app.include_router(uploads.router)
app.include_router(file_serving.router)  # /files/<name>, from GridFS (legacy folder as fallback)


@app.get("/api/health")
async def health(request: Request):
    """For uptime / keep-alive monitors. No login, nothing sensitive. Always 200 while the API runs;
    `database` says whether MongoDB answered a ping within about 2 seconds."""
    try:
        await asyncio.wait_for(request.app.state.db.command("ping"), timeout=2)
        database = True
    except Exception:
        database = False
    return {"status": "ok", "database": database}