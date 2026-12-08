# MTX (Muay Thai Xtreme)

## What it is
A Muay Thai fighting game for console and PC. This folder holds the controller-first UI prototype (HTML/CSS/JS, served on port 8765) that mirrors the Figma file and is the reference for the shipped game UI.

## Platform
- Console-first, 1920x1080 fixed canvas, scaled to fit. Gamepad (Xbox / PlayStation) is the primary input; keyboard and mouse must also work.
- Button glyphs follow the last input device (`body[data-device="xbox|ps|kb"]`).
- Every action on screen has a matching hint in the bottom-left hint bar.

## Players
Fighting-game players, from casual to ranked. They read the UI at TV distance from a couch, often mid-session, between fights. They want to get into a fight fast, see what they earned, and manage their fighter without reading paragraphs.

## Surfaces (mode: Operate)
All menu screens are task UI: scan, pick, confirm.
- **Main** - mode cards (Quick Fight, Ultimate Fight, Tournament, Create Lobby), player HUD, Shop and Event tiles, social bar.
- **Ultimate Fight / Career** - career calendar, Simulate Day, day results.
- **Management** - hired Manager and Sponsor cards (tier 1-5, flip for details), Collection.
- **Store** - packs and items, currency wallet.
- **Random Event and other choice pages** (Sponsor, Manager, Interview, Social) - pick one option, then the Simulate Day Result card counts up the rewards.
- Also: Character Select, Mastery, Tactical, Skill Tree, Quests, Rewards, Attributes, Leaderboard, Match History, Media, Tournament, Lobby.

## Brand voice
Hard, direct, athletic. Thai fight culture without tourist cliches. Short uppercase labels, numbers up front.

## Content rules
- No middle dot "·" anywhere in UI text or layer names. Use a plain space only, not " | " or " - ". A minus sign on a value ("-999") is fine.
- No brackets "( )" in labels. Join with a space.
- Progress is shown as clear numbers ("12 / 20", "80%"), never as a progress bar.

## Anti-references
- Graffiti decoration, brush strokes, paint splatter.
- Progress bars and meters as the main readout.
- Generic esports neon.

## Source of truth
- Figma file (TalkToFigma / Figma MCP). Prototype CSS tokens in `mtx/css/tokens.css` came from raw Figma layer values.
- Work log: `docs/handoff.md`. Hint labels: `mtx/js/data/hints.js`, table in `docs/HINTS.md`. Background rules: `docs/BACKGROUND-RULES.md`.
