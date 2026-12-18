import re
from pathlib import Path
from uuid import uuid4

import anyio
from fastapi import APIRouter, Depends, HTTPException, UploadFile, status

from ..auth import require_host
from ..config import Settings, get_settings
from ..images import PhotoError, clean_image

router = APIRouter(prefix="/api/uploads", tags=["uploads"])

_CHUNK = 1024 * 1024

def _sniff_extension(head: bytes) -> str | None:
    """Decide the file type from its actual bytes, not the client-supplied type.
    SVG/HTML are deliberately not allowed (they can carry scripts)."""
    if head.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return ".webp"
    if head.startswith(b"%PDF-"):
        return ".pdf"
    return None

@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile,
    settings: Settings = Depends(get_settings),
    _: str = Depends(require_host),
):
    """Project and event uploads. Images (JPG, PNG, WebP) are cleaned before they are stored (see
    app/images.py clean_image: upright, at most 1600px, WebP, no metadata such as phone GPS) and
    saved as .webp. PDFs are stored exactly as uploaded."""
    head = await file.read(16)
    ext = _sniff_extension(head)
    if ext is None:
        raise HTTPException(
            status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Only JPG, PNG, WebP images and PDFs are allowed"
        )

    max_bytes = settings.max_upload_mb * 1024 * 1024
    original = re.sub(r"[^\w.\- ]", "", Path(file.filename or "file").name)[:80] or "file"

    if ext != ".pdf":
        data = head + await file.read(max_bytes + 1 - len(head))
        if len(data) > max_bytes:
            raise HTTPException(413, f"File is larger than {settings.max_upload_mb} MB")
        try:
            webp = await anyio.to_thread.run_sync(clean_image, data)
        except PhotoError as err:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(err))
        target = Path(settings.upload_dir) / f"{uuid4().hex}.webp"
        await anyio.to_thread.run_sync(target.write_bytes, webp)
        # The stored file is a WebP, so the suggested download name says so too
        return {"url": f"/files/{target.name}", "filename": f"{Path(original).stem or 'image'}.webp", "size": len(webp)}

    target = Path(settings.upload_dir) / f"{uuid4().hex}{ext}"
    size = 0
    try:
        with open(target, "wb") as out:
            chunk = head
            while chunk:
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(
                        413,
                        f"File is larger than {settings.max_upload_mb} MB",
                    )
                await anyio.to_thread.run_sync(out.write, chunk)
                chunk = await file.read(_CHUNK)
    except Exception:
        target.unlink(missing_ok=True)
        raise

    return {"url": f"/files/{target.name}", "filename": original, "size": size}
