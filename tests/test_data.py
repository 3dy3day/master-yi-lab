import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "matchups.json"
ABILITIES = ROOT / "data" / "abilities.json"
REQUIRED = {"champion", "lane", "difficulty", "trading", "danger",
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
        import os
        for key, m in self.matchups.items():
            clip = m.get("trade_clip")
            if clip:
                self.assertTrue((ROOT / clip).exists(), f"{key} clip missing: {clip}")
                self.assertIn("video_id", m.get("trade_clip_source", {}), key)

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
                self.assertTrue(
                    s["video"] is None or s["video"].startswith(
                        "https://d28xe8vt774jo5.cloudfront.net/champion-abilities/"),
                    f"{champ} {s['slot']} video")

if __name__ == "__main__":
    unittest.main()
