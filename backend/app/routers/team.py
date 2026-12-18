from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

import anyio
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Request, Response, UploadFile, status

from ..auth import require_host
from ..config import Settings, get_settings
from ..files import delete_upload
from ..images import PhotoError, process_team_photo
from ..models import TEAM_SECTIONS, TeamBase, TeamList, TeamOut, TeamReorder
from .uploads import _sniff_extension

router = APIRouter(prefix="/api/team", tags=["team"])

LIMIT = 200


def get_db(request: Request):
    return request.app.state.db


def _oid(entry_id: str) -> ObjectId:
    try:
        return ObjectId(entry_id)
    except (InvalidId, TypeError):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Team entry not found")


def _to_out(doc: dict) -> TeamOut:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return TeamOut(**doc)


def _sorted(docs: list[dict]) -> list[dict]:
    """Leadership, then directorates, then associates; within each, by order, then oldest first."""
    rank = {s: i for i, s in enumerate(TEAM_SECTIONS)}
    return sorted(docs, key=lambda d: (rank.get(d.get("section"), 99), d.get("order", 100), d.get("created_at")))


async def _drop_unused_photo(db, settings: Settings, url: str | None, exclude_id: ObjectId) -> None:
    """Delete an uploaded team photo once nothing on the site points at it any more."""
    if not url or not url.startswith("/files/"):
        return
    refs = [
        await db.team.count_documents({"_id": {"$ne": exclude_id}, "photo": url}),
        await db.projects.count_documents({"$or": [{"cover_image": url}, {"links.url": url}, {"report_file": url}]}),
        await db.events.count_documents({"image": url}),
    ]
    if not any(refs):
        delete_upload(settings, url)


# ---------- Public ----------


@router.get("", response_model=TeamList)
async def list_team(db=Depends(get_db)):
    """Published entries, by section then order."""
    docs = await db.team.find({"status": "published"}).limit(LIMIT).to_list(length=LIMIT)
    return TeamList(items=[_to_out(d) for d in _sorted(docs)])


# ---------- Host only ----------


@router.get("/manage", response_model=TeamList)
async def list_all_team(db=Depends(get_db), _: str = Depends(require_host)):
    """Drafts too."""
    docs = await db.team.find({}).limit(LIMIT).to_list(length=LIMIT)
    return TeamList(items=[_to_out(d) for d in _sorted(docs)])


@router.post("/photo", status_code=status.HTTP_201_CREATED)
async def upload_team_photo(
    file: UploadFile, settings: Settings = Depends(get_settings), _: str = Depends(require_host)
):
    """Takes a JPG, PNG or WebP photo and stores a cleaned 800px square WebP (see app/images.py).
    Returns its /files/ path, to be saved as the entry's `photo`."""
    head = await file.read(16)
    if _sniff_extension(head) not in (".jpg", ".png", ".webp"):
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Please upload a photo: JPG, PNG or WebP.")
    max_bytes = settings.max_upload_mb * 1024 * 1024
    data = head + await file.read(max_bytes + 1 - len(head))
    if len(data) > max_bytes:
        raise HTTPException(413, f"This file is larger than {settings.max_upload_mb} MB. Please upload a smaller photo.")
    try:
        webp = await anyio.to_thread.run_sync(process_team_photo, data)
    except PhotoError as err:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(err))
    target = Path(settings.upload_dir) / f"team-{uuid4().hex}.webp"
    await anyio.to_thread.run_sync(target.write_bytes, webp)
    return {"url": f"/files/{target.name}", "size": len(webp)}


@router.post("", response_model=TeamOut, status_code=status.HTTP_201_CREATED)
async def create_entry(payload: TeamBase, db=Depends(get_db), _: str = Depends(require_host)):
    now = datetime.now(timezone.utc)
    doc = payload.model_dump() | {"created_at": now, "updated_at": now}
    result = await db.team.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _to_out(doc)


@router.put("/reorder", response_model=TeamList)
async def reorder(payload: TeamReorder, db=Depends(get_db), _: str = Depends(require_host)):
    """Sets order 10, 20, 30... in the given sequence. Declared before "/{entry_id}"."""
    oids = [_oid(i) for i in payload.ids]
    if await db.team.count_documents({"_id": {"$in": oids}}) != len(set(oids)):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "One of these team entries no longer exists. Reload and try again.")
    now = datetime.now(timezone.utc)
    for pos, oid in enumerate(oids):
        await db.team.update_one({"_id": oid}, {"$set": {"order": (pos + 1) * 10, "updated_at": now}})
    docs = await db.team.find({}).limit(LIMIT).to_list(length=LIMIT)
    return TeamList(items=[_to_out(d) for d in _sorted(docs)])


@router.put("/{entry_id}", response_model=TeamOut)
async def update_entry(
    entry_id: str,
    payload: TeamBase,
    db=Depends(get_db),
    settings: Settings = Depends(get_settings),
    _: str = Depends(require_host),
):
    oid = _oid(entry_id)
    existing = await db.team.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Team entry not found")
    data = payload.model_dump() | {"updated_at": datetime.now(timezone.utc)}
    await db.team.update_one({"_id": oid}, {"$set": data})
    if existing.get("photo") != data["photo"]:
        await _drop_unused_photo(db, settings, existing.get("photo"), oid)
    return _to_out(existing | data)


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_entry(
    entry_id: str, db=Depends(get_db), settings: Settings = Depends(get_settings), _: str = Depends(require_host)
):
    oid = _oid(entry_id)
    existing = await db.team.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Team entry not found")
    await db.team.delete_one({"_id": oid})
    await _drop_unused_photo(db, settings, existing.get("photo"), oid)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
