# MTX prototype: full review report, 2026-12-22

One report that collects everything asked for on 2026-12-22. Nothing is shortened: parts 1 to 5 are the full reports as written.

- **Prototype:** the local Nattaset prototype `mtx-controller-flow`, running on http://localhost:8765. The mtxworkingstation copy was not tested.
- **Gameplay:** not simulated. Only the end of a match was used, as win or loss; draw does not exist yet.
- **Reviewers:** five subagents and the coordinator. Code reviews, a full play-through in the browser, and a data inventory.
- **Product code:** the reviews changed none. The one product change is a new Dev "Player data" editor, described in part 5.

## Contents

0. Overview: this page, with the top issues, a categorised task plan and the recommended rules
1. After-match flow review: Match Result, Fighter Progression, Sponsor card, Quests, Style Level Unlocked. Data, UX and edge cases
2. Work log 2026-12-14 to 2026-12-22, grouped by area, with commit status
3. Input consistency audit: hold vs tap, duplicate hints, keyboard vs pad, mouse
4. Scenario run: play-through from first run to every menu, with coverage and 36 issues
5. Player data inventory and the new Dev "Player data" editor

## Numbers at a glance

| Part | High | Medium | Low | Notes |
|---|---:|---:|---:|---|
| 1 After-match review | 4 | 12 | 20 | code plus node logic runs |
| 3 Input audit | 8 | 8 | 1 | in its fix list, plus many table rows |
| 4 Scenario run | 6 | 17 | 13 | 36 screens visited, 3 not reached |
| 2 Work log | | | | 118 changes: 44 committed, 68 not committed, 6 Figma only |

The parts overlap. For example, "the fight result is not connected" is found in both parts 1 and 4. The task plan below lists each problem once.

## Top problems, merged

1. **The fight result is not connected.**
   - Quick Fight always shows a win and records nothing.
   - Rank Fight rolls win or loss at random (70% win) after the Match Result has already shown a win and paid the XP, so a "Loss" toast can follow a win screen.
   - Draw does not exist. The W/L/D record never changes. (Part 1 D2, part 4 G-01 / G-04)
2. **The progression screen does not use the player's data.**
   - The Manager and Sponsor buff rows (Master Fon, Vogue & Victory) are written into the code, and give XP even with no manager or sponsor.
   - The screen can show E levelling up while the save levels up R.
   - The "Normal" scenario levels up even though the handoff says it should not, and ends below its own new bar. (Part 1 D1, D3 to D5)
3. **The same action uses different inputs.** (Part 3 section 1, part 4 H-01)
   - Ready: a hold in Standby, a tap in the Lobby, X in another place.
   - Start: hold Y, hold A or hold Menu.
   - Spending: Store buys with two taps, while Skill and Attribute points need a hold of 900 ms or 1750 ms.
   - Save: on five different keys.
   - Holds: four different lengths, and most holds show no "Hold" label.
4. **Hint bar.** (Part 3 section 2, part 4 F-07 / F-11 / H-02 to H-04)
   - About 15 keys are shown twice: in the hint bar and as a glyph on the page, e.g. Q / E tab arrows.
   - Some hints are for keys that do nothing; some working keys have no hint.
   - The base bar shows under modals.
5. **Destructive actions with no confirm.** (Part 3 fix list 3 to 6)
   - B in Attributes drops unconfirmed points.
   - B on Tournament Finish wipes the run.
   - Delete character is a tap confirm. Remove friend and Block fire on one tap.
   - A cancels the match search.
6. **The same data differs between screens:** wallet, W/L/D record, AKA, quest progress, E level, opponent tag. (Part 4 D-01 / D-02)
7. **Wrong-object bugs.** (Part 4 T-01 / T-02)
   - Every Tournament card opens "MTX Bangkok Open".
   - A ticket can be bought without enough credit.
8. **Missing files (404).**
   - `mtx/assets/video/match-found.webm`, so the Match Found video never plays.
   - `mtx/img/bg-gym.webp` and `mtx/img/tex-scratch.webp` have a wrong path; they should be under `mtx/assets/img/`.
9. **Custom Lobby, from the work done on 2026-12-21.** (Part 3 K1 to K4, M1)
   - On keyboard, Start works only with Enter, as the user asked. But a toast still says "Hold Space".
   - A mouse click on a hold action (Kick, Make host) may finish the hold without holding. Check this in the browser.
10. **Data defaults.** (Part 5 findings)
    - A value of 0 for Fans or Store R points falls back to the default, so a new player shows 125,420 fans.
    - Several values live in memory only and reset on reload: tournament ticket and round, leaderboard stats.
11. **Design hook note (not reviewed in depth).** `mtx/css/match-result.css` lines 197, 212 and 288 use gradient text. It is not known who added it; it is left for the designer to decide.

## Task plan by category

Each task names the parts and item ids that explain it. Severity: H = High, M = Medium, L = Low.

### A. Match flow and data (do first)
- **A1 H:** Add one fight-result value (win, loss or draw, plus stats). Choose it in Dev. Decide it before Statistics and drive every post-fight screen and the save from it. (1-D2, 4-G-01)
- **A2 H:** Build the progression rows from the player's state:
  - XP and need from `MTX_PLAYER`
  - buffs from the equipped Manager and Sponsor cards and from events
  - row XP = Aftermatch x %
  - no buff row when there is no card (1-D3 to D5, D9, D10)
