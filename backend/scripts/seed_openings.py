"""One-off seed: make sure the "Associates" and "Directorates" openings exist and are open.

    Associates    apply link https://forms.gle/ZMgHarcEpi9Aw4Lf9   time commitment "3+ hours per week"
    Directorates  apply link https://forms.gle/Efoe47fXsKhDDA5C7   time commitment "6+ hours per week"

For each one:
  - an opening with that title already exists (case-insensitive): set its apply link and time
    commitment and make sure it is open (published). Every other field is left as it is.
  - Associates only: otherwise, an opening titled "Junior Analyst" (case-insensitive) is renamed to
    "Associates" and gets the same three changes. Every other field is left as it is.
  - otherwise it is created as an open role, with the optional fields empty and the required summary
    set to the neutral line "Details to follow. Please apply using the form."
  - more than one opening with the same title: nothing is changed for it, and it is reported.

No other opening is touched. The time commitment is the existing `commitment` field (shown as
"Commitment" on the openings list and the role page).

DRY RUN BY DEFAULT: without --apply it only prints what it would do and writes nothing. It never
runs automatically. Safe to run more than once: a second --apply finds nothing left to change.

Connection: reads MONGODB_URI and MONGODB_DB (default "tfqx") from the environment, the same
variables the API uses. With docker compose (the API container already has them):

    cd backend
    docker compose exec -T api python - < scripts/seed_openings.py            # dry run
    docker compose exec -T api python - --apply < scripts/seed_openings.py    # writes

Or from any machine with Python 3 and pymongo (pip install pymongo):

    MONGODB_URI="mongodb+srv://..." MONGODB_DB="tfqx" python scripts/seed_openings.py            # dry run
    MONGODB_URI="mongodb+srv://..." MONGODB_DB="tfqx" python scripts/seed_openings.py --apply    # writes
"""

import argparse
import os
import re
import sys
from datetime import datetime, timezone
from urllib.parse import urlsplit

from pymongo import MongoClient

NEUTRAL_SUMMARY = "Details to follow. Please apply using the form."

SEEDS = [
    {
        "title": "Associates",
        "rename_from": "Junior Analyst",
        "apply_url": "https://forms.gle/ZMgHarcEpi9Aw4Lf9",
        "commitment": "3+ hours per week",
    },
    {
        "title": "Directorates",
        "rename_from": None,
        "apply_url": "https://forms.gle/Efoe47fXsKhDDA5C7",
        "commitment": "6+ hours per week",
    },
]


def describe(uri: str) -> str:
    """Host part of the connection string, without the username and password."""
    parts = urlsplit(uri)
    return f"{parts.scheme}://{parts.hostname}{f':{parts.port}' if parts.port else ''}"


def title_query(title: str) -> dict:
    """Exactly this title, ignoring case and surrounding spaces."""
    return {"title": {"$regex": f"^\\s*{re.escape(title)}\\s*$", "$options": "i"}}


def new_opening(seed: dict, now: datetime) -> dict:
    # Required fields: title and summary (min 10 characters). Everything else is optional and left
    # empty; the defaults match app/models.py OpeningBase.
    return {
        "title": seed["title"],
        "group": "",
        "summary": NEUTRAL_SUMMARY,
        "description": "",
        "eligibility": "",
        "commitment": seed["commitment"],
        "duration": "",
        "order": 100,
        "status": "open",
        "kind": "role",
        "apply_url": seed["apply_url"],
        "deadline": None,
        "skills": [],
        "team_size": "",
        "responsibilities": [],
        "requirements": [],
        "created_at": now,
        "updated_at": now,
    }


def plan_for(db, seed: dict) -> tuple[str, dict | None, dict]:
    """(action, existing document or None, fields to set). action: create, update, rename, none, conflict."""
    wanted = {"apply_url": seed["apply_url"], "commitment": seed["commitment"], "status": "open"}
    found = list(db.openings.find(title_query(seed["title"])))
    if len(found) > 1:
        return "conflict", None, {"count": len(found), "title": seed["title"]}
    if found:
        doc = found[0]
        changes = {k: v for k, v in wanted.items() if doc.get(k) != v}
        return ("update" if changes else "none"), doc, changes
    if seed["rename_from"]:
        old = list(db.openings.find(title_query(seed["rename_from"])))
        if len(old) > 1:
            return "conflict", None, {"count": len(old), "title": seed["rename_from"]}
        if old:
            return "rename", old[0], {"title": seed["title"], **wanted}
    return "create", None, wanted


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--apply", action="store_true", help="write the changes (default: dry run)")
    args = parser.parse_args()

    uri = os.environ.get("MONGODB_URI")
    if not uri:
        print("MONGODB_URI is not set.", file=sys.stderr)
        return 2
    db_name = os.environ.get("MONGODB_DB", "tfqx")

    client = MongoClient(uri, serverSelectionTimeoutMS=5000, tz_aware=True)
    db = client[db_name]
    print(f"Database: {describe(uri)} / {db_name}")
    print(f"Mode: {'APPLY' if args.apply else 'DRY RUN (nothing will be written; use --apply to write)'}")
    print()

    now = datetime.now(timezone.utc)
    verb = (lambda done, todo: done) if args.apply else (lambda done, todo: todo)
    problems = 0
    for seed in SEEDS:
        action, doc, fields = plan_for(db, seed)
        label = f'"{seed["title"]}"'
        if action == "conflict":
            problems += 1
            print(f'{label}: SKIPPED. {fields["count"]} openings are titled "{fields["title"]}"; '
                  "fix the duplicates in /host first.")
            print()
            continue
        if action == "none":
            print(f'{label}: already up to date (id {doc["_id"]}). Nothing to change.')
        elif action == "create":
            print(f"{label}: {verb('created', 'would be created')} as an open role.")
            print(f'    apply link: {seed["apply_url"]}')
            print(f'    time commitment: {seed["commitment"]}')
            print(f'    summary (required field, neutral line): "{NEUTRAL_SUMMARY}"')
            print("    other fields: empty")
            if args.apply:
                result = db.openings.insert_one(new_opening(seed, now))
                print(f"    id {result.inserted_id}")
        else:
            what = (f'renamed from "{doc["title"]}"' if action == "rename" else "updated")
            print(f'{label}: {verb(what, "would be " + what)} (id {doc["_id"]}).')
            for key, value in fields.items():
                print(f'    {key}: {doc.get(key)!r} -> {value!r}')
            if args.apply:
                db.openings.update_one({"_id": doc["_id"]}, {"$set": {**fields, "updated_at": now}})
        # Open, but hidden from the public list if its deadline has already passed
        target = doc or {}
        if target.get("deadline") and str(target["deadline"]) < datetime.now(timezone.utc).date().isoformat():
            print(f'    NOTE: its deadline ({target["deadline"]}) has passed, so it stays hidden on /openings '
                  "until the deadline is changed or cleared in /host.")
        if seed["rename_from"] and action in ("update", "none"):
            leftover = db.openings.count_documents(title_query(seed["rename_from"]))
            if leftover:
                print(f'    NOTE: {leftover} opening(s) titled "{seed["rename_from"]}" also exist and were left alone.')
        print()

    print("Done." if args.apply else "Dry run finished. Run again with --apply to write these changes.")
    client.close()
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
