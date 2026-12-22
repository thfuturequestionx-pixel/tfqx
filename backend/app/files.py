"""Deleting uploaded files that nothing uses any more.

Rule: when a project, event or team entry is deleted, or one of its files is replaced or removed,
each /files/<name> it no longer uses is deleted, but only if no other document still references the
same URL: project cover_image, project links[].url, project report_file, event image or team photo.
The document being changed is the only one left out of that check. The file is removed from GridFS
and, for files from before GridFS, from the legacy upload directory too.
"""

from pathlib import Path

from bson import ObjectId

from . import storage
from .config import Settings

# Every place a /files/ URL can be stored: (collection, query that matches a document using `url`)
_REFERENCES = (
    ("projects", lambda url: {"$or": [{"cover_image": url}, {"links.url": url}, {"report_file": url}]}),
    ("events", lambda url: {"image": url}),
    ("team", lambda url: {"photo": url}),
)


def _name(url: str | None) -> str | None:
    """The generated file name of a /files/ URL, or None for anything else (site paths, web links)."""
    if not url or not url.startswith("/files/"):
        return None
    name = url[len("/files/"):]
    return name if storage.NAME_RE.match(name) else None


async def is_referenced(db, url: str, exclude: tuple[str, ObjectId] | None = None) -> bool:
    for collection, query in _REFERENCES:
        q = query(url)
        if exclude and exclude[0] == collection:
            q = {"$and": [q, {"_id": {"$ne": exclude[1]}}]}
        if await db[collection].count_documents(q, limit=1):
            return True
    return False


def _delete_legacy(settings: Settings, name: str) -> None:
    """Remove a pre-GridFS copy from the upload directory, never anything outside it."""
    upload_dir = Path(settings.upload_dir).resolve()
    target = (upload_dir / name).resolve()
    if target.parent == upload_dir and target.is_file():
        target.unlink(missing_ok=True)


async def cleanup_orphans(
    db, settings: Settings, urls: set[str | None], collection: str, exclude_id: ObjectId
) -> None:
    """Delete the files behind `urls` that no other document references."""
    for url in urls:
        name = _name(url)
        if name and not await is_referenced(db, url, (collection, exclude_id)):
            await storage.delete_file(db, name)
            _delete_legacy(settings, name)
