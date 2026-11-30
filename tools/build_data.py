#!/usr/bin/env python3
"""Regenerate data/matchups.json from the Yi overlay's bundled data.

Only pre-game fields are kept. Key-skill / cooldown (timer) fields are
intentionally dropped here so the shipped data can never drive a real-time
in-game timer — the pre-game-only boundary is enforced in the data itself.

Usage:
    python3 tools/build_data.py /path/to/yi_overlay/data/matchups.json
"""
import json
import sys
from pathlib import Path

KEEP = [
    "champion", "lane", "difficulty", "trading", "danger",
    "wave_policy", "wave_policy_text", "win_condition",
    "videos", "source_video_ids",
]

def main() -> None:
    src = Path(sys.argv[1])
    d = json.loads(src.read_text(encoding="utf-8"))
    out = {
        "schema": 2,
        "source": "Master Yi KB v1.7 (505 notes / 9,916 points, distilled from MonsterSSSLab videos)",
        "champion_count": d["champion_count"],
        "notes_used": d["notes_used"],
        "matchups": {
            k: {f: m.get(f) for f in KEEP} for k, m in d["matchups"].items()
        },
    }
    dest = Path(__file__).resolve().parent.parent / "data" / "matchups.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {dest} with {len(out['matchups'])} matchups")

if __name__ == "__main__":
    main()
