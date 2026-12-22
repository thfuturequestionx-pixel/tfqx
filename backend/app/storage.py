"""File storage in MongoDB GridFS (bucket "uploads": collections uploads.files and uploads.chunks).

Uploaded files used to live on the server's disk (UPLOAD_DIR). Hosting plans without a persistent
disk (e.g. Render's free plan) wipe that disk on every restart or redeploy, so files are now stored
in the database itself. Public URLs are unchanged: /files/<generated name> (see routers/files.py).

Each GridFS file has the generated name as its `filename` (unique index) and
metadata {"content_type": ..., "size": ...}. The total stored size is capped by MAX_STORAGE_MB.
"""

import logging
import re
from typing import AsyncIterator

from fastapi import HTTPException, status
from gridfs import AsyncGridFSBucket
from gridfs.errors import NoFile
from pymongo.errors import OperationFailure

from .config import Settings

logger = logging.getLogger("tfqx")

BUCKET = "uploads"
FILES = f"{BUCKET}.files"
CHUNK = 255 * 1024  # GridFS default chunk size; also the size we stream in

# The only names the upload endpoints generate: 32 hex characters (optionally "team-" first) and
# one of the extensions they produce. Anything else is never stored or served.
NAME_RE = re.compile(r"^(?:team-)?[0-9a-f]{32}\.(?:jpg|png|webp|pdf)$")
CONTENT_TYPES = {
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".pdf": "application/pdf",
}

STORAGE_FULL = "Storage is almost full. Delete unused files or ask the host admin."
NO_PERMISSION = (
    "File storage isn't available: the database user isn't allowed to store files. "
    "Ask the host admin to give it read and write access to the database."
)


def content_type_for(name: str) -> str | None:
    """The served type for a valid generated name, from its extension."""
    if not NAME_RE.match(name):
        return None
    return CONTENT_TYPES[name[name.rindex("."):]]


def bucket(db) -> AsyncGridFSBucket:
    return AsyncGridFSBucket(db, bucket_name=BUCKET, chunk_size_bytes=CHUNK)


async def ensure_indexes(db) -> None:
    """Unique filename index (idempotent). A missing permission is logged clearly, not hidden."""
    try:
        await db[FILES].create_index("filename", unique=True)
    except OperationFailure as err:
        logger.error(
            "Could not create the GridFS index on %s (%s). Uploads will fail until the database user "
            "is allowed to read and write the %s.files and %s.chunks collections.",
            FILES, err.details.get("errmsg") if err.details else err, BUCKET, BUCKET,
        )


async def used_bytes(db) -> int:
    """Total size of all stored files (sums the `length` of each file document)."""
    cursor = await db[FILES].aggregate([{"$group": {"_id": None, "total": {"$sum": "$length"}}}])
    rows = await cursor.to_list(1)
    return int(rows[0]["total"]) if rows else 0


def _limit(settings: Settings) -> int:
    return settings.max_storage_mb * 1024 * 1024


def _permission_error(err: OperationFailure) -> HTTPException:
    logger.error("GridFS operation refused by the database: %s", err)
    return HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, NO_PERMISSION)


async def save_bytes(db, settings: Settings, name: str, data: bytes, content_type: str) -> None:
    """Store a whole file (processed images are small). Refuses if the storage cap would be passed."""
    try:
        if await used_bytes(db) + len(data) > _limit(settings):
            raise HTTPException(status.HTTP_507_INSUFFICIENT_STORAGE, STORAGE_FULL)
        await bucket(db).upload_from_stream(
            name, data, metadata={"content_type": content_type, "size": len(data)}
        )
    except OperationFailure as err:
        raise _permission_error(err)


async def save_stream(
    db, settings: Settings, name: str, chunks: AsyncIterator[bytes], content_type: str, max_bytes: int, too_big: str
) -> int:
    """Store a file chunk by chunk (PDFs), never holding it all in memory. Stops and removes the
    partial file if it passes max_bytes (413, `too_big`) or the storage cap (507). Returns its size."""
    try:
        used = await used_bytes(db)
        if used >= _limit(settings):
            raise HTTPException(status.HTTP_507_INSUFFICIENT_STORAGE, STORAGE_FULL)
        grid_in = bucket(db).open_upload_stream(name, metadata={"content_type": content_type})
        size = 0
        try:
            async for chunk in chunks:
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(413, too_big)
                if used + size > _limit(settings):
                    raise HTTPException(status.HTTP_507_INSUFFICIENT_STORAGE, STORAGE_FULL)
                await grid_in.write(chunk)
        except BaseException:
            await grid_in.abort()
            raise
        await grid_in.close()
        await db[FILES].update_one({"_id": grid_in._id}, {"$set": {"metadata.size": size}})
        return size
    except OperationFailure as err:
        raise _permission_error(err)


async def open_file(db, name: str):
    """The stored file as an AsyncGridOut (seek/read), or None when GridFS doesn't have it."""
    try:
        return await bucket(db).open_download_stream_by_name(name)
    except NoFile:
        return None


async def delete_file(db, name: str) -> None:
    """Remove a stored file by name (no-op if it isn't there)."""
    doc = await db[FILES].find_one({"filename": name}, {"_id": 1})
    if doc:
        try:
            await bucket(db).delete(doc["_id"])
        except NoFile:
            pass  # removed by someone else in the meantime
