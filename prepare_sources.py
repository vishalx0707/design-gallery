"""Copy selected raw Pinterest photographs with provenance into the local design study."""
from __future__ import annotations

import json
import shutil
from pathlib import Path
from io import BytesIO

import requests
from PIL import Image

ROOT = Path(__file__).resolve().parent
ARCHIVE = Path(r"C:\dev\designer tool")
DEST = ROOT / "assets" / "sources"
DEST.mkdir(parents=True, exist_ok=True)

# Positions refer to the archive's immutable inventory/contact-sheet ordering.
# Designed pins and the two explicit exclusions are deliberately not source photos.
archive_selection = {
    "horses": 27,
    "road-car": 28,
    "cloud-soft": 31,
    "cloud-tall": 37,
    "green-portal": 43,
    "motion-green": 46,
    "burning-car": 69,
    "blue-flower": 74,
    "pink-flower": 77,
    "garden-arch": 81,
    "stone-arch": 91,
    "green-hill": 115,
    "soft-flowers": 117,
    "butterfly": 121,
    "night-figure": 133,
    "portrait": 135,
    "silver-flowers": 152,
    "blue-butterfly": 154,
    "blue-abstract": 219,
    "pink-tulip": 224,
    "cloud-isolated": 232,
    "lilies": 237,
}

inventory = [json.loads(line) for line in (ARCHIVE / "research" / "inventory.jsonl").read_text(encoding="utf-8").splitlines()]
manifest = []
for name, index in archive_selection.items():
    record = inventory[index - 1]
    source = ARCHIVE / record["local_path"]
    ext = source.suffix.lower()
    target = DEST / f"{name}{ext}"
    shutil.copy2(source, target)
    manifest.append({
        "name": name,
        "file": target.relative_to(ROOT).as_posix(),
        "width": record["width"],
        "height": record["height"],
        "source_pin": record["associations"][0]["source_pin_url"],
        "source_image": record["associations"][0]["source_url"],
        "archive_stable_id": record["stable_id"],
        "kind": "Pinterest archive photograph",
    })

# Raw photographic pins selected in a signed-in live Pinterest search on 2026-09-30.
live = [
    ("orange-lily", "https://i.pinimg.com/originals/4e/43/48/4e4348618d7d1afce413a64cc53733d6.jpg", "https://in.pinterest.com/pin/2392606049345234/"),
    ("white-lily-red", "https://i.pinimg.com/originals/9c/41/d4/9c41d43da58955801cd65b809047616e.jpg", "https://in.pinterest.com/pin/10977592837950431/"),
    ("pink-stem", "https://i.pinimg.com/originals/70/bb/3b/70bb3b65dd05231acf29ee49298da563.jpg", "https://in.pinterest.com/pin/313915036551106124/"),
]
for name, url, pin in live:
    response = requests.get(url, timeout=30)
    response.raise_for_status()
    im = Image.open(BytesIO(response.content))
    im.verify()
    im = Image.open(BytesIO(response.content))
    target = DEST / f"{name}.jpg"
    target.write_bytes(response.content)
    manifest.append({
        "name": name, "file": target.relative_to(ROOT).as_posix(),
        "width": im.width, "height": im.height, "source_pin": pin,
        "source_image": url, "kind": "Live Pinterest raw photograph",
    })

(ROOT / "sources.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
print(f"Prepared {len(manifest)} source photographs in {DEST}")
for item in manifest:
    print(f"{item['name']:19} {item['width']:5} x {item['height']:5}")
