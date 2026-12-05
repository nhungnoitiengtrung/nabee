#!/usr/bin/env python3
"""
tools/build_index.py — S10: Generates content-index.json & audio-manifest.json
with per-file SHA-256 hashes inside --out-dir (never commits back to main).
"""
import argparse
import hashlib
import json
from pathlib import Path


def file_hash(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:10]


def _load_json(path: Path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def build_index(root_dir: Path, out_dir: Path):
    content_dir = root_dir / "content"
    packs_out = []
    total_items = 0
    audio_manifest = {"vocab": {}, "songs": {}}

    for pack_path in sorted(content_dir.glob("*/pack.json")):
        pack_data = _load_json(pack_path)
        pack_dir = pack_path.parent
        item_files_out = []

        for rel_item in pack_data.get("itemFiles", []):
            item_path = pack_dir / rel_item
            item_data = _load_json(item_path)
            count = len(item_data.get("items", []))
            total_items += count
            item_files_out.append({
                "fileId": item_data["fileId"],
                "topic": item_data["topic"],
                "examTag": item_data.get("examTag"),
                "count": count,
                "path": item_path.relative_to(root_dir).as_posix(),
                "hash": file_hash(item_path),
            })

        packs_out.append({
            "packId": pack_data["packId"],
            "name": pack_data["name"],
            "version": pack_data["version"],
            "topics": pack_data.get("topics", []),
            "path": pack_path.relative_to(root_dir).as_posix(),
            "hash": file_hash(pack_path),
            "itemFiles": item_files_out,
        })

        for kind in ("vocab", "songs"):
            adir = pack_dir / "audio" / kind
            if adir.exists():
                for mp3 in sorted(adir.glob("*.mp3")):
                    audio_manifest[kind][mp3.stem] = {
                        "path": mp3.relative_to(root_dir).as_posix(),
                        "hash": file_hash(mp3),
                    }

    content_index = {
        "packs": packs_out,
        "totalItems": total_items,
    }

    target_content = out_dir / "content"
    target_content.mkdir(parents=True, exist_ok=True)
    (target_content / "content-index.json").write_text(
        json.dumps(content_index, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    (target_content / "audio-manifest.json").write_text(
        json.dumps(audio_manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    return content_index, audio_manifest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", default="_site", help="Build output directory")
    args = parser.parse_args()
    root_dir = Path(__file__).resolve().parent.parent
    out_dir = (root_dir / args.out_dir).resolve()
    idx, audio = build_index(root_dir, out_dir)
    print(
        f"OK: Built content-index.json ({len(idx['packs'])} pack(s), {idx['totalItems']} item(s)) "
        f"and audio-manifest.json ({len(audio['vocab'])} vocab, {len(audio['songs'])} song(s))."
    )


if __name__ == "__main__":
    main()
