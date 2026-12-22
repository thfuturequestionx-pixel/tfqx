"""One-off: copy files from the legacy upload folder (UPLOAD_DIR) into GridFS, under the same names.

Uploads used to be saved on the server's disk. They now live in MongoDB GridFS (bucket "uploads",
see app/storage.py), and /files/<name> is served from there. The site still falls back to the old
folder for files that aren't in GridFS, so nothing breaks before this runs; running it means those
files survive when the disk goes away (e.g. on a host without a persistent disk).

Meant for local docker-compose data. A fresh production deployment (e.g. on Render's free plan) has
nothing to migrate: its disk was wiped already.

- Only names the upload endpoints generate are copied (32 hex characters, optionally "team-" first,
  and .jpg, .png, .webp or .pdf). Anything else in the folder is listed and left alone.
- A name already in GridFS is skipped: nothing is ever overwritten.
- The original files are never changed or deleted.
- Files are copied byte for byte (no re-processing), with metadata {content_type, size}.

DRY RUN BY DEFAULT: without --apply it only prints what it would copy. Safe to run more than once.

Connection: MONGODB_URI and MONGODB_DB (default "tfqx") and UPLOAD_DIR (default "uploads") from the
environment, the same variables the API uses. With docker compose (the API container has them all,
and the old folder mounted at /data/uploads):

    cd backend
    docker compose exec -T api python - < scripts/migrate_uploads_to_gridfs.py            # dry run
    docker compose exec -T api python - --apply < scripts/migrate_uploads_to_gridfs.py    # writes
"""

import argparse
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

import gridfs
from pymongo import MongoClient

BUCKET = "uploads"  # keep in step with app/storage.py
NAME_RE = re.compile(r"^(?:team-)?[0-9a-f]{32}\.(?:jpg|png|webp|pdf)$")
CONTENT_TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".pdf": "application/pdf"}


def describe(uri: str) -> str:
    """Host part of the connection string, without the username and password."""
    parts = urlsplit(uri)
    return f"{parts.scheme}://{parts.hostname}{f':{parts.port}' if parts.port else ''}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--apply", action="store_true", help="copy the files (default: dry run)")
    args = parser.parse_args()

    uri = os.environ.get("MONGODB_URI")
    if not uri:
        print("MONGODB_URI is not set.", file=sys.stderr)
        return 2
    db_name = os.environ.get("MONGODB_DB", "tfqx")
    folder = Path(os.environ.get("UPLOAD_DIR", "uploads")).resolve()
    if not folder.is_dir():
        print(f"Upload folder {folder} doesn't exist: nothing to migrate.")
        return 0

    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    fs = gridfs.GridFSBucket(db, bucket_name=BUCKET)
    files = db[f"{BUCKET}.files"]
    print(f"Database: {describe(uri)} / {db_name}, GridFS bucket '{BUCKET}'")
    print(f"Folder:   {folder}")
    print(f"Mode:     {'APPLY' if args.apply else 'DRY RUN (nothing will be written; use --apply to copy)'}")
    print()

    copied = present = 0
    total = 0
    skipped: list[str] = []
    for path in sorted(folder.iterdir()):
        name = path.name
        if not path.is_file() or path.is_symlink() or not NAME_RE.match(name):
            skipped.append(name)
            continue
        if files.find_one({"filename": name}, {"_id": 1}):
            present += 1
            continue
        size = path.stat().st_size
        total += size
        copied += 1
        print(f"  {'copy' if args.apply else 'would copy'}: {name} ({size:,} bytes)")
        if args.apply:
            with open(path, "rb") as source:
                fs.upload_from_stream(
                    name, source, metadata={"content_type": CONTENT_TYPES[path.suffix], "size": size}
                )

    print()
    print(f"{copied} {'copied' if args.apply else 'to copy'} ({total / 1024 / 1024:.1f} MB), {present} already in GridFS.")
    if skipped:
        print(f"Left alone (not a generated upload name): {', '.join(skipped)}")
    limit_mb = int(os.environ.get("MAX_STORAGE_MB", "400"))
    used = next(iter(files.aggregate([{"$group": {"_id": None, "t": {"$sum": "$length"}}}])), {"t": 0})["t"]
    print(f"Stored in GridFS now: {used / 1024 / 1024:.1f} MB of the {limit_mb} MB limit (MAX_STORAGE_MB).")
    if not args.apply and copied:
        print("Dry run finished. Run again with --apply to copy these files.")
    client.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
