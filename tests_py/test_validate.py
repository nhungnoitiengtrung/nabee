import json
import shutil
import tempfile
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from validate import validate_repo  # noqa: E402


class TestValidateRepo(unittest.TestCase):
    def _clone_minimal(self, tmp: Path):
        shutil.copytree(ROOT / "schemas", tmp / "schemas")
        shutil.copytree(ROOT / "content", tmp / "content")

    def test_real_repo_passes(self):
        errors, stats = validate_repo(ROOT)
        self.assertEqual(errors, [])
        self.assertGreaterEqual(stats["packs"], 1)
        self.assertGreaterEqual(stats["items"], 20)

    def test_detects_duplicate_item_id(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            p_file = tmp / "content/core/items/hsk1_p01.json"
            data = json.loads(p_file.read_text(encoding="utf-8"))
            data["items"].append(data["items"][0])
            p_file.write_text(json.dumps(data), encoding="utf-8")

            errors, _ = validate_repo(tmp)
            self.assertTrue(any("Duplicate item id" in e for e in errors))

    def test_detects_missing_referenced_item_file(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            pack_file = tmp / "content/core/pack.json"
            pack = json.loads(pack_file.read_text(encoding="utf-8"))
            pack["itemFiles"].append("items/missing_pack.json")
            pack_file.write_text(json.dumps(pack), encoding="utf-8")

            errors, _ = validate_repo(tmp)
            self.assertTrue(any("Missing item file" in e for e in errors))

    def test_detects_leaked_private_key(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            (tmp / "leak.txt").write_text("-----BEGIN PRIVATE KEY-----\nabc", encoding="utf-8")

            errors, _ = validate_repo(tmp)
            self.assertTrue(any("SECURITY:" in e for e in errors))



    def test_detects_broken_map_portal(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            maps_file = tmp / "content/core/maps.json"
            data = json.loads(maps_file.read_text(encoding="utf-8"))
            data["maps"]["macvien"]["portals"].append({
                "x": 50, "y": 50, "targetMap": "nonexistent_map", "label": "Broken"
            })
            maps_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("Broken portal" in e for e in errors))


if __name__ == "__main__":
    unittest.main()


class TestValidateNpcAndStory(unittest.TestCase):
    def _clone_minimal(self, tmp: Path):
        shutil.copytree(ROOT / "schemas", tmp / "schemas")
        shutil.copytree(ROOT / "content", tmp / "content")

    def test_detects_unknown_npc_map(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            npcs_file = tmp / "content/core/npcs.json"
            data = json.loads(npcs_file.read_text(encoding="utf-8"))
            data["npcs"][0]["mapId"] = "ghost_map"
            npcs_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown mapId" in e for e in errors))

    def test_detects_unknown_story_speaker(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            story_file = tmp / "content/core/story/world_story.json"
            data = json.loads(story_file.read_text(encoding="utf-8"))
            data["chapters"][0]["speakerNpcId"] = "unknown_npc"
            story_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown speakerNpcId" in e for e in errors))


class TestValidateQuestsAndCosmetics(unittest.TestCase):
    def _clone_minimal(self, tmp: Path):
        shutil.copytree(ROOT / "schemas", tmp / "schemas")
        shutil.copytree(ROOT / "content", tmp / "content")

    def test_detects_unknown_quest_npc(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            q_file = tmp / "content/core/quests.json"
            data = json.loads(q_file.read_text(encoding="utf-8"))
            data["quests"][0]["giverNpcId"] = "ghost_npc"
            q_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown giverNpcId" in e for e in errors))

    def test_detects_unknown_quest_cosmetic(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            q_file = tmp / "content/core/quests.json"
            data = json.loads(q_file.read_text(encoding="utf-8"))
            data["quests"][0]["rewardCosmeticId"] = "missing_aura"
            q_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown rewardCosmeticId" in e for e in errors))


class TestValidateBosses(unittest.TestCase):
    def _clone_minimal(self, tmp: Path):
        shutil.copytree(ROOT / "schemas", tmp / "schemas")
        shutil.copytree(ROOT / "content", tmp / "content")

    def test_detects_unknown_boss_map(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            b_file = tmp / "content/core/bosses.json"
            data = json.loads(b_file.read_text(encoding="utf-8"))
            data["bosses"][0]["mapId"] = "void_map"
            b_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown mapId" in e for e in errors))

    def test_detects_unknown_boss_guardian(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            self._clone_minimal(tmp)
            b_file = tmp / "content/core/bosses.json"
            data = json.loads(b_file.read_text(encoding="utf-8"))
            data["bosses"][0]["guardianNpcId"] = "ghost_guardian"
            b_file.write_text(json.dumps(data), encoding="utf-8")
            errors, _ = validate_repo(tmp)
            self.assertTrue(any("unknown guardianNpcId" in e for e in errors))


class TestSimulateSrs(unittest.TestCase):
    def test_100_day_simulation_reaches_season1_milestones(self):
        from simulate import run_simulation
        hist = run_simulation(new_per_day=10, accuracy=0.82, days=100, seed=42)
        by_day = {r["day"]: r for r in hist}
        self.assertEqual(by_day[3]["seen"], 30)
        self.assertGreaterEqual(by_day[10]["box4_plus"], 10)
        self.assertGreaterEqual(by_day[30]["box4_plus"], 130)
        self.assertGreaterEqual(by_day[50]["box4_plus"], 300)
        self.assertGreaterEqual(by_day[75]["box4_plus"], 480)
        self.assertEqual(by_day[100]["seen"], 1000)
        self.assertGreaterEqual(by_day[100]["box4_plus"], 680)
