#!/usr/bin/env python3
"""Process ❤MY Heart❤ videos into public/videos and generate gallery manifest."""

from __future__ import annotations

import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "❤MY Heart❤"
OUT_DIR = ROOT / "public" / "videos"
MANIFEST = ROOT / "src" / "assets" / "videos" / "galleryVideos.ts"
PHRASES_PATH = ROOT / "scripts" / "video-phrases.json"
PHOTO_PHRASES = ROOT / "scripts" / "photo-phrases.json"
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".m4v", ".avi", ".mkv"}
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def load_phrases() -> list[str]:
    if PHRASES_PATH.is_file():
        data = json.loads(PHRASES_PATH.read_text(encoding="utf-8"))
        if isinstance(data, list) and data:
            return [str(x) for x in data]
    if PHOTO_PHRASES.is_file():
        data = json.loads(PHOTO_PHRASES.read_text(encoding="utf-8"))
        if isinstance(data, list):
            return [str(x) for x in data]
    return ["Capture the happiest moments of your life. ✨"]


def parse_date_from_name(name: str) -> datetime | None:
    stem = Path(name).stem.translate(ARABIC_DIGITS)
    patterns = [
        r"WhatsApp Video (\d{4})-(\d{2})-(\d{2})",
        r"VID[-_]?(\d{4})(\d{2})(\d{2})",
        r"IMG[-_]?(\d{4})(\d{2})(\d{2})",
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
    return None


def resolve_sort_datetime(path: Path) -> datetime:
    return (
        parse_date_from_name(path.name)
        or datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
    )


def phrase_for(index: int, phrases: list[str]) -> str:
    if not phrases:
        return "Capture the happiest moments of your life. ✨"
    return phrases[index % len(phrases)]


def main() -> None:
    if not SOURCE.is_dir():
        raise SystemExit(f"Source folder not found: {SOURCE}")

    phrases = load_phrases()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    for old in OUT_DIR.glob("video-*.mp4"):
        try:
            old.unlink()
        except OSError:
            pass

    entries: list[dict] = []
    files = [p for p in SOURCE.iterdir() if p.is_file() and p.suffix.lower() in VIDEO_EXTS]

    for path in files:
        try:
            entries.append(
                {
                    "path": path,
                    "sort_date": resolve_sort_datetime(path),
                    "original": path.name.lower(),
                }
            )
        except OSError:
            continue

    entries.sort(key=lambda e: (e["sort_date"], e["original"]))

    manifest_items: list[dict] = []
    for entry in entries:
        order = len(manifest_items) + 1
        filename = f"video-{order:03d}.mp4"
        out_path = OUT_DIR / filename
        src_path: Path = entry["path"]
        src_size = src_path.stat().st_size

        if out_path.is_file() and out_path.stat().st_size == src_size:
            pass
        else:
            tmp_path = out_path.with_suffix(".mp4.tmp")
            try:
                shutil.copy2(src_path, tmp_path)
                tmp_path.replace(out_path)
            except OSError:
                if tmp_path.is_file():
                    try:
                        tmp_path.unlink()
                    except OSError:
                        pass
                if not out_path.is_file():
                    raise

        manifest_items.append(
            {
                "id": f"video-{order:03d}",
                "order": order,
                "src": f"./videos/{filename}",
                "caption": phrase_for(order - 1, phrases),
                "date": entry["sort_date"].strftime("%d/%m/%Y"),
            }
        )

    lines = [
        "/*",
        "Noir Romance / Glassmorphism",
        "- Video set from ❤MY Heart❤ (sorted chronologically)",
        "*/",
        "",
        "export type GalleryVideo = {",
        "  id: string;",
        "  order: number;",
        "  src: string;",
        "  caption: string;",
        "  date: string;",
        "};",
        "",
        "export const galleryVideos: GalleryVideo[] = ",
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
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
