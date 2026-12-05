#!/usr/bin/env python3
"""
tools/validate.py — S09: Content Schema, Duplicate ID & Secret Leak Validator
"""
import json
import sys
from pathlib import Path
from jsonschema import validate, ValidationError

SECRET_MARKERS = (
    "BEGIN PRIVATE KEY",
    "BEGIN EC PRIVATE KEY",
    "BEGIN RSA PRIVATE KEY",
    "BEGIN OPENSSH PRIVATE KEY",
)

TEXT_EXTS = {".json", ".js", ".mjs", ".html", ".css", ".md", ".yml", ".yaml", ".txt", ".pem", ".key"}


def _load_json(path: Path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def validate_repo(root_dir: Path):
    errors = []
    stats = {"packs": 0, "item_files": 0, "items": 0}

    # 1. Secret leak scan
    for p in root_dir.rglob("*"):
        if not p.is_file():
            continue
        rel = p.relative_to(root_dir).as_posix()
        if rel.startswith((".git/", "_site/", ".venv/", "node_modules/", "tools/validate.py", "tests_py/")):
            continue
        if p.suffix.lower() in TEXT_EXTS:
            text = p.read_text(encoding="utf-8", errors="ignore")
            for marker in SECRET_MARKERS:
                if marker in text:
                    errors.append(f"SECURITY: Possible private key found in {rel}")

    # 2. Load schemas
    try:
        pack_schema = _load_json(root_dir / "schemas/pack.schema.json")
        items_schema = _load_json(root_dir / "schemas/items.schema.json")
    except Exception as e:
        errors.append(f"Missing or invalid schema file: {e}")
        return errors, stats

    # 3. Validate all content/*/pack.json and referenced item files
    content_dir = root_dir / "content"
    pack_files = sorted(content_dir.glob("*/pack.json")) if content_dir.exists() else []
    if not pack_files:
        errors.append("No content/*/pack.json found")
        return errors, stats

    seen_item_ids = {}
    for pack_path in pack_files:
        pack_rel = pack_path.relative_to(root_dir).as_posix()
        try:
            pack_data = _load_json(pack_path)
            validate(instance=pack_data, schema=pack_schema)
            stats["packs"] += 1
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid {pack_rel}: {e}")
            continue

        pack_dir = pack_path.parent
        for rel_item_file in pack_data.get("itemFiles", []):
            item_path = pack_dir / rel_item_file
            item_rel = item_path.relative_to(root_dir).as_posix()
            if not item_path.exists():
                errors.append(f"Missing item file referenced by {pack_rel}: {item_rel}")
                continue
            try:
                item_data = _load_json(item_path)
                validate(instance=item_data, schema=items_schema)
                stats["item_files"] += 1
            except (Exception, ValidationError) as e:
                errors.append(f"Invalid {item_rel}: {e}")
                continue

            for item in item_data.get("items", []):
                iid = item["id"]
                if iid in seen_item_ids:
                    errors.append(f"Duplicate item id '{iid}' in {item_rel} and {seen_item_ids[iid]}")
                else:
                    seen_item_ids[iid] = item_rel
                    stats["items"] += 1

        # 4. Check 0-byte audio files inside pack
        audio_dir = pack_dir / "audio"
        if audio_dir.exists():
            for mp3 in sorted(audio_dir.rglob("*.mp3")):
                if mp3.stat().st_size == 0:
                    errors.append(f"Empty 0-byte audio file: {mp3.relative_to(root_dir).as_posix()}")

    return errors, stats


def main():
    root_dir = Path(__file__).resolve().parent.parent
    errors, stats = validate_repo(root_dir)
    if errors:
        print("CONTENT VALIDATION FAILED:")
        for err in errors:
            print("  -", err)
        sys.exit(1)
    print(
        f"OK: Validated {stats['packs']} pack(s), "
        f"{stats['item_files']} item file(s), {stats['items']} learning item(s)."
    )


if __name__ == "__main__":
    main()
