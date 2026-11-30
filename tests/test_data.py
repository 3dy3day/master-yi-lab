import json
import unittest
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data" / "matchups.json"
REQUIRED = {"champion", "lane", "difficulty", "trading", "danger",
            "wave_policy", "win_condition", "videos"}
FORBIDDEN = {"key_skill", "key_skill_cd_seconds", "key_skill_note"}

class TestMatchupData(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(DATA.read_text(encoding="utf-8"))
        cls.matchups = cls.data["matchups"]

    def test_counts(self):
        self.assertEqual(len(self.matchups), 96)
        self.assertEqual(self.data["champion_count"], 93)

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
            self.assertIn(m["lane"], {"TOP", "MID", "JG", "BOT"}, key)

if __name__ == "__main__":
    unittest.main()
