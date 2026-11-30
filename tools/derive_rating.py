#!/usr/bin/env python3
"""Derive the 5-step rating (Very Easy .. Very Hard / N/A) for each matchup
from the creator's own free-text difficulty notes in the KB notes.

Method (deliberately simple and auditable):
- Per note, score the difficulty text: superlative hard ("hardest",
  「最も難しい」etc.) = +2, hard words = +1, easy words = -1,
  superlative easy ("easiest", 「最も簡単」etc.) = -2, no signal = 0.
- Per matchup: no difficulty texts at all -> "N/A".
  Both positive and negative signals -> "Mid" (his opinion is split).
  Otherwise the average score decides: >=1.5 Very Hard, >=0.4 Hard,
  <=-1.5 Very Easy, <=-0.4 Easy, else Mid.

Usage: python3 tools/derive_rating.py /path/to/yi_kb/notes
Prints a JSON mapping "Champion|LANE" -> rating to stdout.
"""
import collections
import glob
import json
import sys

def score(text):
    d = str(text)
    low = d.lower()
    if "hardest" in low or "最も難し" in d or "一番難し" in d:
        return 2
    if "easiest" in low or "最も簡単" in d or "一番簡単" in d:
        return -2
    if any(w in low for w in ("hard", "difficult", "unplayable")) or "難し" in d:
        return 1
    if "easy" in low or "簡単" in d:
        return -1
    return 0

def main():
    groups = collections.defaultdict(list)
    for path in sorted(glob.glob(sys.argv[1] + "/*.json")):
        note = json.load(open(path, encoding="utf-8"))
        if note.get("matchup") in (None, "", "GENERAL"):
            continue
        groups[(note["matchup"], note.get("lane"))].append(note)
    out = {}
    for (champ, lane), notes in sorted(groups.items()):
        diffs = [n.get("difficulty") for n in notes if n.get("difficulty")]
        if not diffs:
            rating = "N/A"
        else:
            scores = [score(d) for d in diffs]
            if any(s > 0 for s in scores) and any(s < 0 for s in scores):
                rating = "Mid"
            else:
                avg = sum(scores) / len(scores)
                rating = ("Very Hard" if avg >= 1.5 else "Hard" if avg >= 0.4
                          else "Very Easy" if avg <= -1.5 else "Easy" if avg <= -0.4
                          else "Mid")
        out[f"{champ}|{lane}"] = rating
    print(json.dumps(out, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
