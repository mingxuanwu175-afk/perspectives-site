"""Build locally served reader pages from an approved issue PDF."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import tempfile

import pymupdf

parser = argparse.ArgumentParser()
parser.add_argument("--source", required=True, type=Path)
parser.add_argument("--download", required=True, type=Path)
parser.add_argument("--issue", required=True, type=int)
args = parser.parse_args()

root = Path(__file__).resolve().parents[1] / "website" / "books"
folder = root / f"issue{args.issue}"
root.mkdir(parents=True, exist_ok=True)
digest = hashlib.sha256(args.source.read_bytes()).hexdigest()
version = digest[:12]
folder.mkdir(exist_ok=True)

# Publish the small manifest last so a reader sees one complete version.
with tempfile.TemporaryDirectory(dir=folder, prefix="build-") as temporary:
    temporary = Path(temporary)
    pages = []
    with pymupdf.open(args.source) as document:
        for index, page in enumerate(document):
            name = f"{version}-p{index + 1:03d}.jpg"
            page.get_pixmap(dpi=144).save(temporary / name, jpg_quality=82)
            pages.append(name)
    pdf_name = f"{version}-issue{args.issue}.pdf"
    shutil.copyfile(args.download, temporary / pdf_name)
    for file in temporary.iterdir():
        os.replace(file, folder / file.name)
    manifest = {
        "issue": args.issue, "pages": pages, "pdf": pdf_name,
        "source_sha256": digest,
    }
    (temporary / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    os.replace(temporary / "manifest.json", folder / "manifest.json")
print(f"Issue {args.issue}: {len(pages)} pages, source {version}")
