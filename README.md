# Master Yi Matchup Lab

**Pick your opponent. Get the trade plan on one card — before the game starts.**

A pre-game matchup reference for Master Yi players, built from a knowledge base
distilled from 856 analysed videos of the Master Yi one-trick creator
Monster SSS — his main channel Monster SSS and his MonsterSSSLab channel.

## What it does

Choose a lane and an opponent champion, and the app shows one card with:

- **How to trade** — the trading pattern for this matchup
- **What to watch out for** — the one danger that kills you in this matchup
- **Wave plan** — push / pull / freeze, and why
- **How you win** — the win condition, in one line
- **Difficulty** — a 5-step rating (Very Easy / Easy / Mid / Hard / Very Hard,
  or N/A when he never rated it), derived from the creator's own difficulty
  comments across his videos (method: `tools/derive_rating.py`)
- **The opponent's kit** — passive and Q/W/E/R with icons, cooldowns and plain
  descriptions, plus a one-tap official ability clip for each skill, so you
  can see what each enemy ability actually does and how it moves
- **Trade-scene clips** — the detail view embeds a short looping clip (about 15 seconds, no audio) cut from the exact moment in the creator's own video where he plays the trading pattern the card describes, located via the caption timestamps. Full-length videos are deliberately not embedded: nobody can watch 30 minutes before a match.
  exact matchup (click-to-play embeds), because how a matchup is played is
  easier to picture from real play than from text

Champion portraits and ability icons are shown in the pickers and cards.
Search and lane filters keep it to three interactions: type, tap a lane, tap a card.
Video counts are intentionally not displayed — they say nothing about how a
matchup plays.

A **Draft view** (the 「ドラフト」 toggle at the top) covers the whole enemy
team: pick the five enemy champions by lane (TOP / JG / MID / BOT / SUP) and
get a one-screen summary — the hardest matchup among your picks, how many of
the five have data, and a compact card per pick with the trade pattern and
win condition in one line each. Picks with no matchup data say so plainly
(データなし) instead of guessing.

## Scope: pre-game only, by design

This is **not** an in-game overlay. It contains only static information that is
knowable before a match starts. It deliberately excludes:

- real-time assistance or decision prompts during a game
- enemy ability / ultimate cooldown timers
- any reading of game memory or the live game client

The shipped data file (`data/matchups.json`) is generated with those fields
removed at build time (see `tools/build_data.py`), so the boundary is enforced
in the data, not just in the UI.

## Run it

No build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Data

- Source: Master Yi KB v1.8 — 856 notes (800 used), 190 matchups across
  162 champion entries / 140 individual champions
  (TOP 90, BOT 33, JG 28, MID 20, SUP 19). BOT and SUP entries include
  duo matchups ("ADC + support") as the creator covers them.
- `tools/build_data.py` regenerates `data/matchups.json` from the overlay's
  bundled data, keeping only pre-game fields.
- `data/abilities.json` (opponent kits, portraits, icons) comes from Riot's
  official Data Dragon static data, ja_JP locale, version recorded in the file.
  Champion portraits use Data Dragon's sprite sheets, bundled locally under
  `assets/sprites/` (6 files, ~830 KB total) so the app works offline and never
  fires off a burst of image requests; ability icons load from the Data Dragon
  CDN (only the five of the champion you are viewing).
- Matchup text is currently in Japanese (the KB's working language);
  an English translation pass is on the roadmap.

## Tests

```sh
python3 -m unittest discover -s tests
```

The tests check the data contract: every matchup has the required pre-game
fields, and no timer / key-skill cooldown fields are present in shipped data.

## Hackathon context

Prepared for the Cloud9 × JetBrains "Sky's The Limit" hackathon,
LoL scouting / draft-support category: a coach- and player-facing pre-match
tool, not a live-game assistant. Development uses JetBrains tooling;
the repository is public under the MIT License as required by the hackathon.

## Roadmap

- English translation of matchup text
- Source-video links per matchup (IDs are already in the data)

## Acknowledgements

This project exists because of **Monster SSS**, the Master Yi one-trick
creator whose videos are its entire foundation. Every matchup card in this
app was distilled from his gameplay and commentary across 856 analysed
videos on his two channels (Monster SSS and MonsterSSSLab) — his trading
patterns, his warnings, and his own difficulty ratings.

The author of this project is a fan of Monster SSS. This tool was built out
of respect for how much there is to learn from his play, and in the hope that
organising that knowledge helps other Master Yi players learn it faster.

Thank you, Monster SSS.

This is an unofficial fan project. It is not affiliated with, endorsed by, or
sponsored by Monster SSS — all matchup knowledge remains his, and any errors
introduced while summarising it are ours.

## License

MIT — see `LICENSE`. Matchup knowledge was distilled from publicly available
videos; champion names and game terms belong to Riot Games. This is a fan-made
study tool and is not affiliated with Riot Games or Cloud9.
