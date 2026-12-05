import json
import shutil
import tempfile
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from build_index import build_index  # noqa: E402


class TestBuildIndex(unittest.TestCase):
    def test_builds_content_index_with_per_file_hashes(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            idx, audio = build_index(ROOT, out)
            self.assertEqual(len(idx["packs"]), 1)
            self.assertGreaterEqual(idx["totalItems"], 20)
            first_file = idx["packs"][0]["itemFiles"][0]
            self.assertEqual(len(first_file["hash"]), 10)
            self.assertTrue((out / "content/content-index.json").exists())
            self.assertTrue((out / "content/audio-manifest.json").exists())
            self.assertIn("vocab", audio)
            self.assertIn("songs", audio)

    def test_changing_file_updates_its_hash_and_indexes_audio(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td) / "repo"
            out1 = Path(td) / "out1"
            out2 = Path(td) / "out2"
            shutil.copytree(ROOT / "content", tmp / "content")

            # Add dummy mp3 to verify audio-manifest indexing
            vocab_dir = tmp / "content/core/audio/vocab"
            vocab_dir.mkdir(parents=True, exist_ok=True)
            (vocab_dir / "w_hsk1_shui.mp3").write_bytes(b"ID3dummy")

            idx1, audio1 = build_index(tmp, out1)
            h1 = idx1["packs"][0]["itemFiles"][0]["hash"]
            self.assertIn("w_hsk1_shui", audio1["vocab"])

            # Mutate hsk1_p01.json -> hash must change
            p = tmp / "content/core/items/hsk1_p01.json"
            data = json.loads(p.read_text(encoding="utf-8"))
            data["items"][0]["hint"] = "Updated hint"
            p.write_text(json.dumps(data), encoding="utf-8")

            idx2, _ = build_index(tmp, out2)
            h2 = idx2["packs"][0]["itemFiles"][0]["hash"]
            self.assertNotEqual(h1, h2)


if __name__ == "__main__":
    unittest.main()
