"""One-off seed: load the current team into the `team` collection, for the /host Team tab.

    Leadership    Kartikey, Founder & President (photo, LinkedIn)
                  Saumya, Vice President (photo)
    Directorates  Saniya Singh, Director of Corporate Relations (photo)
                  Director of Research, Director of Strategy, Director of Business Development
                  (open roles: "We're hiring" cards)
    Associates    "Associates" (open role), saved as a DRAFT so it stays hidden until it is
                  published in /host

Photos are the site's own files in frontend/public/team/ (paths like /team/kartikey-2026-12.jpg).

Each entry is created only if it is missing. An existing entry is matched by section and name (or,
for an open role, section and title, ignoring case) and is never changed, so edits made in /host are
kept. No other entry is touched.

DRY RUN BY DEFAULT: without --apply it only prints what it would do and writes nothing. It never runs
automatically. Safe to run more than once: a second --apply finds nothing left to create.

Once any entry is published, the website shows the team from the database instead of the built-in
list in frontend/src/lib/team.ts (within about a minute).

Connection: reads MONGODB_URI and MONGODB_DB (default "tfqx") from the environment, the same
variables the API uses. With docker compose (the API container already has them):

    cd backend
    docker compose exec -T api python - < scripts/seed_team.py            # dry run
    docker compose exec -T api python - --apply < scripts/seed_team.py    # writes

Or from any machine with Python 3 and pymongo (pip install pymongo):

    MONGODB_URI="mongodb+srv://..." MONGODB_DB="tfqx" python scripts/seed_team.py            # dry run
    MONGODB_URI="mongodb+srv://..." MONGODB_DB="tfqx" python scripts/seed_team.py --apply    # writes
"""

import argparse
import os
import re
import sys
from datetime import datetime, timezone
from urllib.parse import urlsplit

from pymongo import MongoClient

SEEDS = [
    # section, order, name, title, photo, linkedin, vacant, status
    ("leadership", 10, "Kartikey", "Founder & President", "/team/kartikey-2026-12.jpg",
     "https://www.linkedin.com/in/ikartikyy", False, "published"),
    ("leadership", 20, "Saumya", "Vice President", "/team/saumya-2026-12.jpg", None, False, "published"),
    ("directorate", 10, "Saniya Singh", "Director of Corporate Relations", "/team/saniya-singh.jpg", None, False, "published"),
    ("directorate", 20, "", "Director of Research", None, None, True, "published"),
    ("directorate", 30, "", "Director of Strategy", None, None, True, "published"),
    ("directorate", 40, "", "Director of Business Development", None, None, True, "published"),
    ("associate", 10, "", "Associates", None, None, True, "draft"),
]


def describe(uri: str) -> str:
    """Host part of the connection string, without the username and password."""
    parts = urlsplit(uri)
    return f"{parts.scheme}://{parts.hostname}{f':{parts.port}' if parts.port else ''}"


def exact(value: str) -> dict:
    return {"$regex": f"^\\s*{re.escape(value)}\\s*$", "$options": "i"}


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
    created = existing = 0
    for section, order, name, title, photo, linkedin, vacant, status in SEEDS:
        label = f"{section}: " + (f"{name}, {title}" if name else f"{title} (open role)")
        query = {"section": section, "vacant": True, "title": exact(title)} if vacant else {
            "section": section, "vacant": {"$ne": True}, "name": exact(name)}
        found = db.team.find_one(query)
        if found:
            existing += 1
            print(f"  exists, left unchanged: {label} (id {found['_id']})")
            continue
        created += 1
        extras = ", ".join(x for x in (status.upper() if status == "draft" else "", "photo" if photo else "",
                                        "LinkedIn" if linkedin else "") if x)
        print(f"  {'created' if args.apply else 'would create'}: {label}" + (f" [{extras}]" if extras else ""))
        if args.apply:
            db.team.insert_one({
                "name": name, "title": title, "section": section, "photo": photo, "linkedin": linkedin,
                "order": order, "vacant": vacant, "status": status, "created_at": now, "updated_at": now,
            })

    print()
    print(f"{created} {'created' if args.apply else 'to create'}, {existing} already there.")
    if not args.apply:
        print("Dry run finished. Run again with --apply to write these changes.")
    client.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
