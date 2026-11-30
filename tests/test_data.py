import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "matchups.json"
ABILITIES = ROOT / "data" / "abilities.json"
REQUIRED = {"champion", "lane", "trading", "danger",
            "wave_policy", "win_condition", "videos", "rating"}
FORBIDDEN = {"key_skill", "key_skill_cd_seconds", "key_skill_note"}
RATINGS = {"Very Easy", "Easy", "Mid", "Hard", "Very Hard", "N/A"}

class TestMatchupData(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(DATA.read_text(encoding="utf-8"))
        cls.matchups = cls.data["matchups"]

    def test_counts(self):
        self.assertEqual(len(self.matchups), 190)
        self.assertEqual(self.data["champion_count"], 162)

    def test_required_fields_present(self):
        for key, m in self.matchups.items():
            missing = REQUIRED - set(m)
            self.assertFalse(missing, f"{key} missing {missing}")
            self.assertGreater(m["videos"], 0, key)

    def test_no_timer_fields_shipped(self):
        for key, m in self.matchups.items():
            leaked = FORBIDDEN & set(m)
            self.assertFalse(leaked, f"{key} ships forbidden fields {leaked}")

    def test_lanes_valid(self):
        for key, m in self.matchups.items():
            self.assertIn(m["lane"], {"TOP", "MID", "JG", "BOT", "SUP"}, key)

    def test_trade_clips_exist(self):
        for key, m in self.matchups.items():
            clips = m.get("trade_clips") or []
            self.assertLessEqual(len(clips), 3, f"{key} has more than 3 trade examples")
            for c in clips:
                self.assertTrue((ROOT / c["path"]).exists(), f"{key} clip missing: {c['path']}")
                self.assertIn("video_id", c, key)

    def test_card_text_is_english(self):
        import re
        jp = re.compile(r"[\u3040-\u30ff]")
        for key, m in self.matchups.items():
            for f in ("trading", "danger", "wave_policy_text", "win_condition", "wave_policy"):
                self.assertFalse(jp.search(m.get(f) or ""), f"{key} {f} still Japanese")

    def test_ratings_valid(self):
        for key, m in self.matchups.items():
            self.assertIn(m["rating"], RATINGS, key)

class TestAbilitiesData(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.abilities = json.loads(ABILITIES.read_text(encoding="utf-8"))["champions"]
        cls.matchups = json.loads(DATA.read_text(encoding="utf-8"))["matchups"]

    def test_every_champion_has_abilities(self):
        champs = {m["champion"] for m in self.matchups.values()}
        self.assertEqual(champs - set(self.abilities), set())

    def test_spell_shape(self):
        for champ, a in self.abilities.items():
            self.assertTrue(a["icon"].startswith("https://"), champ)
            self.assertEqual([s["slot"] for s in a["spells"]],
                             ["Passive", "Q", "W", "E", "R"], champ)
            for s in a["spells"]:
                self.assertTrue(s["name"], champ)
                self.assertTrue(s["desc"], champ)
                v = s["video"]
                if v is None:
                    continue
                if v.startswith("assets/skill-clips/"):
                    self.assertTrue((ROOT / v).exists(), f"{champ} {s['slot']} local clip missing")
                else:
                    self.assertTrue(
                        v.startswith("https://d28xe8vt774jo5.cloudfront.net/champion-abilities/"),
                        f"{champ} {s['slot']} video")

class TestEnrichment(unittest.TestCase):
    CAPS = {"trading_points": 6, "danger_points": 5, "early_lane": 4,
            "items_runes": 4, "mistakes": 3, "win_points": 2}

    def test_points_english_and_capped(self):
        data = json.loads((ROOT / "data" / "matchups.json").read_text())
        kana = re.compile(r"[\u3040-\u30ff]")
        for key, m in data["matchups"].items():
            for field, cap in self.CAPS.items():
                pts = m.get(field) or []
                self.assertLessEqual(len(pts), cap, f"{key} {field} over cap")
                for p in pts:
                    self.assertFalse(kana.search(p), f"{key} {field} has Japanese: {p}")


class TestJapaneseEdition(unittest.TestCase):
    def test_ja_matchups_cover_all_keys(self):
        en = json.loads((ROOT / "data" / "matchups.json").read_text())
        ja = json.loads((ROOT / "data" / "matchups_ja.json").read_text())
        self.assertEqual(set(ja["matchups"]), set(en["matchups"]))
        kana = re.compile(r"[\u3040-\u30ff]")
        for key, m in ja["matchups"].items():
            for f in ("trading", "danger", "wave_policy_text", "win_condition"):
                self.assertIn(f, m, f"{key} missing {f}")
            for p in m.get("trading_points") or []:
                self.assertTrue(kana.search(p), f"{key} trading_points not Japanese: {p}")

    def test_ja_abilities_and_techniques(self):
        ab = json.loads((ROOT / "data" / "abilities_ja.json").read_text())
        self.assertIn("Darius", ab["champions"])
        self.assertTrue(ab["champions"]["Darius"]["name_ja"])
        tj = json.loads((ROOT / "data" / "techniques_ja.json").read_text())
        te = json.loads((ROOT / "data" / "techniques.json").read_text())
        self.assertEqual(len(tj["techniques"]), len(te["techniques"]))


class TestTechniques(unittest.TestCase):
    def test_techniques_present_and_shaped(self):
        tech = json.loads((ROOT / "data" / "techniques.json").read_text(encoding="utf-8"))["techniques"]
        self.assertGreaterEqual(len(tech), 10)
        for t in tech:
            for f in ("name", "input", "summary", "how", "when"):
                self.assertTrue(t.get(f), f"technique missing {f}: {t.get('name')}")

if __name__ == "__main__":
    unittest.main()
