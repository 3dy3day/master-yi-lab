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
  descriptions, shown in full with a short looping preview clip for each
  skill (Riot's official ability previews, bundled locally at low
  resolution). The kit section is expanded by default and can be collapsed.
- **Trade examples** — up to three short looping clips (about 15 seconds,
  no audio) per matchup, cut from the creator's own source games and chosen
  for variety — different games and phases rather than the same trade three
  times. Each example links back to its source video. Matchups where no
  clear trade moment exists ship without one rather than with a wrong clip.
- **Yi Techniques** — a dedicated view of Master Yi mechanics from the same
  knowledge base: Alpha Strike aggro drops and repositioning, Meditate
  resets and damage reduction, Hydra reset combos, Double Strike trading,
  and more.
- **Bilingual** — an EN / 日本語 switch in the header localises the whole
  app: card text, bullet points, official ability names and descriptions,
  techniques and UI. The Japanese card text is the knowledge base's
  original wording, cleaned under the same editorial rules as the
  English edition.

Champion portraits and ability icons are shown in the pickers and cards.
Search and lane filters keep it to three interactions: type, tap a lane, tap a card.
Video counts are intentionally not displayed — they say nothing about how a
matchup plays.

A **Draft view** covers the whole enemy team: pick the five enemy champions
by lane (TOP / JG / MID / BOT / SUP) and get a one-screen summary — the
hardest matchup among your picks, how many of the five have data, and a
compact card per pick with the trade pattern and win condition. Picks with
no matchup data say so plainly instead of guessing.

## The format

This app is the reference viewer for an open **Matchup Card Format**
(`docs/matchup-format.md`): a fixed card shape — trading, danger, wave,
win condition, a five-step difficulty rating, sources attached — that any
one-trick player can use to publish their own champion's deck the same
way, and carry it as their own product. This repository ships the first
deck: Master Yi, by Monster SSS's knowledge.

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
  official Data Dragon static data, en_US locale, version recorded in the file.
  Champion portraits use Data Dragon's sprite sheets, bundled locally under
  `assets/sprites/` (6 files, ~830 KB total) so the app works offline and never
  fires off a burst of image requests; ability icons load from the Data Dragon
  CDN (only the five of the champion you are viewing). Ability preview clips
  are bundled locally under `assets/skill-clips/`.
- All matchup text is in English, translated from the KB with an editorial
  rule: card content must be about the matchup itself — advice tied to a
  specific teammate or a third champion who happened to be in the same game
  is removed, and genuinely general statements stay without the names.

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

- Fearless Draft support in the Draft view (series-wide champion pool tracking)
- A blank deck template + validator so other OTPs can publish their own decks
- Cards for the champions still missing, from the source channel's
  not-yet-transcribed videos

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