- **A3 H:** Level-up logic: decide it on the net total, allow several level-ups in one match, stop at max level, and make the Normal scenario stay without a level-up. (1-D1, E1, E3)
- **A4 M:** Sponsor card:
  - guard Y and A before the sequence (Y in the first 0.45 s stops it)
  - show the after values when the card is reopened
  - hide "Y Flip" during the sequence
  - don't count Inactive sponsor buffs (1-U1, U2, D6, U5)
- **A5 M:** One Skip rule on every result page; lock input after a page finishes; consider a hold for the final Continue. (1-U3, U4)
- **A6 M:** Guard NaN and negative values before they reach the save. (1, section 4)
- **A7 M:** W/L/D record and KO rate update after each match. (4-G-04)

### B. Input rules (one rule set; see part 3 section 5)
- **B1 H:** Spending is the same everywhere: Store, Skill unlock and Attributes use one confirm pattern. (3-1.2)
- **B2 H:** Save on one key (Menu) everywhere; fix Loadout View, Profile Menu and the R mix. (3-1.4, K6, K7)
- **B3 M:** Ready is a tap-A toggle everywhere; B never unreadies. Start is one hold on one key per device. (3-1.6, 4-H-01)
- **B4 M:** Only two hold lengths (short and heavy); every hold shows the same "Hold" label. (3-1.1)
- **B5 M:** Flip is Y everywhere. (3-1.10)
- **B6 M:** Stop remapping LB / RB to the triggers in Loadout. (3-K8)
- **B7 M:** One hold registry in `app.js` for keyboard, pad and mouse; a click on a hold action must not finish the hold. (3-M1, M9)

### C. Safety: confirm before loss
- **C1 H:** Attributes: ask before dropping unconfirmed points on B. (3-1.7)
- **C2 H:** Tournament Finish: confirm before B ends the run. (3-1.7)
- **C3 H:** Delete character, Remove friend, Block: a dialog with a heavy hold. Focus Cancel by default. (3-1.8, 4-F)
- **C4 H:** Match search: A must not cancel; B is "Cancel search". (3-1.11)

### D. Hint bar
- **D1 M:** Each key in one place only: hint bar or page glyph, never both. (3-2.1)
- **D2 M:** Remove dead hints; add hints for working keys; fix wrong labels (Skill tree "Level" should be "Gate"; Tournament owner A; Finish X / Y). (3-2.2)
- **D3 M:** Hide the base bar under modals. (4-F-07)
- **D4 L:** Update `HINTS.md` and `HINT-BAR-ORDER.md` to the new rules.

### E. Data consistency between screens
- **E1 M:** One wallet component and one player-profile component used by every screen. (4-D-01, D-02)
- **E2 M:** One source for the AKA, the record and quest progress. (4-D-02)
- **E3 L:** 0 must stay 0: Fans and Store R points must not fall back to defaults. (5, Findings)

### F. Screens and content bugs
- **F1 H:** The Tournament overview opens the right tournament; buying needs enough credit. (4-T-01, T-02)
- **F2 M:** The opponent tag is right on Match Result. (4-G-02)
- **F3 M:** First run:
  - save country and gender per slot
  - a new fighter starts with a fresh record
  - add a Thai-capable name rule, and handle empty, very long and emoji names (4-F-08 to F-14)
- **F4 L:** Fix the asset paths and add `match-found.webm`.
- **F5 L:** Small text fixes: rename the style in one place, remove brackets from labels, update stale comments. (1-U7 to U11, D13, T1)

### G. Custom Lobby follow-ups
- **G1 M:** Change the "Hold Space" toast to the device's real Start key. (3-K2)
- **G2 M:** Check a mouse click on Kick / Make host; make it a real hold or a dialog. (3-M1)
- **G3 L:** The Figma Custom Lobby frames don't show the 2026-12-21 prototype changes yet.

### H. Tools
- **H1 done:** Dev "Player data" editor, with presets New player, Mid game, End game all unlocked, Broken numbers test and Reset. (Part 5)
- **H2 M:** Extend it with a "Match Result data" panel: stat level, XP and need, manager, sponsor, challenge progress, quest progress, Style Level, the fight result, and an "apply to save" toggle. (1, recommendation 6)
- **H3 L:** Save the tournament ticket and round, and fix the leaderboard seed, so tests repeat.

## Recommended rules (short form; the full rule set is part 3 section 5)

- **Tap:** move, select, open, flip, ready toggle, buy confirm inside a dialog.
- **Short hold (about 600 ms):** start match, create, confirm a spend.
- **Heavy hold (about 1500 ms) in a dialog:** delete, remove, block, kick, leave a run.
- **Every hold:** the same "Hold" label and fill; the mouse needs press-and-hold too.
- **One key per action across screens:** Save = Menu, Flip = Y, Back = B (never destructive without a confirm).
- **Hint bar:** each key appears once, only keys that work, and the base bar is hidden under a modal.

## Status of this work

- Reports: `docs/review-2026-12-22/01` to `05` plus this overview, joined in `docs/REPORT-2026-12-22-full-review.md`.
- Product change: `mtx/js/dev-player-data.js` (new) and `index.html` (tab and script). Not committed; logged in `docs/handoff.md`.
- Only the full report file is pushed to Nattaset, as the user asked.
