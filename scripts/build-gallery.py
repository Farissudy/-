#!/usr/bin/env python3
"""Process ❤MY Heart❤ photos into public/photos and generate gallery manifest."""

from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageOps

try:
    import pillow_heif

    pillow_heif.register_heif_opener()
    HEIF = True
except ImportError:
    HEIF = False

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "❤MY Heart❤"
OUT_DIR = ROOT / "public" / "photos"
MANIFEST = ROOT / "src" / "assets" / "photos" / "galleryPhotos.ts"
PHRASES_PATH = ROOT / "scripts" / "photo-phrases.json"

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".heic", ".heif"}
MAX_WIDTH = 1400
JPEG_QUALITY = 85
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")

COUNTRIES: list[dict[str, str]] = [
    {"flag": "🇪🇬", "name": "مصر"},
    {"flag": "🇦🇪", "name": "الإمارات"},
    {"flag": "🇸🇦", "name": "السعودية"},
    {"flag": "🇰🇼", "name": "الكويت"},
    {"flag": "🇶🇦", "name": "قطر"},
    {"flag": "🇧🇭", "name": "البحرين"},
    {"flag": "🇴🇲", "name": "عُمان"},
    {"flag": "🇯🇴", "name": "الأردن"},
    {"flag": "🇱🇧", "name": "لبنان"},
    {"flag": "🇵🇸", "name": "فلسطين"},
    {"flag": "🇸🇾", "name": "سوريا"},
    {"flag": "🇮🇶", "name": "العراق"},
    {"flag": "🇾🇪", "name": "اليمن"},
    {"flag": "🇲🇦", "name": "المغرب"},
    {"flag": "🇩🇿", "name": "الجزائر"},
    {"flag": "🇹🇳", "name": "تونس"},
    {"flag": "🇱🇾", "name": "ليبيا"},
    {"flag": "🇸🇩", "name": "السودان"},
    {"flag": "🇹🇷", "name": "تركيا"},
    {"flag": "🇫🇷", "name": "فرنسا"},
    {"flag": "🇮🇹", "name": "إيطاليا"},
    {"flag": "🇪🇸", "name": "إسبانيا"},
    {"flag": "🇩🇪", "name": "ألمانيا"},
    {"flag": "🇬🇧", "name": "بريطانيا"},
    {"flag": "🇬🇷", "name": "اليونان"},
    {"flag": "🇨🇭", "name": "سويسرا"},
    {"flag": "🇦🇹", "name": "النمسا"},
    {"flag": "🇳🇱", "name": "هولندا"},
    {"flag": "🇧🇪", "name": "بلجيكا"},
    {"flag": "🇸🇪", "name": "السويد"},
    {"flag": "🇳🇴", "name": "النرويج"},
    {"flag": "🇩🇰", "name": "الدنمارك"},
    {"flag": "🇫🇮", "name": "فنلندا"},
    {"flag": "🇮🇪", "name": "أيرلندا"},
    {"flag": "🇵🇹", "name": "البرتغال"},
    {"flag": "🇷🇺", "name": "روسيا"},
    {"flag": "🇵🇱", "name": "بولندا"},
    {"flag": "🇨🇿", "name": "التشيك"},
    {"flag": "🇭🇺", "name": "المجر"},
    {"flag": "🇷🇴", "name": "رومانيا"},
    {"flag": "🇺🇦", "name": "أوكرانيا"},
    {"flag": "🇮🇳", "name": "الهند"},
    {"flag": "🇵🇰", "name": "باكستان"},
    {"flag": "🇮🇩", "name": "إندونيسيا"},
    {"flag": "🇲🇾", "name": "ماليزيا"},
    {"flag": "🇹🇭", "name": "تايلاند"},
    {"flag": "🇯🇵", "name": "اليابان"},
    {"flag": "🇨🇳", "name": "الصين"},
    {"flag": "🇰🇷", "name": "كوريا"},
    {"flag": "🇸🇬", "name": "سنغافورة"},
    {"flag": "🇵🇭", "name": "الفلبين"},
    {"flag": "🇻🇳", "name": "فيتنام"},
    {"flag": "🇦🇺", "name": "أستراليا"},
    {"flag": "🇳🇿", "name": "نيوزيلندا"},
    {"flag": "🇨🇦", "name": "كندا"},
    {"flag": "🇺🇸", "name": "أمريكا"},
    {"flag": "🇲🇽", "name": "المكسيك"},
    {"flag": "🇧🇷", "name": "البرازيل"},
    {"flag": "🇦🇷", "name": "الأرجنتين"},
    {"flag": "🇨🇱", "name": "تشيلي"},
    {"flag": "🇨🇴", "name": "كولومبيا"},
    {"flag": "🇵🇪", "name": "بيرu"},
    {"flag": "🇿🇦", "name": "جنوب أفريقيا"},
    {"flag": "🇰🇪", "name": "كينيا"},
    {"flag": "🇳🇬", "name": "نيجيريا"},
    {"flag": "🇪🇹", "name": "إثيوبيا"},
    {"flag": "🇬🇭", "name": "غانا"},
    {"flag": "🇹🇿", "name": "تanzania"},
    {"flag": "🇲🇺", "name": "مورitius"},
    {"flag": "🇲🇻", "name": "المالdives"},
    {"flag": "🇱🇰", "name": "سri lanka"},
    {"flag": "🇳🇵", "name": "نepal"},
    {"flag": "🇧🇩", "name": "بangladesh"},
    {"flag": "🇮🇷", "name": "إran"},
    {"flag": "🇦🇫", "name": "أfghanistan"},
    {"flag": "🇦🇿", "name": "أzerbaijan"},
    {"flag": "🇬🇪", "name": "جورجيا"},
    {"flag": "🇦🇲", "name": "أرمينيا"},
    {"flag": "🇨🇾", "name": "قبرص"},
    {"flag": "🇲🇹", "name": "مالطا"},
    {"flag": "🇮🇸", "name": "آيسلندا"},
    {"flag": "🇭🇷", "name": "كرواتيا"},
    {"flag": "🇷🇸", "name": "صربia"},
    {"flag": "🇧🇬", "name": "بلgaria"},
    {"flag": "🇸🇰", "name": "سلovakia"},
    {"flag": "🇸🇮", "name": "سلovenia"},
    {"flag": "🇪🇪", "name": "إstonia"},
    {"flag": "🇱🇻", "name": "لاتvia"},
    {"flag": "🇱🇹", "name": "لituania"},
    {"flag": "🇱🇺", "name": "لوكسمبورg"},
    {"flag": "🇲🇨", "name": "مونaco"},
    {"flag": "🇦🇩", "name": "أndorra"},
    {"flag": "🇸🇲", "name": "سان مارينo"},
    {"flag": "🇻🇦", "name": "الفاتican"},
    {"flag": "🇸🇴", "name": "الصomalia"},
    {"flag": "🇩🇯", "name": "جibouti"},
    {"flag": "🇰🇲", "name": "جزر القmer"},
    {"flag": "🇲🇷", "name": "مورitania"},
    {"flag": "🇸🇳", "name": "الsenegal"},
    {"flag": "🇲🇱", "name": "mali"},
    {"flag": "🇨🇮", "name": "ساحل العاج"},
    {"flag": "🇨🇲", "name": "الcameroon"},
    {"flag": "🇺🇬", "name": "أuganda"},
    {"flag": "🇷🇼", "name": "rwanda"},
    {"flag": "🇿🇲", "name": "zambia"},
    {"flag": "🇿🇼", "name": "zimbabwe"},
    {"flag": "🇧🇼", "name": "botswana"},
    {"flag": "🇳🇦", "name": "namibia"},
    {"flag": "🇲🇿", "name": "mozambique"},
    {"flag": "🇦🇴", "name": "angola"},
    {"flag": "🇨🇺", "name": "كuba"},
    {"flag": "🇯🇲", "name": "jamaica"},
    {"flag": "🇵🇦", "name": "panama"},
    {"flag": "🇨🇷", "name": "costa rica"},
    {"flag": "🇪🇨", "name": "ecuador"},
    {"flag": "🇺🇾", "name": "uruguay"},
    {"flag": "🇵🇾", "name": "paraguay"},
    {"flag": "🇧🇴", "name": "bolivia"},
    {"flag": "🇻🇪", "name": "venezuela"},
    {"flag": "🇬🇹", "name": "guatemala"},
    {"flag": "🇭🇳", "name": "honduras"},
    {"flag": "🇳🇮", "name": "nicaragua"},
    {"flag": "🇸🇻", "name": "el salvador"},
    {"flag": "🇩🇴", "name": "dominican"},
    {"flag": "🇵🇷", "name": "puerto rico"},
    {"flag": "🇭🇹", "name": "haiti"},
    {"flag": "🇹🇹", "name": "trinidad"},
    {"flag": "🇧🇧", "name": "barbados"},
    {"flag": "🇧🇸", "name": "bahamas"},
    {"flag": "🇫🇯", "name": "fiji"},
    {"flag": "🇼🇸", "name": "samoa"},
    {"flag": "🇹🇴", "name": "tonga"},
    {"flag": "🇵🇬", "name": "papua"},
    {"flag": "🇧🇳", "name": "brunei"},
    {"flag": "🇰🇭", "name": "cambodia"},
    {"flag": "🇱🇦", "name": "laos"},
    {"flag": "🇲🇲", "name": "myanmar"},
    {"flag": "🇲🇳", "name": "mongolia"},
    {"flag": "🇰🇿", "name": "kazakhstan"},
    {"flag": "🇺🇿", "name": "uzbekistan"},
    {"flag": "🇹🇲", "name": "turkmenistan"},
    {"flag": "🇰🇬", "name": "kyrgyzstan"},
    {"flag": "🇹🇯", "name": "tajikistan"},
    {"flag": "🇧🇹", "name": "bhutan"},
    {"flag": "🇹🇼", "name": "taiwan"},
    {"flag": "🇭🇰", "name": "hong kong"},
    {"flag": "🇲🇴", "name": "macau"},
]


