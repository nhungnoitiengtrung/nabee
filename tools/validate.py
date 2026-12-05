#!/usr/bin/env python3
"""
tools/validate.py — S09/S29/S36/S41: Content Schema, Duplicate ID, Portal, NPC/Story, Quests/Cosmetics & Secret Validator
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
    stats = {
        "packs": 0, "item_files": 0, "items": 0, "maps": 0,
        "pets": 0, "npcs": 0, "chapters": 0, "cosmetics": 0, "quests": 0, "bosses": 0, "characters": 0
    }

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

    # 2. Load core schemas
    try:
        pack_schema = _load_json(root_dir / "schemas/pack.schema.json")
        items_schema = _load_json(root_dir / "schemas/items.schema.json")
    except Exception as e:
        errors.append(f"Missing or invalid schema file: {e}")
        return errors, stats

    # 3. Validate content/*/pack.json and referenced item files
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

        audio_dir = pack_dir / "audio"
        if audio_dir.exists():
            for mp3 in sorted(audio_dir.rglob("*.mp3")):
                if mp3.stat().st_size == 0:
                    errors.append(f"Empty 0-byte audio file: {mp3.relative_to(root_dir).as_posix()}")

    # 4. Validate maps.json + portal graph + bg assets
    map_ids = set()
    maps_path = root_dir / "content/core/maps.json"
    maps_schema_path = root_dir / "schemas/maps.schema.json"
    if maps_path.exists() and maps_schema_path.exists():
        try:
            maps_data = _load_json(maps_path)
            validate(instance=maps_data, schema=_load_json(maps_schema_path))
            map_ids = set(maps_data["maps"].keys())
            if maps_data["defaultMapId"] not in map_ids:
                errors.append(f"defaultMapId '{maps_data['defaultMapId']}' not in maps")
            for mid, mobj in maps_data["maps"].items():
                stats["maps"] += 1
                if not (root_dir / mobj["bg"]).exists():
                    errors.append(f"Missing map bg asset for '{mid}': {mobj['bg']}")
                for portal in mobj.get("portals", []):
                    if portal["targetMap"] not in map_ids:
                        errors.append(f"Broken portal in map '{mid}': targetMap '{portal['targetMap']}' not found")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/maps.json: {e}")

    # 5. Validate pets/*.json + sprite assets
    pets_schema_path = root_dir / "schemas/pets.schema.json"
    if pets_schema_path.exists():
        pets_schema = _load_json(pets_schema_path)
        for pet_file in sorted((root_dir / "content/core/pets").glob("*.json")) if (root_dir / "content/core/pets").exists() else []:
            try:
                pdata = _load_json(pet_file)
                validate(instance=pdata, schema=pets_schema)
                stats["pets"] += 1
                for st in pdata.get("stages", []):
                    if not (root_dir / st["sprite"]).exists():
                        errors.append(f"Missing pet sprite in {pet_file.name}: {st['sprite']}")
            except (Exception, ValidationError) as e:
                errors.append(f"Invalid {pet_file.name}: {e}")

    # 6. Validate npcs.json + sprite/portrait assets + mapId references
    npc_ids = set()
    npcs_path = root_dir / "content/core/npcs.json"
    npcs_schema_path = root_dir / "schemas/npcs.schema.json"
    if npcs_path.exists() and npcs_schema_path.exists():
        try:
            npcs_data = _load_json(npcs_path)
            validate(instance=npcs_data, schema=_load_json(npcs_schema_path))
            for npc in npcs_data.get("npcs", []):
                nid = npc["id"]
                if nid in npc_ids:
                    errors.append(f"Duplicate NPC id '{nid}' in content/core/npcs.json")
                npc_ids.add(nid)
                stats["npcs"] += 1
                if map_ids and npc["mapId"] not in map_ids:
                    errors.append(f"NPC '{nid}' references unknown mapId '{npc['mapId']}'")
                if not (root_dir / npc["sprite"]).exists():
                    errors.append(f"Missing NPC sprite for '{nid}': {npc['sprite']}")
                if not (root_dir / npc["portrait"]).exists():
                    errors.append(f"Missing NPC portrait for '{nid}': {npc['portrait']}")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/npcs.json: {e}")

    # 7. Validate story/world_story.json + speakerNpcId references
    story_path = root_dir / "content/core/story/world_story.json"
    story_schema_path = root_dir / "schemas/story.schema.json"
    if story_path.exists() and story_schema_path.exists():
        try:
            story_data = _load_json(story_path)
            validate(instance=story_data, schema=_load_json(story_schema_path))
            seen_ch = set()
            for ch in story_data.get("chapters", []):
                cid = ch["id"]
                if cid in seen_ch:
                    errors.append(f"Duplicate chapter id '{cid}' in world_story.json")
                seen_ch.add(cid)
                stats["chapters"] += 1
                if npc_ids and ch["speakerNpcId"] not in npc_ids:
                    errors.append(f"Story chapter '{cid}' references unknown speakerNpcId '{ch['speakerNpcId']}'")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/story/world_story.json: {e}")

    # 8. Validate cosmetics.json
    cosmetic_ids = set()
    cos_path = root_dir / "content/core/cosmetics.json"
    cos_schema_path = root_dir / "schemas/cosmetics.schema.json"
    if cos_path.exists() and cos_schema_path.exists():
        try:
            cos_data = _load_json(cos_path)
            validate(instance=cos_data, schema=_load_json(cos_schema_path))
            for c in cos_data.get("cosmetics", []):
                cid = c["id"]
                if cid in cosmetic_ids:
                    errors.append(f"Duplicate cosmetic id '{cid}' in content/core/cosmetics.json")
                cosmetic_ids.add(cid)
                stats["cosmetics"] += 1
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/cosmetics.json: {e}")

    # 9. Validate quests.json + giverNpcId + rewardCosmeticId
    quests_path = root_dir / "content/core/quests.json"
    quests_schema_path = root_dir / "schemas/quests.schema.json"
    if quests_path.exists() and quests_schema_path.exists():
        try:
            q_data = _load_json(quests_path)
            validate(instance=q_data, schema=_load_json(quests_schema_path))
            seen_q = set()
            for q in q_data.get("quests", []):
                qid = q["id"]
                if qid in seen_q:
                    errors.append(f"Duplicate quest id '{qid}' in content/core/quests.json")
                seen_q.add(qid)
                stats["quests"] += 1
                if npc_ids and q["giverNpcId"] not in npc_ids:
                    errors.append(f"Quest '{qid}' references unknown giverNpcId '{q['giverNpcId']}'")
                rcid = q.get("rewardCosmeticId")
                if rcid and cosmetic_ids and rcid not in cosmetic_ids:
                    errors.append(f"Quest '{qid}' references unknown rewardCosmeticId '{rcid}'")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/quests.json: {e}")


    # 10. Validate bosses.json + mapId + guardianNpcId
    bosses_path = root_dir / "content/core/bosses.json"
    bosses_schema_path = root_dir / "schemas/bosses.schema.json"
    if bosses_path.exists() and bosses_schema_path.exists():
        try:
            b_data = _load_json(bosses_path)
            validate(instance=b_data, schema=_load_json(bosses_schema_path))
            seen_b = set()
            for b in b_data.get("bosses", []):
                bid = b["id"]
                if bid in seen_b:
                    errors.append(f"Duplicate boss id '{bid}' in content/core/bosses.json")
                seen_b.add(bid)
                stats["bosses"] += 1
                if map_ids and b["mapId"] not in map_ids:
                    errors.append(f"Boss '{bid}' references unknown mapId '{b['mapId']}'")
                if npc_ids and b["guardianNpcId"] not in npc_ids:
                    errors.append(f"Boss '{bid}' references unknown guardianNpcId '{b['guardianNpcId']}'")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/bosses.json: {e}")


    # 11. Validate characters.json + prologue backdrop + avatar assets
    chars_path = root_dir / "content/core/characters.json"
    chars_schema_path = root_dir / "schemas/characters.schema.json"
    if chars_path.exists() and chars_schema_path.exists():
        try:
            c_data = _load_json(chars_path)
            validate(instance=c_data, schema=_load_json(chars_schema_path))
            bg = c_data["prologue"]["backdrop"]
            if not (root_dir / bg).exists():
                errors.append(f"Missing prologue backdrop asset: {bg}")
            seen_c = set()
            for ch in c_data.get("characters", []):
                cid = ch["id"]
                if cid in seen_c:
                    errors.append(f"Duplicate character id '{cid}' in content/core/characters.json")
                seen_c.add(cid)
                stats["characters"] += 1
                if not (root_dir / ch["avatar"]).exists():
                    errors.append(f"Missing character avatar for '{cid}': {ch['avatar']}")
        except (Exception, ValidationError) as e:
            errors.append(f"Invalid content/core/characters.json: {e}")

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
        f"OK: Validated {stats['packs']} pack(s), {stats['item_files']} item file(s), "
        f"{stats['items']} item(s), {stats['maps']} map(s), {stats['pets']} pet(s), "
        f"{stats['npcs']} npc(s), {stats['chapters']} chapter(s), "
        f"{stats['cosmetics']} cosmetic(s), {stats['quests']} quest(s), {stats['bosses']} boss(es), {stats['characters']} character(s)."
    )


if __name__ == "__main__":
    main()
