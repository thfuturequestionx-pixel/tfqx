"""Image cleaning for uploads.

process_team_photo: team photos (POST /api/team/photo): square, at most 800px, WebP under 150 KB.
clean_image: every other image upload (POST /api/uploads: project covers, project link images,
event images): upright, at most 1600px on the longest side, aspect ratio kept, WebP under ~250 KB.
Both drop all metadata (EXIF, GPS, ICC, XMP, comments): the output is rebuilt from pixels only.
"""

from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

# Refuse absurd dimensions (decompression bombs) before decoding them
Image.MAX_IMAGE_PIXELS = 50_000_000

PHOTO_SIZE = 800  # output edge in px (smaller photos keep their size: never enlarged)
MIN_EDGE = 300  # shorter edge below this is too small to look sharp
MAX_BYTES = 150 * 1024
TOP_BIAS = 0.2  # portrait crops start 20% of the way down the spare height (faces sit high)


IMAGE_MAX_SIDE = 1600  # other uploads: longest side in px (never enlarged)
IMAGE_MAX_BYTES = 250 * 1024


class PhotoError(ValueError):
    """The upload can't be used as an image; the message is shown to the admin."""


def _open_upright(data: bytes) -> Image.Image:
    """Decode the image and apply the phone's rotation flag. This must happen first, or the photo
    would come out sideways once the EXIF that holds the flag is dropped."""
    try:
        with Image.open(BytesIO(data)) as src:
            src.load()
            return ImageOps.exif_transpose(src)
    except Image.DecompressionBombError:
        raise PhotoError("This image is too large in pixels. Please upload a smaller image.")
    except (UnidentifiedImageError, OSError):
        raise PhotoError("This file isn't a readable image. Please upload a JPG, PNG or WebP image.")


def _save_webp(img: Image.Image, max_bytes: int) -> bytes:
    """WebP at the best quality that fits max_bytes; if even quality 50 doesn't, shrink and retry."""
    while True:
        for quality in (85, 80, 75, 70, 65, 60, 55, 50):
            out = BytesIO()
            img.save(out, "WEBP", quality=quality, method=6)
            if out.tell() <= max_bytes:
                return out.getvalue()
        if max(img.size) <= 400:
            return out.getvalue()
        img = img.resize((max(1, int(img.width * 0.85)), max(1, int(img.height * 0.85))), Image.LANCZOS)


def clean_image(data: bytes) -> bytes:
    """Upright, at most 1600px on the longest side (aspect ratio kept, no crop), WebP under about
    250 KB, with no metadata. Transparency is kept (logos on project covers)."""
    img = _open_upright(data)
    alpha = img.mode in ("RGBA", "LA", "PA") or (img.mode == "P" and "transparency" in img.info)
    img = img.convert("RGBA" if alpha else "RGB")
    if max(img.size) > IMAGE_MAX_SIDE:
        img.thumbnail((IMAGE_MAX_SIDE, IMAGE_MAX_SIDE), Image.LANCZOS)
    # A fresh image holds only pixels: nothing from the original file's metadata comes along
    clean = Image.new(img.mode, img.size)
    clean.paste(img)
    return _save_webp(clean, IMAGE_MAX_BYTES)


def process_team_photo(data: bytes) -> bytes:
    """Square crop (centred horizontally, biased toward the top of portraits), at most 800px,
    WebP under 150 KB, with no EXIF, GPS, ICC or other metadata."""
    img = _open_upright(data)

    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        flat = Image.new("RGB", img.size, (255, 255, 255))  # transparent areas become white
        flat.paste(img, mask=img.getchannel("A"))
        img = flat
    else:
        img = img.convert("RGB")

    w, h = img.size
    side = min(w, h)
    if side < MIN_EDGE:
        raise PhotoError(
            f"This photo is too small ({w}×{h} pixels). Please upload one at least 600 pixels on each side."
        )
    left = (w - side) // 2
    top = int((h - side) * TOP_BIAS) if h > w else (h - side) // 2
    img = img.crop((left, top, left + side, top + side))
    if side > PHOTO_SIZE:
        img = img.resize((PHOTO_SIZE, PHOTO_SIZE), Image.LANCZOS)

    # A fresh image holds only pixels: nothing from the original file's metadata comes along
    clean = Image.new("RGB", img.size)
    clean.paste(img)
    return _save_webp(clean, MAX_BYTES)
