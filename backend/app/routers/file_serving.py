"""GET/HEAD /files/<name>: uploaded files, streamed from GridFS (app/storage.py).

Replaces the old StaticFiles mount; the URLs are the same. Files not (yet) in GridFS are looked up
in the legacy upload directory (UPLOAD_DIR), so local files from before keep working; nothing outside
that directory is ever served. Supports single byte ranges (206) for PDFs and video in Safari.
"""

import re
from pathlib import Path

import anyio
from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse, StreamingResponse

from .. import storage
from ..config import Settings, get_settings

router = APIRouter(tags=["files"])

# Names are unique and never reused, so a file never changes: browsers and CDNs may keep it a year
CACHE = "public, max-age=31536000, immutable"
_RANGE_RE = re.compile(r"^bytes=(\d*)-(\d*)$")


def _not_found() -> JSONResponse:
    return JSONResponse({"detail": "Not Found"}, status_code=404)


def _byte_range(header: str | None, size: int) -> tuple[int, int] | None | bool:
    """(start, end) inclusive for a single satisfiable range; None to send the whole file (no header,
    or one we don't handle, such as several ranges); False when the range can't be satisfied."""
    if not header:
        return None
    m = _RANGE_RE.match(header.strip())
    if not m or (not m.group(1) and not m.group(2)):
        return None
    if m.group(1):
        start = int(m.group(1))
        end = int(m.group(2)) if m.group(2) else size - 1
        if start >= size or end < start:
            return False
        return start, min(end, size - 1)
    suffix = int(m.group(2))  # "bytes=-500": the last 500 bytes
    if suffix == 0 or size == 0:
        return False
    return max(0, size - suffix), size - 1


@router.api_route("/files/{name}", methods=["GET", "HEAD"], include_in_schema=False)
async def serve_file(name: str, request: Request, settings: Settings = Depends(get_settings)):
    content_type = storage.content_type_for(name)  # None for anything but a generated name
    if content_type is None:
        return _not_found()

    grid_out = await storage.open_file(request.app.state.db, name)
    if grid_out is not None:
        size = grid_out.length
        stored_type = (grid_out.metadata or {}).get("content_type")
        if stored_type in storage.CONTENT_TYPES.values():
            content_type = stored_type
        etag = f'"{grid_out._id}"'

        async def read(start: int, length: int):
            await grid_out.seek(start)
            left = length
            try:
                while left > 0:
                    chunk = await grid_out.read(min(storage.CHUNK, left))
                    if not chunk:
                        break
                    left -= len(chunk)
                    yield chunk
            finally:
                await grid_out.close()

        async def done():
            await grid_out.close()
    else:
        # Legacy fallback: a file saved on disk before GridFS
        upload_dir = Path(settings.upload_dir).resolve()
        path = (upload_dir / name).resolve()
        if path.parent != upload_dir or not path.is_file():
            return _not_found()
        stat = path.stat()
        size = stat.st_size
        etag = f'"{stat.st_mtime_ns:x}-{size:x}"'

        async def read(start: int, length: int):
            async with await anyio.open_file(path, "rb") as f:
                await f.seek(start)
                left = length
                while left > 0:
                    chunk = await f.read(min(storage.CHUNK, left))
                    if not chunk:
                        break
                    left -= len(chunk)
                    yield chunk

        async def done():
            return None

    headers = {
        "Content-Type": content_type,
        "Cache-Control": CACHE,
        "ETag": etag,
        "Accept-Ranges": "bytes",
        "X-Content-Type-Options": "nosniff",
    }

    if request.headers.get("if-none-match") == etag:
        await done()
        return Response(status_code=304, headers={k: v for k, v in headers.items() if k != "Content-Type"})

    rng = _byte_range(request.headers.get("range"), size)
    if rng is False:
        await done()
        return Response(status_code=416, headers=headers | {"Content-Range": f"bytes */{size}"})
    start, end = rng if rng else (0, size - 1)
    length = max(0, end - start + 1)
    status = 206 if rng else 200
    headers["Content-Length"] = str(length)
    if rng:
        headers["Content-Range"] = f"bytes {start}-{end}/{size}"

    if request.method == "HEAD":
        await done()
        return Response(status_code=status, headers=headers)
    return StreamingResponse(read(start, length), status_code=status, headers=headers, media_type=content_type)
