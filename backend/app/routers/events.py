from datetime import datetime, timezone
from typing import Literal

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from ..auth import require_host
from ..config import Settings, get_settings
from ..files import cleanup_orphans
from ..models import EventBase, EventList, EventManageList, EventOut

router = APIRouter(prefix="/api/events", tags=["events"])

LIMIT = 200


def get_db(request: Request):
    return request.app.state.db


def _oid(event_id: str) -> ObjectId:
    try:
        return ObjectId(event_id)
    except (InvalidId, TypeError):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _as_utc(value: datetime) -> datetime:
    # The Mongo client is tz-aware; documents built in this process are already UTC
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _to_out(doc: dict) -> EventOut:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    doc.pop("finishes_at", None)
    doc["finished"] = _as_utc(doc.get("ends_at") or doc["starts_at"]) < _now()
    return EventOut(**doc)


def _store(payload: EventBase) -> dict:
    data = payload.model_dump()
    # When the event is over: its end time, or its start time when it has none. Stored so the
    # upcoming / past split is one indexed range query.
    data["finishes_at"] = data["ends_at"] or data["starts_at"]
    return data


_PUBLISHED = {"status": "published"}


# ---------- Public ----------


@router.get("", response_model=EventList)
async def list_events(when: Literal["upcoming", "past"] | None = None, db=Depends(get_db)):
    """Published events only. Upcoming (not yet finished) soonest first, then past ones most recent
    first. ?when=upcoming or ?when=past returns one group; the counts always cover both."""
    now = _now()
    upcoming_q = _PUBLISHED | {"finishes_at": {"$gte": now}}
    past_q = _PUBLISHED | {"finishes_at": {"$lt": now}}
    upcoming, past = [], []
    if when in (None, "upcoming"):
        upcoming = await db.events.find(upcoming_q).sort("starts_at", 1).limit(LIMIT).to_list(length=LIMIT)
    if when in (None, "past"):
        past = await db.events.find(past_q).sort("starts_at", -1).limit(LIMIT).to_list(length=LIMIT)
    return EventList(
        items=[_to_out(d) for d in upcoming + past],
        upcoming_count=await db.events.count_documents(upcoming_q),
        past_count=await db.events.count_documents(past_q),
    )


# ---------- Host only (declared before "/{event_id}" so "manage" is not read as an id) ----------


@router.get("/manage", response_model=EventManageList)
async def list_all_events(db=Depends(get_db), _: str = Depends(require_host)):
    """Drafts too, newest start first."""
    docs = await db.events.find({}).sort("starts_at", -1).limit(LIMIT).to_list(length=LIMIT)
    return EventManageList(items=[_to_out(d) for d in docs])


@router.post("", response_model=EventOut, status_code=status.HTTP_201_CREATED)
async def create_event(payload: EventBase, db=Depends(get_db), _: str = Depends(require_host)):
    now = _now()
    doc = _store(payload) | {"created_at": now, "updated_at": now}
    result = await db.events.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _to_out(doc)


@router.put("/{event_id}", response_model=EventOut)
async def update_event(
    event_id: str,
    payload: EventBase,
    db=Depends(get_db),
    settings: Settings = Depends(get_settings),
    _: str = Depends(require_host),
):
    oid = _oid(event_id)
    existing = await db.events.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    data = _store(payload) | {"updated_at": _now()}
    await db.events.update_one({"_id": oid}, {"$set": data})
    if existing.get("image") != data.get("image"):
        await cleanup_orphans(db, settings, {existing.get("image")}, "events", oid)
    return _to_out(existing | data)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event(
    event_id: str, db=Depends(get_db), settings: Settings = Depends(get_settings), _: str = Depends(require_host)
):
    oid = _oid(event_id)
    existing = await db.events.find_one({"_id": oid})
    if not existing:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    await db.events.delete_one({"_id": oid})
    await cleanup_orphans(db, settings, {existing.get("image")}, "events", oid)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Public (continued) ----------


@router.get("/{event_id}", response_model=EventOut)
async def get_event(event_id: str, db=Depends(get_db)):
    """A published event. Drafts answer 404, like an id that does not exist."""
    doc = await db.events.find_one({"_id": _oid(event_id)} | _PUBLISHED)
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    return _to_out(doc)