def load_phrases() -> list[str]:
    return json.loads(PHRASES_PATH.read_text(encoding="utf-8"))


def phrase_for(index: int, phrases: list[str]) -> str:
    if index < len(phrases):
        return phrases[index]
    return "أحبكِ للأبد. ❤️"


def country_for(index: int) -> dict[str, str]:
    return COUNTRIES[index % len(COUNTRIES)]


def file_hash(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_exif_datetime(path: Path) -> datetime | None:
    try:
        with Image.open(path) as im:
            exif = im.getexif()
            if not exif:
                return None
            for tag in (36867, 306):
                raw = exif.get(tag)
                if not raw:
                    continue
                text = str(raw).strip()
                for fmt in ("%Y:%m:%d %H:%M:%S", "%Y-%m-%d %H:%M:%S"):
                    try:
                        return datetime.strptime(text, fmt).replace(tzinfo=timezone.utc)
                    except ValueError:
                        continue
    except Exception:
        return None
    return None


def parse_date_from_name(name: str) -> datetime | None:
    stem = Path(name).stem.translate(ARABIC_DIGITS)
    patterns = [
        r"IMG[-_]?(\d{4})(\d{2})(\d{2})",
        r"WhatsApp Image (\d{4})-(\d{2})-(\d{2})",
        r"(\d{4})[-_](\d{2})[-_](\d{2})",
        r"(\d{4})(\d{2})(\d{2})[_\s]",
    ]
    for pattern in patterns:
        m = re.search(pattern, name, re.I)
        if not m:
            continue
        y, mo, d = map(int, m.groups()[:3])
        if 2018 <= y <= 2035 and 1 <= mo <= 12 and 1 <= d <= 31:
            try:
                return datetime(y, mo, d, tzinfo=timezone.utc)
            except ValueError:
                continue
    m = re.match(r"^(\d{13})$", stem)
    if m:
        return datetime.fromtimestamp(int(m.group(1)) / 1000, tz=timezone.utc)
    m = re.match(r"^(\d{10})$", stem)
    if m:
        return datetime.fromtimestamp(int(m.group(1)), tz=timezone.utc)
    return None


def resolve_sort_datetime(path: Path) -> datetime:
    return (
        parse_exif_datetime(path)
        or parse_date_from_name(path.name)
        or datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
    )


def optimize_image(src: Path, dst: Path) -> tuple[int, int]:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        w, h = im.size
        if w > MAX_WIDTH:
            ratio = MAX_WIDTH / w
            im = im.resize((MAX_WIDTH, int(h * ratio)), Image.Resampling.LANCZOS)
        im.save(dst, "JPEG", quality=JPEG_QUALITY, optimize=True)
        return im.size


def main() -> None:
    if not SOURCE.is_dir():
        raise SystemExit(f"Source folder not found: {SOURCE}")

    phrases = load_phrases()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    for old in OUT_DIR.glob("photo-*.jpg"):
        old.unlink()

    seen_hashes: set[str] = set()
    entries: list[dict] = []
    files = [p for p in SOURCE.iterdir() if p.is_file() and p.suffix.lower() in EXTS]

    for path in files:
        if path.suffix.lower() in {".heic", ".heif"} and not HEIF:
            continue
        try:
            digest = file_hash(path)
        except OSError:
            continue
        if digest in seen_hashes:
            continue
        seen_hashes.add(digest)
        entries.append(
            {
                "path": path,
                "sort_date": resolve_sort_datetime(path),
                "original": path.name.lower(),
            }
        )

    entries.sort(key=lambda e: (e["sort_date"], e["original"]))

    manifest_items: list[dict] = []
    for entry in entries:
        order = len(manifest_items) + 1
        filename = f"photo-{order:03d}.jpg"
        out_path = OUT_DIR / filename
        try:
            w, h = optimize_image(entry["path"], out_path)
        except Exception:
            continue

        country = country_for(order - 1)
        manifest_items.append(
            {
                "id": f"photo-{order:03d}",
                "order": order,
                "src": f"./photos/{filename}",
                "caption": phrase_for(order - 1, phrases),
                "country": country["name"],
                "countryFlag": country["flag"],
                "date": entry["sort_date"].strftime("%d/%m/%Y"),
                "width": w,
                "height": h,
                "span": "tall" if h > w * 1.15 else ("wide" if w > h * 1.15 else "square"),
            }
        )

    lines = [
        "/*",
        "Noir Romance / Glassmorphism",
        "- Gallery photos from ❤MY Heart❤ (sorted chronologically)",
        "*/",
        "",
        "export type GalleryPhoto = {",
        "  id: string;",
        "  order: number;",
        "  src: string;",
        "  caption: string;",
        "  country: string;",
        "  countryFlag: string;",
        "  date: string;",
        "  width: number;",
        "  height: number;",
        '  span: "square" | "tall" | "wide";',
        "};",
        "",
        "export const galleryPhotos: GalleryPhoto[] = ",
        json.dumps(manifest_items, ensure_ascii=False, indent=2),
        ";",
        "",
    ]
    MANIFEST.write_text("\n".join(lines), encoding="utf-8")

    print(
        json.dumps(
            {
                "source_count": len(files),
                "output_count": len(manifest_items),
                "phrases_used": min(len(manifest_items), len(phrases)),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
