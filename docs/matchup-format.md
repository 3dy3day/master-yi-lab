# The Matchup Card Format

An open format for one-trick knowledge: how a champion specialist plays
every matchup, written down in one fixed shape so it can be read in ten
seconds before a game — and so any OTP can publish their own deck the
same way.

This repository is the reference implementation and the first deck:
Master Yi, 190 matchups, built from Monster SSS's gameplay.

## The card

One JSON object per matchup, keyed `"<Champion>|<LANE>"`:

| Field | Meaning |
|---|---|
| `champion`, `lane` | The opponent and where you face them |
| `rating` | Difficulty on a fixed five-step scale: `Very Easy / Easy / Mid / Hard / Very Hard`, or `N/A` when the author has no verdict |
| `trading` | How to trade in this matchup — the core of the card |
| `danger` | What kills you: the spells, timings and traps to respect |
| `wave_policy` | `Push`, `Pull / freeze`, `Proxy`, … — what to do with the wave |
| `wave_policy_text` | The wave plan in the author's words |
| `win_condition` | How this matchup is won, early and late |
| `trade_clips` | Up to three short examples of the trade, cut from source games, each with its source video id |
| `source_video_ids` | The source games the card was distilled from |

Rules the format enforces:

- **Pre-game information only.** A card may only contain what a player
  can know before the game starts. No timers, no live tracking, no
  in-game assistance.
- **Matchup-specific or it doesn't ship.** Content about other champions
  who happened to be in the same game is removed; genuinely general
  statements stay, without the names.
- **Empty is honest.** A field the author has no knowledge for stays
  empty and renders as "not in the deck", never as invented filler.
- **Sources attached.** Every card names the games it came from, so a
  reader can audit any claim.

## The deck

A deck is one `matchups.json` (cards), one `abilities.json` (opponent
kits, from Riot's Data Dragon), and one `techniques.json` (the
champion's own mechanics — the OTP layer that applies to every
matchup). The viewer in this repository renders any deck in that shape.

## Why a format

Every OTP community rediscovers the same knowledge in scattered
videos, docs and Discord messages. A shared card format means the
knowledge becomes comparable, searchable and cumulative — and a
specialist can carry their deck as their own product: publish it,
update it, sell access to it. The format is the standard; each deck
is its author's work.
