"""One-off migration: rename the legacy project categories to the team names.

    "Analytics"           -> "Data & Analytics"
    "Market Intelligence" -> "Market & Business Intelligence"

DRY RUN BY DEFAULT: without --apply it only prints how many documents would change per
category and writes nothing. It never runs automatically.

!! TAKE A DATABASE BACKUP BEFORE RUNNING WITH --apply !!
   e.g. mongodump --uri "$MONGODB_URI" --db "$MONGODB_DB" --out backup-YYYYMMDD
   (or an on-demand snapshot in MongoDB Atlas)

The API accepts and normalises the legacy names on read and write, so the site works whether or
not this has been run; running it just cleans up the stored data.

Connection: reads MONGODB_URI and MONGODB_DB (default "tfqx") from the environment, the same
variables the API uses. With docker compose (the API container already has them):

    cd backend
    docker compose exec -T api python - < scripts/migrate_categories.py            # dry run
    docker compose exec -T api python - --apply < scripts/migrate_categories.py    # writes

Safe to run more than once: after a successful --apply there is nothing left to change.
"""

import argparse
import os
import sys
from urllib.parse import urlsplit

from pymongo import MongoClient

RENAMES = {
    "Analytics": "Data & Analytics",
    "Market Intelligence": "Market & Business Intelligence",
}


def describe(uri: str) -> str:
    """Host part of the connection string, without the username and password."""
    parts = urlsplit(uri)
    return f"{parts.scheme}://{parts.hostname}{f':{parts.port}' if parts.port else ''}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--apply", action="store_true", help="write the changes (default: dry run)")
    args = parser.parse_args()

    uri = os.environ.get("MONGODB_URI")
    if not uri:
        print("MONGODB_URI is not set.", file=sys.stderr)
        return 2
    db_name = os.environ.get("MONGODB_DB", "tfqx")

    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    projects = client[db_name].projects
    mode = "APPLY" if args.apply else "DRY RUN (nothing will be written; use --apply to write)"
    print(f"Database: {describe(uri)} / {db_name}")
    print(f"Mode: {mode}")

    total = 0
    for old, new in RENAMES.items():
        count = projects.count_documents({"category": old})
        total += count
        if args.apply and count:
            result = projects.update_many({"category": old}, {"$set": {"category": new}})
            print(f'  "{old}" -> "{new}": {result.modified_count} updated')
        else:
            print(f'  "{old}" -> "{new}": {count} would change')

    print(f"Total: {total} document(s) {'updated' if args.apply else 'would change'}.")
    client.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
