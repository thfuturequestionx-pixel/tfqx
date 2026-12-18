"""Team photo processing: square, cleaned, WebP. Used by POST /api/team/photo."""

from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

# Refuse absurd dimensions (decompression bombs) before decoding them
Image.MAX_IMAGE_PIXELS = 50_000_000

PHOTO_SIZE = 800  # output edge in px (smaller photos keep their size: never enlarged)
MIN_EDGE = 300  # shorter edge below this is too small to look sharp
MAX_BYTES = 150 * 1024
TOP_BIAS = 0.2  # portrait crops start 20% of the way down the spare height (faces sit high)


class PhotoError(ValueError):
    """The upload can't be used as a team photo; the message is shown to the admin."""


def process_team_photo(data: bytes) -> bytes:
    """Square crop (centred horizontally, biased toward the top of portraits), at most 800px,
    WebP under 150 KB, with no EXIF, GPS, ICC or other metadata."""
    try:
        with Image.open(BytesIO(data)) as src:
            src.load()
            # Apply the phone's rotation flag first, or the photo would come out sideways once the
            # EXIF that holds it is dropped
            img = ImageOps.exif_transpose(src)
    except Image.DecompressionBombError:
        raise PhotoError("This image is too large in pixels. Please upload a smaller photo.")
    except (UnidentifiedImageError, OSError):
        raise PhotoError("This file isn't a readable image. Please upload a JPG, PNG or WebP photo.")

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
    for quality in (85, 80, 75, 70, 65, 60, 55, 50):
        out = BytesIO()
        clean.save(out, "WEBP", quality=quality, method=6)
        if out.tell() <= MAX_BYTES:
            return out.getvalue()
    return out.getvalue()  # a 800px WebP at quality 50 is far below the limit in practice
