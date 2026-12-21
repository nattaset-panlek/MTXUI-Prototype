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


---

# Part 1. After-match flow review

## After-match flow review (Match Result, Fighter Progression, Sponsor card, Quests, Style Level Unlocked)

Date: 2026-12-22. Read-only review of the code; no product file was changed. The browser was not used, because another agent owns it. The logic was checked by reading the code and by running small node scripts on the data files (`mgmt-cards.js`, `random-events.js`, `player-data.js`, `quests-phranakorn.js`).

Paths are relative to `mtx-controller-flow/`. "MR" means `mtx/js/components/match-result.js`.

### 0. Flow map, as the code runs it

1. Career > Ultimate Fight > Match Find > lobby fight > Statistics (`screen-lobby.js` view `result`).
2. A on Statistics calls `MTX_MATCH_RESULT.play({ onDone: load })`, but only when `S.room.quick && S.room.uf` (`screen-lobby.js:651`). Main Quick Fight skips the Match Result.
3. Match Result pages. Each one is switched on or off in Dev > Match Result (`index.html:1365-1380`, MR:36):
   - Rank (off by default) shows RP count up.
   - Fighter Progression shows E, S and R. The Sponsor card overlay opens by itself first when this match moves a challenge (MR:486). Y opens it by hand.
   - Quests.
   - Style Level Unlocked, only in the "allclear" scenario. It opens by itself 1.4 s after Quests ends (MR:393).
4. A on the last page calls `finish()` (MR:106), then the load screen, then `exitMatch()` (`screen-lobby.js:537`), then the career callback `resolveFight()` (`screen-career.js:110`).
5. `resolveFight` decides win or loss at random **after** the Match Result has played. It then writes the sponsor progress (`screen-manager.js:259`) and Match History.

Input: `app.js:394` sends every key to `MTX_MATCH_RESULT.input` while it is open. The keys are A (Skip, then Next or Continue), B / Esc (Back, from Quests onwards), Y (Sponsor card, Flip), and Up / Down (scroll).

---

### 1. Summary table

| # | Severity | Area | Issue |
|---|---|---|---|
| D1 | High | Data | The Normal scenario levels E up halfway through, then ends below the new range (5,039 on a 5,200 to 8,400 bar) |
| D2 | High | Data / flow | Win or loss is decided after the Match Result. The Match Result always shows a win, and a 30 % Loss toast can follow it |
| D3 | High | Data | The XP shown is not the XP given. The bars use fixed sample ranges, `addXp` uses the real curve, so level ups on screen and in the save differ |
| D4 | High | Data | Manager and Sponsor rows are hard-coded (Master Fon, Vogue & Victory). The sponsor card can show a different sponsor, or the player may have none |
| D5 | Medium | Data | Sponsor benefits count in the XP while the contract is still Inactive |
| D6 | Medium | Data | Reopening the card with Y after the sequence shows the before-fight progress and the Inactive state |
| D7 | Medium | Data | Sponsor gain from the Match Result (Fanbase +140 and others) differs from what `recordFight` writes later (+250 to 600 at random) |
| D8 | Medium | Data | The Quests panel uses the player's Style Level (01), but the list and Style Level Unlocked use tier 3 (02 to 03) |
| D9 | Medium | Data | "Coaching License Lapsed" event is not in `random-events.js` |
| D10 | Medium | Data | Row XP is typed in by hand and not computed from Aftermatch x %, so any change to Aftermatch makes it wrong |
| D11 | Low | Data | Total vs Aftermatch x (1 + Bonus %) is off by up to 2 because each row is rounded |
| D12 | Low | Data | The Bonus % box and the Total box are clamped at 0, so a net debuff shows as +0 % |
| D13 | Low | Data | Style name spelled 3 ways: "Phra nakorn", "Phranakhon", `phranakorn` |
| D14 | Low | Data | The Rank page uses a fixed RANK.from (640). The player's RP (612) is not used, and RP is added on any result |
| D15 | Low | Data | Quest completions and Style Level up are not saved. `addQuestDone` and `setStyle` are never called |
| U1 | High | UX | Y in the first 0.45 s of Fighter Progression stops the auto play. The sponsor sequence never plays |
| U2 | Medium | UX | A in the first 0.45 s skips the sponsor sequence without showing it, so the information is lost |
| U3 | Medium | UX | Mashing A skips every page and exits. Continue has no lock and no hold |
| U4 | Medium | UX | Skip works differently per page: one stat per press on Progression, the whole page on Quests. The header comment says something else |
| U5 | Medium | UX | The hint bar shows "Y Flip" during the auto sequence, but Y does nothing there |
| U6 | Low | UX | On the static sponsor card, A closes it but A is hidden in the hints |
| U7 | Low | UX | On the Rank page, the drawn CTA "A Skip" repeats the hint bar's "A Skip" |
| U8 | Low | UX | Up / Down scroll is never hinted. Auto scroll and the phase reset fight the player's scroll |
| U9 | Low | UX | The first row's numbers jump with no count-up (`tween` with `_v` unset) |
| U10 | Low | UX | B on Fighter Progression does nothing and gives no feedback |
| U11 | Low | UX | Stale comments: "LB / RB move between pages" (MR:12), "A / LT / RT" (app.js:394) |
| E1 | Medium | Edge | A huge XP gain gives only one level up, and the tag runs past the bar's range |
| E2 | Medium | Edge | NaN or undefined XP goes into `addXp` and the save. Its XP inside the level is reset to 0 on reload |
| E3 | Low | Edge | At max level, the display still shows +1 level |
| E4 | Low | Edge | Re-entering within 420 ms: the old `finish` timeout closes the new Match Result |
| E5 | Low | Edge | Every `play()` gives the XP and RP again |
| E6 | Low | Edge | With Fighter Progression off, Back is never possible (Quests to Rank, or Style Level Unlocked to Quests) |
| T1 | Low | Text rules | Brackets in shown labels: sponsor challenges "Win (Match)" and others, and the quest objectives |

---

### 2. Data errors

### D1. The Normal scenario levels E up halfway through, then ends below the new range. High
- Code: MR:33 puts the gains first and the debuffs after. MR:205 calls `prLevelUp` the first time the running value is at or above `hi` (5,200). MR:206 keeps the bar at the new `lo` ("no level down").
- Values (node simulation of MR:204, Normal, E from 3,200, MR:38):
  `4370, 4780, 5073, 5249 (level up), 5343, 5437, 5332, 5238, 5133, 5039`.
- Result: E shows Level +1, the up arrows and the 5,200 to 8,400 range. The value tag ends at **5,039**, which is below the bar's start. The bar sits empty.
- The docs say this should not happen. `docs/handoff.md:401` says "Normal: starts at E 3,200, S 3,000, R 3,100; no level up". The Aftermatch row (+1,170) was added later (handoff:344). The Level up values were lowered then (handoff:349), but Normal was not checked again.
- The same thing happens in any scenario where the gains pass 5,200 and the net total does not.
- Repro: Dev > Match Result > Progression scenario "Normal", play an Ultimate Fight match, and watch E.
- Recommendation:
  - Decide the level up on the **net** total (from + sum of all rows), not on the running value.
  - Or play the debuffs before the cap check.
  - Also lower Normal E, for example to 3,000 (ends at 4,839). The level up check must match `player.js gainXp`, which uses the net XP.

#### D2. Win or loss is decided after the Match Result. High
- Code: `screen-lobby.js:651` calls `play({ onDone: load })` with no result. MR has no win, lose or draw input. All its samples are "win by KO, R2 1:45" (MR:15, 30).
- Then `screen-career.js:118` rolls `win = Math.random() < .7`, shows a toast "Rank fight Loss ...", and writes the sponsor progress with that result.
- Effect:
  - The player sees a win: Win +1 and Win Streak +1 on the sponsor card (MR:407), the Aftermatch XP and +17 RP. Then about 30 % of the time a "Loss" toast follows.
  - A loss and a draw have no screen at all.
- Repro: career Rank mode, play several Ultimate Fight matches, and watch the toast after the load screen.
- Recommendation:
  - Decide the fight result before Statistics, and pass it to `MTX_MATCH_RESULT.play({ result })`.
  - Drive the Aftermatch XP, the sponsor gains (no Win +1 on a loss, Streak reset) and RP (plus or minus) from that result.
  - Add a dev scenario for Win, Loss and Draw.

#### D3. The XP shown is not the XP given, so level ups on screen and in the save differ. High
- Code: MR:94 reads the real level (`P.get()[t].level`) and calls `addXp(t, net)` at once. The bars (MR:97) use the fixed `lo 2000`, `hi 5200` and `from` from SCEN (MR:38). The next range is always `STEP = 3200` (MR:39).
- The real curve (`player-data.js`), with the player defaults (`player.js:42`):

| Stat | Level, XP / need | Net gain | Level up in the save | Level up on screen (Normal) |
|---|---|---|---|---|
| E | L25, 2,512 / 19,500 | +1,839 | **no** | **yes** (D1) |
| S | L12, 1,800 / 4,400 | +878 | no | no |
| R | L12, 2,512 / 2,728 | +852 | **yes** (3,364) | **no** |

- Effect: the screen says E levelled up and R did not. The save says the opposite. The level number on screen is the real one, for example "Level 25", but the bar numbers (2,000 / 5,200) belong to no real level.
- Repro: Reset player, play one Ultimate Fight with Normal, then compare the HUD or the Profile R level with the Match Result.
- Recommendation:
  - Take `lo`, `hi` and `from` from `MTX_PLAYER` before `addXp`: from = xp, hi = need(level), and the next range from the XP table.
  - Or keep the dev scenarios and set the player state to match: a "Sync player to scenario" dev button. This is the "edit data to reach a goal" tool the user asked for.

#### D4. Manager and Sponsor rows are hard-coded. High
- Code: MR:18-27 always lists Manager "Nichaphat "Master Fon" Wonganan" (MGR_16) and Sponsor "Vogue & Victory" (SPN_9, Tier 5 values). The sponsor card (MR:413-417) uses the player's sponsor (`mtx.mtx_sponsor`) or sample **SPN_1 "Shark Spark" Tier 1**.
- Effect:
  - The table says Vogue & Victory +25 % while the card that opens over it is Shark Spark.
  - With no manager or no sponsor (Dev player data "None"), the table still shows both rows, and their XP is still given (MR:94).
- Values checked against the data, all correct for those two cards:
  - Master Fon: EXP +35 %, drawback SXP -10 %.
  - Vogue & Victory Tier 5: RXP +28 %, EXP +25 %, SXP +25 %.
  - Stacking holds: at most one Manager row and one Sponsor row per stat.
- Recommendation:
  - Build the Manager and Sponsor rows from `MTX_MGMT.resolve(mtx_personal_manager)` and `resolve(mtx_sponsor)`, using their buffs that match "EXP Gain", "SXP Gain" or "RXP Gain".
  - Leave a row out when its slot is empty.
  - Keep the events from the active `random-events` buffs.

#### D5. Sponsor benefits count in the XP while the contract is Inactive. Medium
- Code: the Sponsor row is always in PROG (MR:20, 24, 26). The overlay shows the card as `inactive` when `pending` (MR:431). When it is not all complete (Sample progress), the card stays Inactive, yet "Vogue & Victory +25 %" is still added.
- The comment at MR:403 says "its benefits count in that XP". That is true only when the challenges are done.
- Recommendation: add the Sponsor row only when the contract is active, or when `S.sp.all` became true in this match. Otherwise show it as "Inactive, 0 XP".

#### D6. Reopening the card with Y after the sequence shows old data. Medium
- Code: `spoOpen(false)` (MR:431-434) draws `progress: d.from` and `state: inactive` when pending. The rows use `r.from`. Nothing stores the values after the sequence.
- Repro: Dev > Sponsor card "Sample, all complete". Let the auto sequence finish (the card turns Active). Press Y.
- Result: the card is Inactive again, with the before-fight counts, for example Win 1/2.
- Recommendation: after the sequence, open the static card with `to` values, and with `state: "active"` when `S.sp.all`.

#### D7. Sponsor gains on screen differ from what is saved. Medium
- Code: MR:407 uses fixed gains (Fanbase +140, Damage +96, Any Part Strike +24, Knockdown +1). The comment at MR:406 says "The store is not written".
- What is saved: `screen-manager.js:262-272` writes later with random values (fans 250 to 600, strikes 10 to 24, other types 25 to 60 % of the target). This happens only in career Rank mode.
- More problems:
  - `/Knockdown/i` (MR:408) also matches "Win the match with no more than (Times) knockdowns". That is a limit, not a counter, so it gets +1.
  - Win Streak is +1 even when the save resets the streak.
- Recommendation:
  - Use one function, for example `MTX_MGMT.applyFight(result)`, that returns `{from, to}` per challenge.
  - Show those values in MR, then write the same values.

#### D8. Quests panel and list use different Style Levels. Medium
- Code:
  - MR:285 takes the level from `MTX_PLAYER.styleOf(...)`. The default is 1 (`player.js:46`), so the panel shows "01" and "Rank up to Style Level 02".
  - The list is always tier 3 (`QTIER = 3`, MR:51), the quests that lead to Level 03.
  - Style Level Unlocked shows 02 to 03 (MR:502).
- Also, the panel needs 15 quests (the length of tier 3), but `player.js CONFIG.styleTargets` is 6 per level.
- Recommendation: use the player's style level as the tier (`QTIER = lv + 1`, or the Quests screen's own rule), or set the player to that level in the scenario. Use one source for the target count.

#### D9. Event "Coaching License Lapsed" is missing from the data. Medium
- Code: MR:23 shows E -8 %, 1 day. It is not in `mtx/js/data/random-events.js`. The node check found every other event row with the right % for its stat. Isolation Retreat, Court the Press, Overhaul the Coaching Staff, Returning Member, Olympic Federation Partnership, Head Trainer Poached and Social Media Feud are all correct.
- Recommendation: replace it with a real event that has an EXP debuff, or add it to the data.

#### D10. Row XP is typed in by hand. Medium
- Code: MR:20-27 types the XP per row. The node check shows `round(Aftermatch x %)` matches every row today. But AFTER (MR:31) is a separate constant: change it, and every row is wrong, while the "Bonus %" box still shows the same %.
- Recommendation: compute `xp = Math.round(AFTER[t] * p / 100)` when the rows are built.

#### D11. Total is off by rounding. Low
- E: Total 1,839 vs 1,170 x 1.57 = 1,836.9.
- S: 878 vs 877.5.
- R: 852 vs 852.
- Fine for a prototype. Write down the rule (round per row, or round the total) for the backend.

#### D12. Bonus and Total clamp at 0. Low
- Code: MR:212 `Math.max(0, sum %)`, MR:213 `Math.max(0, sum XP)`, MR:94 `Math.max(0, ...)`.
- A net debuff stat shows "+0 %" while the rows show negatives. The XP lost inside the level is never applied, but `player.js:160` would allow it.
- Recommendation: show a signed value (for example -12 %), and decide whether a net loss is allowed.

#### D13. Style name spelled three ways. Low
- "Phra nakorn" (MR:508, "as in Figma", handoff:158).
- "Phranakhon" (MR:295 fallback, `player.js:46` id `phranakhon`).
- `quests-phranakorn.js` / `MTX_QUEST_DATA.phranakorn`.
- Recommendation: pick one display name and read it from the Tactical style data in both places.

#### D14. Rank page values are fixed. Low
- Code: MR:14 uses RANK.from 640 and +17. The player's RP is 612 (`player.js:49`), and MR:95 adds 17 to it. So the page shows 640 to 657 while the save goes 612 to 629. RP is added on any result (see D2).

#### D15. Quest completions and Style Level up are not saved. Low (prototype)
- MR never calls `MTX_PLAYER.addQuestDone` or `setStyle`. After "Style Level Unlocked", Tactical and Quests still show the old level.
- This is part of the "systems are not connected yet" gap. A dev toggle "apply to save" would let the testers reach unlocks.

---

### 3. UX problems

#### U1. Y in the first 0.45 s of Fighter Progression stops the auto play. High
- Code:
  - `prStart` (MR:486) waits `later(450, () => spoOpen(true))`.
  - A Y press in that time runs `spoOpen(false)` (MR:549). Then the timed `spoOpen(true)` returns, because `S.spo` is already set (MR:429).
  - On close, `spoClose` starts the bars only when `o.seq` (MR:482). For the static card it does not.
- Result:
  - The E / S / R bars never start, and the page just waits.
  - The sponsor sequence never plays (`S.sp.done` stays false).
  - The player has to press A three times to step through the stats.
- Repro: Dev > Sponsor card "Sample, progress". Enter Fighter Progression and press Y at once.
- Recommendation:
  - Ignore Y until the sequence has played.
  - Or let `spoClose` always call `prPhase(0)` when `!S.prStarted`.

#### U2. A in the first 0.45 s skips the sponsor sequence without showing it. Medium
- Code: `skip()` calls `prSkip()` (MR:247). `clearTimers()` clears the pending `spoOpen(true)`, and E finishes at once.
- The challenge progress of this match is never shown. Back to this page later replays it instantly, without the card.
- Recommendation: when skipping before the sequence, open the card in its end state (`spoSkip`) first, or keep the sequence out of `timers`.

#### U3. Mashing A skips every page and exits. Continue has no lock. Medium
- Code:
  - `qSkip` (MR:382) and `rpStep(3)` call `pageDone` at once.
  - The next A goes to the next page (MR:554). On the last page it calls `finish()`, which cannot be undone. The comment at MR:66 says "after Continue ... nothing comes back".
  - Only the page swap (320 ms) blocks input.
- Hold vs tap in the game:
  - Final or irreversible actions use a **hold**: Lobby Start (`screen-lobby.js:657`), Create lobby and Save (`:621-622`), and Tactical / Attributes A (`app.js:387`).
  - Simulate Day Result uses tap Skip, then Continue (`hints.js:60-61`), the same as here.
- Recommendation:
  - Lock A for about 400 to 600 ms after `pageDone`, so the same burst of presses cannot skip and confirm.
  - Optionally make Continue on the last page a short hold, so it matches the other final actions.

#### U4. Skip works differently per page. Medium
- Code:
  - Fighter Progression: one A finishes **one stat** (MR:247-249), so 3 presses.
  - Quests: one A finishes **all** quests (MR:384).
  - Rank: one press finishes the page.
  - The header comment (MR:12) says "Quests = one quest".
- Recommendation: one rule for every page. Skip should finish the page, as on Simulate Day Result. Then fix the comment.

#### U5. "Y Flip" is shown during the auto sequence, but Y does nothing there. Medium
- Code: the hints patch (MR:65) sets `y: "Flip"` whenever `S.spo`. `spoInput` returns on Y while `o.seq` (MR:472).
- Recommendation: `y: S.spo.seq ? null : "Flip"`.

#### U6. On the static card, A closes it but is not shown. Low
- Code: MR:65 sets `a: null` when not seq, and MR:474 closes on A. Both A and B close it, and only B is shown. This is fine, but say it in `hints.js` note, or show "A Close" and leave B as the only Close.

#### U7. Hint bar repeats the key drawn on the page (Rank page). Low
- Code: the drawn CTA `cta("Skip")` (MR:117) has the A glyph and "Skip" (later "Next" or "Continue"). The hint bar shows "A Skip" too (MR:65, `hints.js:73`). The CSS hides the CTA on Progression, Quests and Style Level Unlocked (`match-result.css:77, 234, 328`), so only the **Rank** page shows both.
- This is the same kind of repeat as Q / E on a tab bar plus Q / E in the hint bar.
- Recommendation: on Rank, drop A from the hint bar (`patch: { a: null }`), or hide the CTA as on the other pages.

#### U8. Scrolling is not hinted, and the list fights the player's scroll. Low
- Up / Down scroll the buff table and the quest list (MR:550-551), but the hint bar never shows it.
- While rows come in, `prReveal` (MR:259) and `prLayout` (`scrollTop = 0` at each phase, MR:200) move the list. A manual scroll during the animation is undone.
- Recommendation: show "Up/Down Scroll" when the scrollbar is visible. Pause auto scroll for a few seconds after a manual scroll.

#### U9. The first row's numbers jump with no count-up. Low
- Code: `tween` (MR:74) uses `from = el._v ?? to`. `prSet` never seeds `_v` on the tag or the Total cells, so the first row (Aftermatch +1,170, the biggest one) jumps, and only the later rows count.
- Recommendation: in `prPhase`, seed `_v` with `B.from` on the tag and with 0 on the Total cells, as `startRp` does (MR:137).

#### U10. B on Fighter Progression does nothing and gives no feedback. Low
- `canBack` is false (MR:67) and the hint is hidden, so this is correct. A press still gives no feedback. Optional: a small rumble or nothing. It is fine as is.

#### U11. Stale comments. Low
- MR:12 says "LB / RB move between pages". There is no LB / RB code.
- `app.js:394` says "A / LT / RT".
- Fix them so the other team is not misled.

---

### 4. Edge cases

| Case | What the code does | Breaks? |
|---|---|---|
| XP 0 (AFTER 0) | The row XP is typed in by hand (D10), so the buff rows still give XP on 0 base. `tween` with from === to sets the text at once (MR:75) | Data wrong, UI fine |
| Negative net | Clamped to 0 in the display and in `addXp` (MR:94, 204, 212, 213) | No, but it hides information (D12) |
| NaN / undefined row XP | `sum` becomes NaN. `fmt(NaN)` shows "NaN". `k01` gives NaN, so `--g` is not valid CSS. `Math.max(0, NaN)` is NaN, and it goes into `addXp`. `gainXp` then sets `xp = NaN` (`player.js:160`), saved as null, and set to 0 on reload by `clampAll` | **Yes (E2, Medium).** Guard with `Number.isFinite` before `addXp` and in `prSet` |
| Huge XP (for example +20,000) | `prLevelUp` runs only once (`!el._r`, MR:205). `k01` clamps the bar to full, and the tag shows 23,200 on a 5,200 to 8,400 bar. `player.js` would give many levels | **Yes (E1, Medium).** Loop the level ups, show "+N levels" |
| Several level ups | Same as above: only one is shown | Yes (E1) |
| Max level | `prLevelUp` always adds 1 (MR:220). `player.js` stops at `XP[t].length` (350 / 350 / 351) | Display only (E3, Low) |
| Gains pass the cap, debuffs fall below it | Shows Level +1 with a value below the new `lo` | **Yes (D1, High)** |
| No sponsor | `spData` returns null (MR:416). Y does nothing, the "Sponsor" hint is hidden, and there is no auto card. The table still shows the Sponsor row (D4) | Data wrong |
| No manager | The Manager row is still shown and its XP is still given (D4) | Data wrong |
| Sponsor active (not pending) | `from = to = target`, `moved` false, no auto sequence. Y shows the Active card | OK |
| All challenges done | Flip back, then Active after 750 ms, then auto close (MR:444, 455). Reopening with Y shows old data (D6) | Partly |
| `sponsorDeadlineLeft` or `sponsorDaysLeft` not a number (Dev "edge values") | `+("abc")` is NaN, shown in the days row | Low |
| All quests complete (allclear) | Every quest ends full (MR:55). Quests auto-goes to Style Level Unlocked after 1.4 s (MR:393). An A press in that time does the same `go`, and `clearTimers` stops a double. Back from Style Level Unlocked does not auto-forward again | OK |
| Every quest already done before | All grp 3, nothing plays, `qEnd` straight away | OK |
| Win vs lose vs draw | There is no input. It always plays the win sample (D2) | **Yes (High)** |
| Fast keys during a page swap | `S.page` "swap" or "out" blocks input (MR:546) | OK |
| A during the sponsor rise or flip | `spoSkip` ends the sequence, closes after 600 ms, and the bars start | OK |
| Y or A before the sponsor sequence starts | U1 and U2 | **Yes** |
| Back during a Quests count-up | `go(prog)`. Quests is not in `played`, so going forward replays it from the start. Panel and rows are rebuilt | OK |
| Back to Fighter Progression | Instant final state (MR:119). The sponsor card does not open by itself again | OK |
| Re-entry (`play()` again) | `close()` clears the timers, but the `finish()` 420 ms `setTimeout` (MR:106) is not tracked. A new `play()` within 420 ms is closed by the old timeout, which also calls the old `onDone` | Low (E4) |
| Re-entry, data | Each `play()` adds the XP and the RP to the save again. The display always starts from the SCEN values | Low (E5) |
| Fighter Progression off | `canBack` needs the "prog" page (MR:67), so with it off, Back never works | Low (E6) |
| All pages off | `onDone` at once (MR:91) | OK |

---

### 5. UI text rules

- No "·" in shown UI text. Found only in a CSS comment (`match-result.css:1`), which is fine.
- No currency symbols: none.
- Progress bars: the E / S / R bars, the Rank bar and the quest row bars are in the Figma design, so they are fine.
- **Brackets in labels (T1, Low):**
  - The sponsor card rows show the raw challenge names from `mgmt-cards.js`: "Win (Match)", "Win Streak (Streak)", "Any Part Strike (Hit)", "Dealt Significant Strike (Critical) (Hit)", and the unfilled placeholder "Win the match with no more than [Value] damage taken.".
  - Quest objectives: "Land 65 Hooks (left or right) ...", "Land Jorakhe Fad Hang (DSM) 8 times", "Break 12 of your opponent's armor parts (head, body or leg)".
  - Recommendation: a display-name map in `mgmt-card.js` (for example "Match Wins", "Win Streak", "Strikes Landed") and new objective wording.

---

### 6. Recommendations, in priority order

1. Pass a real fight result (win, loss or draw, plus stats) into `MTX_MATCH_RESULT.play`. Decide it before Statistics, and drive the XP, sponsor gains, RP and the save from it (D2, D7).
2. Build the progression rows from the player's state: the current XP and need from `MTX_PLAYER`, and the Manager, Sponsor and Event buffs from the stored cards and events. Compute row XP from Aftermatch x % (D3, D4, D5, D9, D10).
3. Fix the level up logic: decide it on the net total, support several level ups, and respect max level (D1, E1, E3).
4. Fix the sponsor card states: guard Y and A before the sequence, show the after values on reopen, and hide "Y Flip" during the sequence (U1, U2, D6, U5).
5. Use one Skip rule, and lock input after `pageDone`. Consider a hold for the final Continue (U3, U4).
6. Add a Dev "Match Result data" panel to edit each stat (level, XP, need), the manager and sponsor, the challenge progress, the quest progress, the Style Level and the result. Add an "apply to save" toggle, so the testers can reach each unlock without connected systems (D15, E5).
7. Small fixes: seed the count-up start values, show the scroll hint, rename the style in one place, remove brackets from labels, and update the stale comments (U7 to U11, D13, T1).


---

# Part 2. Work log 2026-12-14 to 2026-12-22

## MTX prototype work log, 2026-12-14 to 2026-12-22

Sources: `git log --since=2026-12-14` (commits `6053b3d`, `5374e4f`, `a8c6624`, `dfb91ce`), `docs/handoff.md`, and the session-level `.claude/handoff.md`.

Status words:
- **in 6053b3d / 5374e4f / a8c6624**: committed and pushed to Nattaset (`6053b3d` with mtxworkingstation `bc1b8a1`, `5374e4f` with `8f00fc8`, `a8c6624` with `bd1924c`; `dfb91ce` only updates the handoff status).
- **not committed**: local only. Every entry from 2026-12-18 (after the push) to 2026-12-22 is in this state.
- **Figma only**: nothing in the repo.

Note: the 2026-12-16 to 2026-12-18 entries in handoff.md still say "not committed" in places. The commit stat of `a8c6624` shows their files (skill icons, event art, tip, collection), so they are listed here as in `a8c6624`.

### Overview

| Area | Changes | Committed | Not committed | Figma only |
|---|---:|---:|---:|---:|
| Lobby / Custom Lobby | 32 | 0 | 32 | 0 |
| Match Result & Progression | 24 | 0 | 24 | 0 |
| Customize | 3 | 1 | 2 | 0 |
| Loadout | 2 | 2 | 0 | 0 |
| Skill tree & skill icons | 7 | 7 | 0 | 0 |
| Style Hub / Quests / Rewards | 4 | 4 | 0 | 0 |
| Attributes | 9 | 4 | 5 | 0 |
| Collection / Cards | 8 | 8 | 0 | 0 |
| Random Event | 3 | 3 | 0 | 0 |
| Management | 2 | 2 | 0 | 0 |
| Store | 2 | 2 | 0 | 0 |
| Friends | 1 | 0 | 1 | 0 |
| Hint bar / input / UI polish | 5 | 5 | 0 | 0 |
| Transitions & VFX | 4 | 1 | 3 | 0 |
| Dev tools | 2 | 1 | 1 | 0 |
| Figma-only | 6 | 0 | 0 | 6 |
| Docs | 4 | 4 | 0 | 0 |
| **Total** | **118** | **44** | **68** | **6** |

### Lobby / Custom Lobby (all 2026-12-21, all not committed)

The summary entry in handoff.md ("SUMMARY, Custom Lobby prototype changes today") is the best starting point. Entries are listed roughly in the order of the log, newest first.

Waiting room and Start
- Start under the Observer panel: hold Enter on PC, 16 px below the panel. Later changed to hold one key only: Enter on keyboard, Y on controller, never Space. A short tap no longer starts the match. Not committed.
- Players can move to empty spots at once. Invites come only from Friends. Not committed.
- Mouse: click moves you, hover opens the player menu, Space is Ready. Not committed.
- Hover no longer opens the player menu (fix of the line above). Not committed.
- Host menu has only "Make host" and "Kick". Not committed.
- Keys in the waiting room first set to A Ready only, X Actions, Y Start only (and Y Preset removed). Later A follows the focus (Ready on your own card, Actions on another seat), no X. Not committed.
- Start match: hold Y (controller) or hold Enter (PC) replaces the earlier tap. Not committed.
- Y Start shows only when you are host and both fighters are ready. Not committed.
- Standby (Match starts in): the Red and Blue corner cards are on the same Y. Not committed.
- Match Countdown (5 s) removed from the flow. Hold Start goes straight to Standby, and quick match goes Match Found, load screen, Standby. The Figma frame was not touched. Not committed.

Players panel, observers, spectators
- Spectators panel becomes an Observer panel (1 of 3 players), and a full lobby asks to watch as a spectator. Not committed.
- Observer panel gets the same height as the corner name card and moves down. Not committed.
- The 1-slot Observer panel was reverted the same day: slots for the 3 lobby players, watchers shown as a count. Not committed.
- Everyone lands in the panel. The head reads "Lobby players n / 3". Watchers show only for In match lobbies. Not committed.
- Players panel fits its content. Not committed.
- Spectators become an On / Off setting with no cap, with a count on the lobby card. Later locked to Off in the Create / Edit modal. Not committed.
- Spectators panel has no yellow focus outline. Not committed.

Name cards
- Corner name card rebuilt from Figma "Waiting room Both ready". Not committed.
- Name card bg art from Figma, empty corner uses the card, no yellow side bar. Not committed.
- Name card focus ring back after being removed. Not committed.

Profile
- View profile on your own card opens your Profile. Not committed.
- Profile opens from the lobby through Options > Profile, and closing returns to the same room. Not committed.

CTA, modals, mouse, focus, lists
- Custom Lobby uses the global CTA, and the lobby's own Cancel look is gone. Not committed.
- Create / Edit modal CTAs like the Dialog. Spectators locked Off. Not committed.
- Modal CTA row shares the Dialog rules (`.modal-cta`). Not committed.
- Create / Edit modal: focus walks to a Cancel / Create row, B closes at once, Space Create removed. Not committed.
- Modal key rows no longer repeat A / B under the panel. Not committed.
- Lobby focus uses the global focus ring everywhere. Not committed.
- Mouse hover moves focus on list rows, modal rows and CTAs, with a hand cursor. Not committed.
- Hover on Cancel / Create in the modal. Not committed.
- Held objects (Create, Save, Start, Ready ring, menu item) shrink slowly with the hold and spring back. Not committed.
- Lobby list shows ping only, without the Good / Fair / Poor word. Not committed.

### Match Result & Progression (2026-12-21 and 2026-12-22, all not committed)

2026-12-21
- New Match Result flow: new Fighter Progression page, Ultimate Fight only, pages chosen in Dev. Not committed.
- Fighter Progression matched to Figma 1:1, with buff order and Space / Esc. Not committed.
- Match Result title shows its texture. Not committed.
- Fighter Progression level-up scenario. Not committed.
- Level up at once on a new bar, with a rising up-arrow loop. Not committed.
- Up arrows only in the final view, light runs up without moving. Not committed.
- Aftermath row (match XP) and Total box. Not committed.
- Quests page built from Figma, with its transition sequence. Not committed.
- Fighter Progression gain fill at 100 % opacity. Not committed.
- Quests page: "Quests completed" counts up with each quest. Not committed.
- Total box shows where the XP comes from. Then split into Total and Bonus, then into three cells with their own units. Not committed.

2026-12-22
- Quests page lists every quest of the Style Level. Not committed.
- Style Level Up page and "Quest all clear" scenario. Not committed.
- Style Level Up page: bg scratch texture, "Phra nakorn" name, card texture 50 %. Then bg art overlap fix. Not committed.
- Style Level Up title became "Style Unlock", then the "Unlocked" label was removed. Not committed.
- Style Level Unlocked page: no bg blur, new title. Not committed.
- Typo "Aftermath" corrected to "Aftermatch". Not committed.
- Sponsor Challenges page added before Fighter Progression, then cleaned (no floating text or glow, auto Next). Not committed.
- The Sponsor Challenges page was replaced the same day: the sponsor card is now a Y overlay on Fighter Progression. It auto-opens once when a challenge moved (rise, flip, count up and strike, flip back, then Active, then close). Dev select is now "Sponsor card, Y on Fighter Progression". Not committed.

(The 2026-12-21 and 2026-12-22 lists above hold 24 changes when each sub-step is counted; the table counts them that way.)

### Customize
- 2026-12-11 to 14: Customize and Profile Customize redesign from Figma 1296:157488 (slots, sliders, transitions, Tattoo Area and Facial Hair slots, no Randomize, no locked slots). In 6053b3d.
- 2026-12-21: Emote category with the emote wheel in Profile Customize. Not committed.
- 2026-12-21: new Tattoo and Emote icons in the category rail. Not committed.

### Loadout
- 2026-12-14: A opens the skill panel, Z / C browses styles, locked style shows a ghost layout, 3 presets per style. In 6053b3d.
- 2026-12-15: preset box fits its label, tier chips, mouse skips the group step. In 5374e4f.

### Skill tree & skill icons
- 2026-12-15: Skill Slot component, one data-driven frame for Decisive, Special, Signature, Perk and Attribute, on 7 screens. In 5374e4f.
- 2026-12-15: one PNG per skill, with a placeholder for missing images. In 5374e4f.
- 2026-12-15: Phra Nakorn Skill Tree rebuilt (52 nodes, 72 links). This resets its unlocks and presets. In 5374e4f.
- 2026-12-15: Attribute nodes use the Skill Slot frame with a green ring. In 5374e4f.
- 2026-12-16: 4 new Attribute icons (13 in all), Special icons show one fighter. In a8c6624.
- 2026-12-16: Decisive icons re-exported, new Dab Chawala. Signature icons re-exported from new 144 frames. In a8c6624.
- 2026-12-16: icon pack `Phranakhon.zip` (Signature 4, Decisive 6, Special 8, Perk 9). In a8c6624.

### Style Hub / Quests / Rewards
- 2026-12-14: Style Hub and Quests: locked rewards and tabs skipped, Style Level locks, completed shown in gold, level tabs 01 to 05 with a Maxed card. In 6053b3d.
- 2026-12-14: Offer page, B means Decline only. In 6053b3d.
- 2026-12-14: Rewards lock by Style Level (label "Style LV n", toast "Requires Style Level n"). In 6053b3d.
- 2026-12-16: Rewards is a separate screen again, opened from Style Hub. In a8c6624.

### Attributes
- 2026-12-17: Attribute Detail Tip (Y) added, plus Collection background. In a8c6624.
- 2026-12-17: Detail Tip moved left of the row, Y and mouse hover. In a8c6624.
- 2026-12-17: Detail Tip text from the stat table. In a8c6624.
- 2026-12-17: 4 sub-stats renamed to the stat table names. In a8c6624.
- 2026-12-18: Detail Tip v3, smaller, from the user's Figma edit. Not committed.
- 2026-12-18: Detail Tip box fits its content. Not committed.
- 2026-12-18: Detail Tip follows the mouse, reverted the same day. Back in its fixed place for the mouse, bg 80 %. Not committed (net: fixed place).
- 2026-12-18: Overall ring fills left to right, reverted the same day. No net change.
- 2026-12-18: (Figma only) Detail Tip made smaller in Figma, see Figma-only.

(The last bullet is not counted in this area.)

### Collection / Cards
- 2026-12-14: Manager card art MGR_001 to 112. In 6053b3d.
- 2026-12-17: Collection tabs Manager / Sponsor / Random Event, no Y on Random Event. In a8c6624.
- 2026-12-17: Collection pack card for the Random Event tab, pack card equals the cover, empty pack grey. In a8c6624.
- 2026-12-18: Manager portraits replaced by the MTX_Manager_Cards set (112 of 112). In a8c6624.
- 2026-12-18: Card Front v2 layout and Compare hint without Y Close. In a8c6624.
- 2026-12-18: Manager art vertical fit, no close-up crop. In a8c6624.
- 2026-12-17: Sponsor cards get a track icon watermark, no Track Badge. In a8c6624.
- 2026-12-17: Track Badge v2 mock on cards, taken out the same day. No net change.

### Random Event
- 2026-12-17: new card front design and new type icons. In a8c6624.
- 2026-12-17: cards use their own art and flip inside a pack. In a8c6624.
- 2026-12-18: card art replaced by the MTX_Event_Cards set (168 of 347), label cut. In a8c6624.

### Management
- 2026-12-16: buff display options A to D and Option B Flip in Figma. Option B went into the prototype and was taken out again the same day. No net change. In a8c6624.
- 2026-12-17: cards flip intro added, then removed the same day. No net change. In a8c6624.

### Store
- 2026-12-14: currency wallet right-aligned. In 6053b3d.
- 2026-12-16: Store tabs are now Store and MTX Credit only. In a8c6624.

### Friends
- 2026-12-21: Options menu gets a Friends item. Not committed.

### Hint bar / input / UI polish
- 2026-12-14: scrollbars hide on their own. In 6053b3d.
- 2026-12-15: "Answer (Hold)" hint, Reroll perk (Talungtung Sahua), Quests wording Locked / Mastered. In 5374e4f.
- 2026-12-16: Character Select B hint reads Exit, with an "Exit Character Select?" modal. In a8c6624.
- 2026-12-14: Lobby Ready on A and hints that follow focus. In 6053b3d.
- 2026-12-14: focus skips locked rewards and tabs (keys, stick, mouse). In 6053b3d.

### Transitions & VFX
- 2026-12-17: Toast mini punch-in transition replaces the old wipe. In a8c6624.
- 2026-12-18: Mode Card art transition tried twice (movement only, then no bounce), both reverted the same day, then a revert entry. No net change. Not committed.
- 2026-12-18: Break Block screen VFX project in FilmCraft (about 40 updates, v8 to v11 ring flow). Not committed.
- 2026-12-21: Transition Study D "Slab glitch", six variants, V1 Base picked. Not committed.

### Dev tools
- 2026-12-14: Dev panel toggles "Skip locked rewards and tabs" and "Show locked rewards and tabs". In 6053b3d.
- 2026-12-21: Dev panel > Lobby video > "Lobby spectators editable" (`mtx.clSpect`, default off). Not committed.
- (The Dev Match Result page picker is counted under Match Result.)

### Figma-only
- 2026-12-16: Management buff display options in Figma (also counted under Management). Figma only.
- 2026-12-17: Mock, Manager cards with comic-style portraits. Figma only.
- 2026-12-17: Mock, Sponsor cards with track icon watermark. Figma only.
- 2026-12-17: Mock, Track Badge v2 on Manager and Sponsor cards. Figma only.
- 2026-12-18: Attribute Detail Tip made smaller (Figma only).
- 2026-12-21: Emote panel in Figma: Customize Emote and in-game wheel frames in section 1450:180139. Figma only.
- 2026-12-21: Match Result buff table v2 (E, S, R, overflow) on the new Match Result layout, group 1466:109502. Figma only.
- 2026-12-21: Transition Study D frames K0 to K7 on page Feedback Agent. Figma only.

(The table counts 6 Figma-only changes that have no other area: the Emote panel, the buff table v2, the Study D frames, the Attribute Tip, the Manager mock and the Sponsor mock. The Track Badge mock and the buff options are counted in their own areas.)

### Docs
- 2026-12-14: `dev-handoff-2026-11-30_2026-12-14.md`, `feedback-2026-12-11.md`, `CUSTOMIZE-TABS.md`. In 6053b3d.
- 2026-12-15: `frontend-ai-handoff-2026-11-30_2026-12-15.md`, `SKILL-FRAME-STANDARD.md`. In 5374e4f.
- 2026-12-17/18: `TASK-PLAN-2026-12-17.md`, `TOAST-LIST.md`, `ATTRIBUTE-ICON-PROMPTS.md`, `unknown-pad.md`, work report rebuilt, older log archived to `handoff-history/handoff-until-2026-12-13.md`. In a8c6624, status in `dfb91ce`.
- 2026-12-17: `RANDOM-EVENT-CARD-REDESIGN-HANDOFF.md` for Codex (with a reference folder and a Figma how-to). In a8c6624.

### Open items
- Everything from 2026-12-18 (after the push) to 2026-12-22 is not committed or pushed: the Lobby work, the Match Result work, Customize Emote, Friends item, Attribute Tip v3, Break Block, Transition Study D. Needs a commit, push to Nattaset, sync to mtxworkingstation, and a copy of `docs/handoff.md` to `HANDOFF.md`.
- Custom Lobby Figma frames (section 727:82866) do not show the 2026-12-21 changes yet.
- Lobby: View profile for other players is still a toast, because that screen does not exist.
- Random Event art: 168 of 347 cards replaced, 179 still use old art.
- Phra Nakorn: 15 of 18 Perk icons missing. Chorakhe Fad Hang and Dab Chawala are images only, not Skill Tree nodes.
- Match History and Leaderboard full redesign still open (Figma 960:140381, 969:76389, 969:76980).
- Locked-tab skip: real gamepad not checked, and the grid with locked cards hidden not checked.
- Buff table v2: assumes bonuses add up; the game rule is not in the data.
- Break Block: FilmCraft project file is generated; open it in FilmCraft and save after edits.
- Transition Study D: only V1 Base continues; V2 to V6 are reference.
- The 2026-12-16 handoff entry says "not committed" and some 2026-12-17 entries have stale status lines; update them to `a8c6624`.


---

# Part 3. Input consistency audit

## 03 Input consistency audit (code review, 2026-12-22)

Scope: `mtx/js/app.js`, `mtx/js/screens/*.js`, `mtx/js/components/*.js`, `mtx/js/sim-events.js`, `mtx/js/data/hints.js`, `index.html` (static hint bars and page glyphs), and the docs `HINT-BAR-ORDER.md`, `HINTS.md`, `cta-rework.md`, `pc-hintbar-hide.md`. `*.bak` files were skipped.

Method: I only read the code. I did not run anything in the browser, because another agent owns it. Every item is something the code says. Items marked **(verify)** follow from the code path, but a quick check in the browser should confirm them before anyone fixes them. Line numbers are from 2026-12-22.

Severity:
- **High**: the player can lose progress or money, an action fires without the input it asks for, or the shown key is wrong.
- **Medium**: the same action feels different from one screen to the next, or a hint is wrong or duplicated in a way players will notice.
- **Low**: cosmetic issues, naming, dead data or docs.

---

### 0. How input reaches a screen (needed to read the findings)

| Layer | Where | Note |
|---|---|---|
| Keyboard map | `app.js:478` `KEYS` | Enter **and** Space = `a`; Esc **and** Backspace = `back`; `x` **and** `i` = `x`; Q/E = `lt`/`rt` (L1/R1 bumpers); Z/C = `zl`/`zr` (L2/R2 triggers); R = `rs`; F = `view`; Tab = `menu`; WASD = directions. |
| Pad map | `app.js:686` `BTN` | b4/b5 (LB/RB) = `lt`/`rt`; b6/b7 (LT/RT) = `zl`/`zr`. The action names `lt`/`rt` therefore mean the **bumpers**, not the triggers. |
| Glyphs | `app.js:50-56` `GLYPHS` | `lt`/`lb` both draw LB (Q); `zl` draws LT (Z). Because the glyph map hides the naming mix-up, the screens can use `lb`, `lt` and `zl` for different physical keys without anyone noticing. |
| Holds, keyboard | `app.js:518-554` keydown, `app.js:555-568` keyup | Each hold screen is hard-coded in app.js: store, `HOLD_SCREENS` (`tactical`, `attributes`, `app.js:388`), sim select, skill unlock, rewards, simulate day. |
| Holds, pad | `app.js:731-790` | The same list again, written out a second time. Dialog, Tournament and Custom Lobby holds are released at `app.js:695`. |
| Holds, mouse | `app.js:614-623` `aIsHold()` + pointerdown | It sends a synthetic Space keydown, so a mouse hold works only where `aIsHold()` knows about the hold. |
| Hint clicks | `app.js:598-612` `HINT_SEL` | Only `.hint, .social-bar__btn, [data-cl-btn], .btn-cta` press their key. Page glyphs (`.glyph` in tab strips) and `.hint-inline` do not. |
| Hold engine | `components/hold.js` `createHold` | Every hold sets its own `ms`: 900, 1000, 1200 or 1750. |

Structural finding (Medium): app.js has the hold list three times (keyboard, pad, mouse), and the overlays (Dialog, Tournament, Custom Lobby, Customize) have their own routing and release paths. The mismatches in sections 1-3 come mostly from this: each new hold is added in one path and missed in another. Recommendation: one registry, `MTX_INPUT.registerHold(scope, { ready(), start(src), cancel() })`, that the keyboard, pad and mouse paths all loop over.

---

### 1. The same kind of action with a different input in different places

### 1.1 Hold lengths

| Hold | ms | File:line |
|---|---|---|
| Attributes confirm points | 900 | `screens/screen-attributes.js:34`, `:174` |
| Customize Save / Create preset | 900 | `screens/screen-customize.js:1348` |
| Custom Lobby (Create, Save, Ready, Start, Kick, Make host) | 900 | `screens/screen-lobby.js:342` |
| Tactical style select / enter | 1000 | `screens/screen-tactical.js:36`, `:283` |
| Simulate day | 1000 | `screens/screen-manager.js:8`, `:82` |
| Event answer (Interview / Random / Social) | 1000 | `sim-events.js:22`, `:118` |
| Offer choose (Manager / Sponsor), Reroll | 1000 | `components/offer-page.js:98`, `:111` |
| Tournament Start / Open / Next round | 1200 | `screens/screen-tournament.js:49`, `:60`, `:105` |
| Tournament "Start tournament?" dialog hold | 1200 | `screens/screen-tournament.js:144` (dead code, see 2.3) |
| Skill unlock | 1750 | `screens/screen-skilltree.js:83`, `:154` |

**Medium.** There are four lengths for the same kind of gesture. A player who learns 900 ms in the lobby lets go too early on the skill tree, which needs nearly twice as long. Recommendation: two tiers only. **Standard 1000 ms** for every hold, and **Heavy 1500 ms** for actions that cannot be undone. Put both in `hold.js` as `MTX_UI.HOLD.std` / `.heavy`.

#### 1.2 Spend currency or points (buy, unlock)

| Screen | Input | File:line |
|---|---|---|
| Store (Cash / R / platform price) | tap A, then a dialog tap A (two prices: A = Cash, X = R) | `screens/screen-store.js:479-520` |
| Store, Rewards tab | tap A, then a dialog tap | `screens/screen-store.js:559-569` |
| Pack | tap A on the Buy CTA, then a dialog tap | `screens/screen-store.js:479`, `index.html:638-640` |
| Rewards screen | tap A, then a dialog tap (the hold was removed, but the API is still called "ClaimHold") | `screens/screen-rewards.js:108-119`, `:149-151` |
| Tournament "Buy create ticket" | tap A in the spotlight, then a dialog tap | `screens/screen-tournament.js:296-298` |
| Skill tree unlock (spends Mastery points) | **hold A 1750 ms**, no dialog (the setting `unlockInput = confirm` switches it to a dialog tap) | `screens/screen-skilltree.js:154`, `:410-414`, `:612-619` |
| Attributes (spends attribute points) | **hold A 900 ms**, no dialog | `screens/screen-attributes.js:174`, `:582-586` |
| Tournament "Pay prize" (Finish) | tap A, no confirm | `screens/screen-tournament.js:387` |

**High.** Spending real money or Cash in the Store is the lightest input in the game (two taps), while spending free skill points needs the longest hold. Recommendation: every spend uses a **tap A, then a confirm dialog** (the Store pattern). Remove the holds on Skill unlock and Attributes, or make them a dialog with a hold-to-confirm primary button. Keep the one dialog component. The skill tree already has the `unlockInput` setting: make `confirm` the default, or give the same setting to every spend screen.

#### 1.3 Choose / select (commit a choice that changes the run)

| Screen | Input | File:line |
|---|---|---|
| Character select, pick a character | tap A | `index.html:246` (`data-fn="confirmCharacter"`) |
| Tactical style select / enter | hold A 1000 ms | `screens/screen-tactical.js:283-292` |
| Offer page, choose Manager / Sponsor | hold A 1000 ms, no dialog | `components/offer-page.js:96-107`, `:247` |
| Event answer | hold A 1000 ms | `sim-events.js:118-123` |
| Loadout equip, Customize equip, Skill-tree equip overlay | tap A | `screens/screen-loadout.js:279-281`, `components/equip-overlay.js:162` |
| Lobby preset pick | tap A | `screens/screen-lobby.js:589-594` |
| Quests Track | tap A (X does the same, without a hint) | `screens/screen-quests.js:386`, `index.html:544` (`data-x="fn:trackQuest"`) |

**Medium.** Choosing a character (which starts the campaign) is a tap, while choosing a tactical style is a hold. Equipping is a tap everywhere, which is right because it can be undone. Recommendation: **a choice that can be changed back later = tap. A choice that is final for this run (sponsor contract, manager, event answer, style switch if it has a cost) = hold.** If the tactical style can be switched back for free, make it a tap.

#### 1.4 Save

| Screen | Input | File:line |
|---|---|---|
| Settings | tap **Menu / Tab** | `screens/screen-settings.js:196` |
| Loadout hub (group / slots) | pad: tap **View / Select**; keyboard: tap **R** (`rs`) | `screens/screen-loadout.js:811-815`, `:864`, `:872` |
| Profile Edit Layout | pad: tap **Menu**; keyboard: tap **R** | `screens/screen-profile-layout.js:319`, `:450` |
| Customize preset (old overlay) | **hold A 900 ms** | `screens/screen-customize.js:1346-1350` |
| Custom Lobby edit form | **hold A 900 ms** on the Save CTA | `screens/screen-lobby.js:627` |
| Lobby player detail (style) | tap A ("Save") | `screens/screen-lobby.js:575` |
| Tournament time picker from the lobby | tap A ("Save") | `screens/screen-tournament.js:343-347` |

**High.** Save is on five different keys. Inside one overlay (Loadout), the pad Save is View on the hub and Menu on the Profile page. `hints.js` `loadout.profile.edit` even notes "pad Save = view", but the code uses `menu` (`screen-profile-layout.js:319`). Recommendation: **Save = tap Menu (Start / Options / Tab) on every edit screen**, and greyed out when nothing changed (Settings already does this). This frees View for Friends everywhere and stops the Loadout exception. On keyboard, keep Tab and R only as an alias.

#### 1.5 Start (match / tournament / bracket step)

| Screen | Input | File:line |
|---|---|---|
| Quick / Rank Fight mode card | tap A | `components/mode-card.js:4`, `app.js:304` |
| Custom Lobby, host Start match | pad: **hold Y**; keyboard: **hold Enter only** (Space does not start) | `screens/screen-lobby.js:659`, `:69`, `:808` |
| Tournament lobby Start | **hold A** on the Start button, **or hold Menu** from anywhere | `screens/screen-tournament.js:352-354`, `:47-52` |
| Tournament settings "Open" (go to the time picker) | **hold A 1200 ms** | `screens/screen-tournament.js:341`, `:59-62` |
| Tournament time picker "Open" (this is what actually opens the tournament) | **tap A** | `screens/screen-tournament.js:343-347` |
| Tournament Next round / See winner | hold Menu | `screens/screen-tournament.js:379`, `:103-106` |
| Join tournament (Overview) / Join lobby | tap A | `screens/screen-tournament.js:399`, `screens/screen-lobby.js:696` |

**High.**
- "Start" is hold Y in the lobby, but hold A or hold Menu in the tournament lobby.
- In the tournament the hold sits on the wrong step: the step that only opens the time picker is a 1.2 s hold, while the step that publishes the tournament is a tap.

Recommendation: **Start = hold Menu (the CTA shows the Menu glyph) on every "host starts for everyone" moment**: Custom Lobby, Tournament lobby, Next round. Starting your own queue stays a tap A. Move the tournament hold from Settings "Open" to the time-picker confirm, or drop it and use a tap plus a confirm dialog.

#### 1.6 Ready / Unready

| Screen | Input | File:line |
|---|---|---|
| Custom Lobby waiting room, Ready | **tap A** on your own card; a mouse click on the ring is blocked on purpose | `screens/screen-lobby.js:675-680`, `:801` |
| Custom Lobby Standby (just before the fight), Ready | **hold A 900 ms**; a mouse press-and-hold on the ring works | `screens/screen-lobby.js:578`, `:760-761` |
| Custom Lobby Unready | tap A **or** tap B | `screens/screen-lobby.js:660` |
| Tournament waiting room, Ready | **tap X (toggle)**, page shows "X Ready up" | `screens/screen-tournament.js:400`, `:277` |

**Medium.** One concept uses three inputs (tap A, hold A, tap X) and works with the mouse in one place but not the other. Recommendation: **Ready = tap A on your own card. Unready = tap A again (toggle).** B should not Unready, because B means leave. Mouse click on the card or ring = the same toggle. Drop the Standby hold: readiness is easy to undo, so a hold is not needed.

#### 1.7 Leave / Back with or without a confirm

| Screen | B does | Confirm? | File:line |
|---|---|---|---|
| Character Select | go to Login | dialog (tap) | `screens/screen-charselect.js:143-151` |
| Main menu | go to Character Select | dialog "Change Character?" (tap) | `screens/screen-main.js:52-70` |
| Main menu while finding | cancel the find + go back | dialog "Leave Quick Match?" | `screens/screen-main.js:53-61` |
| Leave a screen while finding | stop the find | dialog "Cancel Match Find?" | `app.js:165-171` |
| Open another mode while finding | stop the find | dialog "Leave Match Finding?" | `app.js:304-307` |
| Settings with changes | leave | dialog Save / Don't save | `screens/screen-settings.js:197-199` |
| Loadout with changes | leave | dialog Save / Discard | `screens/screen-loadout.js:204-212` |
| Profile Edit Layout with changes | leave | dialog "Discard changes?" | `screens/screen-profile-layout.js:389` |
| Customize Character (ticket mode) | leave | dialog Save / Discard | `screens/screen-customize-redesign.js:412-421` |
| **Attributes with unconfirmed points** | leave, **points are silently thrown away** | **none** | `screens/screen-attributes.js:217-221` (`enter` clears `pending`) |
| Custom Lobby room | leave the lobby (host: closes it for everyone) | dialog (tap) | `screens/screen-lobby.js:684-685` |
| **Tournament waiting room (registered fighter)** | leave | **none** | `screens/screen-tournament.js:400` |
| **Tournament lobby (owner, seats filled)** | go to hub | **none** | `screens/screen-tournament.js:354`, `:362` |
| **Tournament Finish** | **`simEnd()` wipes the run** and goes to hub | **none** | `screens/screen-tournament.js:387` |
| Offer page | B = Decline | dialog (tap) | `components/offer-page.js:253-261` |
| Event popup (Manager / Sponsor) | B = Decline | dialog (tap) | `sim-events.js:640-651` |
| Tactical | first B zooms out, second B leaves | none (fine) | `screens/screen-tactical.js:33`, `:254` |

**High** (Attributes, Tournament Finish). **Medium** (Tournament waiting and lobby, and the three different titles for the match-find cancel).

Recommendation:
- **B always steps back one level.** It asks first only when leaving loses something: unsaved edits, a queue, a registration, a lobby you host, or a run you finish.
- Use one dialog wording for unsaved edits ("Save changes?" with Save / Discard / B Keep editing, as Loadout does). Add it to Attributes.
- Use one wording for queue cancel: "Cancel match search?" with "Cancel search" / "Keep searching".

#### 1.8 Delete / remove / reset / kick (destructive)

| Screen | Action | Input | File:line |
|---|---|---|---|
| Character Select | Remove character ("cannot be undone") | X (keyboard shows **I**), then a dialog **tap** | `screens/screen-charselect.js:95-104`, `:46-47` |
| Friends | Remove friend / Block / Decline request | **tap A in the action list, no confirm** | `screens/screen-friends.js:77-89`, `:104-107` |
| Custom Lobby | Kick / Make host | **hold A 900 ms** | `screens/screen-lobby.js:156`, `:667` |
| Custom Lobby | Report player | tap A (styled as a warning, no hold) | `screens/screen-lobby.js:154` |
| Tournament board | Remove fighter from a slot | tap X, no confirm | `screens/screen-tournament.js:373` |
| Loadout slots | Remove from a slot | tap X, no confirm | `screens/screen-loadout.js:877` |
| Profile Edit Layout | Remove block | tap X, no confirm (recoverable until Save) | `screens/screen-profile-layout.js:457` |
| Profile Edit Layout | Reset to default | Y, then a dialog **tap** | `screens/screen-profile-layout.js:392-395`, `:452` |
| Customize | Reset | **tap X, no confirm, not shown in the hint bar** | `screens/screen-customize-redesign.js:256`, `:437`, `:698` |
| Settings | Restore defaults (page) | **tap Y, no confirm** (recoverable through "Don't save") | `screens/screen-settings.js:205` |

**High.**
- The only truly unrecoverable delete (a character) is the lightest: X, then a tap.
- Kicking a player from a lobby (easy to undo, they can rejoin) is a hold.
- Remove friend and Block, which affect another person, fire on one tap without asking.

Recommendation:
- Unrecoverable delete (character, friend, block) = **dialog with a Heavy hold primary button** (`dialog.open({ hold: 1500 })`, already supported in `components/dialog.js:42-67`).
- Removing an item that stays recoverable until Save (slot, layout block) = **tap X**.
- Reset = **always the same key** (Y, as in Profile; Settings calls it "Restore") with a tap dialog.
- Kick / Make host = dialog tap ("Kick Rafael?"), not a bare hold.

#### 1.9 Decline an offer

| Screen | Input | File:line |
|---|---|---|
| Offer page (Manager / Sponsor) | B, then a dialog tap | `components/offer-page.js:253-266` |
| Event popup | B, then a dialog tap. The X hold-to-decline is still wired, but `DECLINE_BTN = {}` is empty, so it never runs | `sim-events.js:61`, `:124-130`, `:655-666` |
| Offer page X | **hold X = Reroll** (manager perk) | `components/offer-page.js:109-122` |

**Low**, plus dead code. The comments at `sim-events.js:2-5`, `:124` and `:655` still describe "hold X to decline". Recommendation: delete `declineHold` and its pad and keyboard release lines (`app.js:567`, `:570`, `:787`), and fix the comments.

#### 1.10 Flip a card

| Screen | Input | File:line |
|---|---|---|
| Management | **Y** | `index.html:760` (`data-y="fn:flipCard"`), `hints.js` `management.flip` |
| Collection | **A** (Y = Compare) | `hints.js` `collection`, `index.html:914` (`data-y="fn:compareCard"`) |
| Collection group | **Y** | `hints.js` `collection.group` |
| Offer page | **Y** | `hints.js` `offer.card` |
| Mouse, anywhere a card flips | right click (otherwise right click = B) | `app.js:632-634` |

**Medium.** The same card flips on Y in three places and on A in Collection. Recommendation: **Flip = Y everywhere.** Collection A = Compare (or open), or move Compare to X.

#### 1.11 Cancel match search

| Where | Input | File:line |
|---|---|---|
| Locked find on the mode card | **tap A or B cancels at once** | `app.js:401`, hint `modeCard.finding` `"b+a"` |
| Leaving / switching while finding | dialog (three different titles, see 1.7) | `app.js:169`, `:306`, `screens/screen-main.js:54` |

**High.** A tap of **A** cancels the queue. A is the confirm key: players who mash A while waiting will drop their search. The hint "b+a" draws both glyphs as a pair, which reads as "press B and A together". Recommendation: only B cancels, and the hint is `b: "Cancel search"`.

---

### 2. Duplicate key hints, dead hints and glyphs without a handler

#### 2.1 A hint bar key that is also drawn on the page

| Screen | Page glyph | Hint bar | File:line | Sev |
|---|---|---|---|---|
| Leaderboard | Q / E around the tabs | `lt+rt Tabs` | `index.html:805-809`, `hints.js` `leaderboard`, `leaderboard.personal` | Medium |
| Match History | Q / E around the tabs | `lt+rt Filter` (and the tabs are All / Ranked / Casual, not "Filter") | `index.html:895-899`, `hints.js` `history` | Medium |
| Match Detail | Q / E around the pages and Z / C around the rounds | `lt+rt Page`, `zl+zr Round` | `index.html:862-866`, `screens/screen-matchdetail.js:213`, `hints.js` `matchdetail` | Medium |
| Loadout hub (Profile / second page / group) | LB / RB (`lt`/`rt`) around the tabs | `lt+rt Tab` | `screens/screen-loadout.js:250-252`, `:271-278`, `:292` | Medium |
| Loadout group / grid | Z / C keys at both ends of the style slices | `zl+zr Style` (the comment at `:288` says "Style is gone from the bar", but `:292` still pushes it) | `screens/screen-loadout.js:380`, `:280`, `:288-292` | Medium |
| Loadout card open | Y Video on the card, B Close on the card | `y Video`, `b Close` | `components/node-detail.js:39`, `:302`, `screens/screen-loadout.js:281-284` | Low |
| Skill tree, Node Detail open | LT / RT bumps on the card, B Close on the card | `lt+rt Level`, `b Back` | `components/node-detail.js:41`, `:302`, `hints.js` `skilltree` | Low |
| Tactical | CTA "A **Select**" | `a: "Choose"` (same key, two different words) | `index.html:480`, `hints.js` `tactical` | Medium |
| Pack | CTA "A Buy" and an inline "B Back" | `a Buy`, `b Back` | `index.html:638-641`, `hints.js` `pack` | Medium |
| Rewards | CTA "A Unlock" | `a Unlock` (hidden on PC only) | `index.html:678-683`, `hints.js` `rewards`, `data/platform.js:52` | Low |
| Attributes | ◄ ► keys on every row (`data-btn="dl"/"dr"`) | `dl+dr Adjust` (hidden on PC only) | `screens/screen-attributes.js:279-281`, `hints.js` `attributes` | Low |
| Tournament waiting | "X Ready up" on the card | `x Ready` | `screens/screen-tournament.js:277`, `hints.js` `tournament.wait` | Low |
| Tournament lobby | Menu glyph on the Start CTA | `menu: Start (Hold)` | `screens/screen-tournament.js:132`, `hints.js` `tournament.lobby` | Low |
| Visual keyboard | X / Y glyphs on the Delete / Space keys | `x Delete`, `y Space` | `components/visual-keyboard.js:78`, `hints.js` `vk.text` | Low |
| Friends browse | (none) | `b Back` **and** `view Close`: two keys, two labels, same result | `screens/screen-friends.js:169`, `:180` | Low |
| Options | (none) | `b Back` **and** `menu Close`, same result | `hints.js` `options` | Low |

The team already chose a rule (Loadout Inventory `screen-loadout-inventory.js:113`, Profile Content `screen-profile-content.js:255`, user 2026-12-08): *if the page draws the key, the hint bar leaves it out.* Only those two screens follow it. Recommendation: make it the rule in `HINT-BAR-ORDER.md` and apply it to every row above. One way is a helper: `hintItems(set, { skipPageKeys: screenEl })`, which drops a key when a visible `.glyph[data-btn]` with the same key exists outside the bar.

#### 2.2 Hint bar keys that do nothing, or that name the wrong action

| Screen | Hint | What the code does | File:line | Sev |
|---|---|---|---|---|
| Skill tree (no card open) | `lt+rt Level` | Q / E **jump gate** (`prevGate` / `nextGate`). "Level" applies only while the card is open. `HINT-BAR-ORDER.md` itself uses `"lt+rt": "Gate"` as its example. | `hints.js` `skilltree`, `index.html:500`, `screens/screen-skilltree.js:1048-1049` | Medium |
| Tournament live bracket (owner, no sim) | `a Next round` | The owner branch only handles A when `S.sim` exists. Without it, A does nothing, and the page button is `is-off` | `hints.js` `tournament.live.owner`, `screens/screen-tournament.js:252`, `:379-384` | Medium |
| Tournament Finish (no sim) | `x Stats`, `y Replays` | The `finish` handler has only `back` and `a` | `hints.js` `tournament.final`, `screens/screen-tournament.js:387` | Medium |
| Tournament settings | (no A hint) | A = hold Open. The CTA shows it, which is fine. But `tournament.time` A "Open" is a tap (see 1.5) | `hints.js` `tournament.settings` | Low |
| Mode card finding | `b+a Cancel match find` | A combo hint, display only, not clickable (`app.js:609`). It reads as a chord. | `hints.js` `modeCard.finding` | Medium (see 1.11) |
| Collection, Management, Skill tree etc. | `ls: "Move"` | `hint-bar.js:52` drops every hint labelled "Move", yet `hints.js` has it in more than 20 sets, and `HINT-BAR-ORDER.md` says "`ls` is `Move`". Data and docs say one thing, the bar shows another. | `components/hint-bar.js:52`, `docs/HINT-BAR-ORDER.md` "Labels" | Low |
| Loadout Inventory | `hints.js` lists `lb+rb Category`, `y Info`, `x Filter`, `rs Level` | The runtime bar is built in code: `x Sort`, no Category, Info or Level (`:109-115`). `hints.js` and `HINTS.md` are stale. | `hints.js` `loadout.inventory`, `screens/screen-loadout-inventory.js:109-122` | Low |
| Loadout Profile Edit | note "pad Save = view" | The code uses `menu` | `hints.js` `loadout.profile.edit`, `screens/screen-profile-layout.js:319` | Low |
| Lobby room | `lobby.room.ready` note says "B Unready" | It is true, but B also means Leave one state earlier (see 1.6) | `hints.js` | Low |

#### 2.3 Keys that work but have no hint, or code that never runs

| Item | File:line | Sev |
|---|---|---|
| Tactical: Y = Back (`data-y="back"`, `app.js:466`). Not shown, and Y means a secondary action everywhere else. | `index.html:416`, `app.js:466` | Low |
| Quests: X = Track (same as A), not shown | `index.html:544` | Low |
| Customize: X = Reset, works but is hidden on purpose (`:256`). A hidden reset with no confirm is risky. | `screens/screen-customize-redesign.js:256`, `:437` | Medium |
| Customize Character: Q/E Tab and Z/C Section work but are hidden on purpose | `screens/screen-customize-redesign.js:255` | Low |
| Tournament: Q+E chord = DEV next step, with no hint | `screens/screen-tournament.js:302-318` | Low (dev only, but it can fire by accident: Q then E within 350 ms on Live views) |
| Tournament filter: X = reset filters, no hint | `screens/screen-tournament.js:398` | Low |
| `confirmStart()` (the dialog with a 1200 ms hold) is never called | `screens/screen-tournament.js:139-146` | Low (dead) |
| Rewards: `isClaimHoldReady` / `startClaimHold` / `cancelClaimHold` are kept only for app.js. There is no hold any more. | `screens/screen-rewards.js:33-35`, `:149-151` | Low (rename or remove from app.js) |
| Event popup: hold-X decline (`DECLINE_BTN = {}`) | `sim-events.js:61`, `:682-691` | Low (dead) |

#### 2.4 Page glyphs that look clickable but are not

The Q/E arrows in tab strips (`index.html:594`, `717`, `805`, `862`, `895`, `922`, and `tabsHtml` in Loadout and Profile Content) are bare `.glyph`. They are not in `HINT_SEL` (`app.js:602`), so clicking them does nothing. The duplicate hint bar item is the only clickable form of that key. The pack "B Back" (`.hint-inline`, `index.html:641`) also looks like a hint but is not clickable. The skill and loadout card "B Close" is clickable, because node-detail has its own handler (`screen-skilltree.js:977`, `screen-loadout.js:931`). **Low.** Recommendation: add `.glyph[data-btn]` inside `.lb-tabs, .tl-tabs, .col-tabs, .md-pages, .md-rounds, .attr__tabs, .tl-inv__rail` and `.hint-inline` to `HINT_SEL`, so a page glyph and its hint behave the same.

---

### 3. Keyboard vs pad mismatches

| # | Issue | File:line | Sev |
|---|---|---|---|
| K1 | **Custom Lobby Start, Enter vs Space.** On keyboard, Start is "hold **Enter**" (`lastKey === "Enter"`). Space is also `a`, so it falls through to line 660, where `a` while Ready = **Unready**. The host who presses Space to start un-readies instead. | `screens/screen-lobby.js:659-660`, `:808` | High |
| K2 | **The lobby's own toast names the wrong key.** If the Start hold is let go early, the toast says "Hold **Space** to start the match" (`KEYNAME(ctx.key)` with `ctx.key = "a"` → keyboard label "Space"). Pressing Space unreadies (K1). | `screens/screen-lobby.js:341-345`, `:659` | High |
| K3 | **The mouse cannot press Start on keyboard (verify).** The Start CTA glyph is `data-btn="y"`, so a click sends a synthetic `y` (`app.js:600-612`). On keyboard, Start only accepts `a` + Enter, so the click does nothing. | `screens/screen-lobby.js:69`, `:659` | High (verify) |
| K4 | **Pad Start (Y) differs from keyboard Start (Enter = A).** The glyph swaps with the device, but the action key also swaps (Y vs A), unlike every other screen, where the keyboard key is the same action as the pad key. | `screens/screen-lobby.js:69`, `:659` | Medium |
| K5 | **Character Select Remove shows "I" on keyboard** (`g.textContent = "I"`), while every other X hint on keyboard shows "X". X works too. In combat, `I` = **Y** (`glyph.js:16` `COMBAT_KB`), so I means two different buttons. | `screens/screen-charselect.js:46-47`, `components/glyph.js:16` | Medium |
| K6 | **Loadout: View (Select) = Save on pad, View (F) = Friends on keyboard.** The same button has two different jobs depending on the device. Friends is unreachable with the View button on pad inside Loadout. | `screens/screen-loadout.js:811-815`, `docs/pc-hintbar-hide.md` "Update 2026-12-04" | Medium |
| K7 | **Profile Edit Save: pad Menu, keyboard R.** Loadout Save: pad View, keyboard R. One keyboard key (R) maps to two pad keys. | `screens/screen-profile-layout.js:319`, `:450`; `screens/screen-loadout.js:864`, `:872` | Medium |
| K8 | **The internal `lb`/`rb` names mean the triggers inside Loadout.** `pad()` maps b6/b7 (LT/RT) to `lb`/`rb` and keyboard Z/C to `lb`/`rb` (`:817`, `:913-914`). The sub-screens test `a === "lb"` for L2. Any shared hint built with `lb+rb` (glyph LB / Q) is then wrong. This already happened in `hints.js` `loadout.inventory` (`lb+rb Category` while the key is Z/C), which the runtime bar now hides by accident. It is a trap for the next change. | `screens/screen-loadout.js:817`, `:913-914`, `screens/screen-loadout-inventory.js:121`, `screens/screen-profile-content.js:407-414` | Medium |
| K9 | **The hint order sorts `lb+rb` and `lt+rt` into different slots** (`hint-bar.js:31`), although both draw the same glyphs (LB/RB, Q/E). Two screens with the same Q/E Tabs place it in different positions. | `components/hint-bar.js:31`, `app.js:51-56` | Low |
| K10 | **Attributes toast says "Add points with A / D first"** whatever the device (a pad player sees keyboard keys). | `screens/screen-attributes.js:584` | Low |
| K11 | **Backspace = Back globally.** Inside text fields it is caught (Login `keyInField`, lobby PIN `digitKey`, VK `vkKey`), but any new input field that forgets to stop it will leave the screen. | `app.js:478`, `screens/screen-lobby.js:633-638`, `components/visual-keyboard.js:64` | Low |
| K12 | **Visual keyboard on keyboard:** the pad hints show X Delete / Y Space / Tab Done. The keyboard row shows Enter Done / Backspace Delete. Physical X and Y type letters. This is correct because two bars are shown per device (`visual-keyboard.js:85-87`). No action needed. Listed so nobody "fixes" it. | `components/visual-keyboard.js:56-87` | - |
| K13 | **Simulate day on Ultimate Fight works as hold Y from anywhere and as hold A on the button.** The page glyph shows Y only. This is fine, but it is the only screen where a Y hold is global. | `app.js:548-553`, `:778-784`, `index.html:299-302` | Low |

---

### 4. Mouse

| # | Issue | File:line | Sev |
|---|---|---|---|
| M1 | **A click completes a hold action without holding (verify).** In the Custom Lobby player menu, clicking a row calls `input("a")` from the `click` event (`:797`). For Kick and Make host this starts `holdFor`. Nothing releases it, because `release("a")` comes only from keyup or the pad. The `pointerup` listener at `:761` releases only in Standby. So one click kicks the player about 0.9 s later. | `screens/screen-lobby.js:156`, `:667`, `:761`, `:797` | High (verify) |
| M2 | **Ready by mouse:** in the waiting room, a click on the ring is blocked on purpose (`:801`, "Ready is Space / A only"). In Standby, a press-and-hold on the same ring works (`:760`). A mouse-only player cannot ready in the waiting room. | `screens/screen-lobby.js:760`, `:801` | Medium |
| M3 | **Right click = B everywhere, but = Flip over a card that flips.** The same gesture can leave the screen or flip a card, depending on what is under the cursor by a few pixels. | `app.js:628-634` | Medium |
| M4 | **The Attributes row: a click = +1 point, but A on the same focused row = hold to commit everything.** It is excluded on purpose (`app.js:622`), but the pad and the mouse do different things on the same element. | `app.js:622`, `screens/screen-attributes.js:207-213` | Medium |
| M5 | **Hover moves the A target.** On `data-pointer="hover"` screens (Store, Pack, Quests, Attributes, Management, Leaderboard, History, Collection), a real mouse move sets focus. A key press right after a nudged mouse acts on the hovered item (for example Store A opens Buy for a different item). No hover fires a commit by itself. | `components/pointer-input.js:35-48`, `index.html:543`, `585`, `624`, `702`, `760`, `800`, `886`, `914` | Low |
| M6 | **Mouse movement during a pad hold cancels it** (Event cards: "moved to another card mid-hold = changed mind", `sim-events.js:563`), because hover moves the focus. Only real movement triggers it, so the risk is small. | `sim-events.js:563`, `components/pointer-input.js:35` | Low |
| M7 | **Clickable items with no hover state** (`:hover` rules = 0 in `mtx/css`): `.lb-tab` (Store, Leaderboard, History, Collection tabs; all have click handlers: `screen-store.js:231`, `screen-leaderboard.js:259`, `screen-history.js:173`, `screen-manager.js:656`), `.attr-tab` (`screen-attributes.js:200`), `.tl-tab` and `[data-pmc-tab]` (`screen-loadout.js:945`, `screen-profile-content.js:432`), `.md-page` / `.md-round` (`screen-matchdetail.js:334-336`), `[data-tr-card]` and `.tr-row` (Tournament, which uses hoverPick focus instead), `.vk__k`. Tabs are not focus stops, so they get no focus ring either. A mouse user gets no cue that they can click. | css: `grep ":hover"` | Medium |
| M8 | **Combo hints (`lt+rt`, `b+a`, `dl+dr`) cannot be clicked** (`app.js:609`, `components.css:504`), while single-key hints can. The same Q/E action is clickable on one screen (`lb` / `rb` as two hints, Lobby browse) and not on another (`lt+rt Tabs`). | `app.js:609`, `css/components.css:503-504` | Low |
| M9 | **Holds by mouse follow three different patterns.** (a) The global synthetic Space path (`app.js:614-623`). (b) Per-screen pointer listeners (Customize `:1346-1347`, Offer `offer-page.js:277-286`, Lobby Standby `screen-lobby.js:760-761`). (c) None: Lobby menu rows (M1), Tournament (only via `.btn-cta` hints). The cancel rules also differ: Customize cancels on `pointerleave`, Offer on `mouseleave`, the global path only on `pointerup`. | as listed | Medium |
| M10 | **Dialog on mouse hides its key hints** (`dialog.css`, `pc-hintbar-hide.md` "Modal hints"), but the Custom Lobby and Tournament popups (`.cl-md__keys`, `.tr-popkeys`) always show them. | `docs/pc-hintbar-hide.md`, `screens/screen-lobby.js` modal render | Low |

---

### 5. Proposed single rule set

#### 5.1 Tap vs hold

| Kind of action | Input | Why |
|---|---|---|
| Move focus, switch tab, change a value, open a page, equip, track, flip, preview, toggle Ready | **tap** | Free and undoable |
| Spend currency or points (Buy, Unlock skill, Confirm attributes, Buy ticket) | **tap A, then a dialog with a tap confirm** | One pattern for every spend; the dialog shows the cost |
| Final choice for this run with no cost shown (sponsor, manager, event answer) | **hold A, Standard 1000 ms**, no dialog | Matches the card ring the team already built |
| Host action that starts something for everyone (Start match, Start tournament, Next round) | **hold Menu, Standard 1000 ms**, the CTA shows the Menu glyph | One key for "go" in every host flow, never on A, so it cannot be mashed |
| Leave with something to lose (unsaved edits, queue, registration, own lobby, finished run) | **B, then a dialog** (tap) | B stays "back"; the dialog guards |
| Delete that cannot be undone (character, friend, block) | **a dialog with a Heavy hold primary (1500 ms)** | The heaviest input for the heaviest action |
| Remove that stays recoverable until Save (slot, layout block) | **tap X** | It stays recoverable until Save |
| Reset / Restore a page | **Y, then a dialog** (tap) | One key, one wording ("Reset") |
| Kick / Make host / Report | **tap, then a dialog** | It affects another person, but can be undone |
| Save on an edit screen | **tap Menu** (greyed out when nothing changed) | Ends the five-key Save |
| Cancel a search | **B only** | A never cancels |

Hold lengths: **Standard 1000 ms, Heavy 1500 ms**, nothing else. Put them in `hold.js` as named constants. A quick tap on a hold always shows "Hold <glyph> to <verb>" with the glyph of the key that really works (fixes K2).

#### 5.2 Key roles (pad / keyboard)

| Key | Role, always |
|---|---|
| A / Space **and** Enter | Main action of the focused item. Space and Enter never differ (fixes K1-K4). |
| B / Esc | Back one level, Cancel in a dialog. Never Unready, never "confirm". |
| X / X | Second action: Remove, Sort, Filter, Reroll (hold). Keyboard label always "X" (drop "I", fixes K5). |
| Y / Y | Third action: Flip, Details, Video, Reset. Never Back (Tactical). |
| LB RB / Q E | Tabs (first level). Name them `lb`/`rb` in code; stop using `lt`/`rt` for the bumpers. |
| LT RT / Z C | Second-level switch (style, round, category). Name them `lt`/`rt`... or keep `zl`/`zr`, but **never** remap them to `lb`/`rb` inside a screen (K8). |
| Menu / Tab | Save on edit screens; hold = host Start; otherwise Options. |
| View / F | Friends, always (fixes K6). |
| R-stick click / R | Rotate / second navigation only. |

#### 5.3 Hint bar rules (add to `HINT-BAR-ORDER.md`)

1. **One key, one place.** If the page draws a key (tab arrows, CTA glyph, card keys, row arrows), the hint bar leaves it out. The CTA is the hint.
2. **Every hint does something now.** If the action is locked, the hint stays with `off: true` (rule 5 already in the doc). If the key has no handler, the hint is removed. Combo hints are only for real pairs (Q/E, Z/C, ◄ ►), never for two separate keys (`b+a`).
3. **Same word for the same action** across screens: Back / Close / Leave; Select (not Choose); Reset (not Restore); Tabs / Page / Round named after what the tabs hold.
4. **The label names the input** when it is a hold: "Start (Hold)", "Choose (Hold)". The quick-tap toast uses the same key glyph as the bar.
5. **Hidden working keys are allowed only for aliases** (keyboard Enter for Space, R for Menu Save). Any destructive key must be shown.
6. **The data is the truth.** Every runtime bar is built from an id in `hints.js` with `patch`, not from an inline list. `HINTS.md` is rebuilt after each change. Remove `ls: "Move"` from the data, or stop filtering it in `hint-bar.js:52`, so the two match.
7. **Clickable = looks clickable.** Anything that presses a key on click (hints, page glyphs, CTAs) gets the same cursor and mouse hover. Anything that is display only gets `cursor: default`.

---

### 6. Fix list in priority order

| # | Fix | Files | Sev |
|---|---|---|---|
| 1 | Lobby Start: accept Space and Enter alike, or move Start to hold Menu. Fix the toast key and the mouse click on Start (K1-K4) | `screen-lobby.js:69`, `:341-345`, `:659-660`, `:808` | High |
| 2 | Lobby menu click on a hold action: release on pointerup, or confirm with a dialog (M1) | `screen-lobby.js:667`, `:761`, `:797` | High |
| 3 | Cancel search: A must not cancel; hint `b: "Cancel search"` (1.11) | `app.js:401`, `hints.js` `modeCard.finding` | High |
| 4 | Attributes: ask before discarding unconfirmed points on B (1.7) | `screen-attributes.js:217`, onBack | High |
| 5 | Tournament Finish B: confirm before `simEnd()` (1.7) | `screen-tournament.js:387` | High |
| 6 | Character delete, Remove friend, Block: dialog with a Heavy hold (1.8) | `screen-charselect.js:95`, `screen-friends.js:104-105` | High |
| 7 | Unify the spend pattern (Skill unlock, Attributes) with the Store dialog (1.2) | `screen-skilltree.js:612`, `screen-attributes.js:582` | High |
| 8 | Unify Save on Menu; fix the Loadout View, Profile Menu and R mix (1.4, K6, K7) | `screen-loadout.js:811-872`, `screen-profile-layout.js:319`, `:450` | High |
| 9 | Remove the duplicate page and bar hints (2.1) | `hints.js`, `screen-loadout.js:271-292`, `index.html` bars | Medium |
| 10 | Fix the wrong or dead hints: Skill tree "Level" should be "Gate"; Tournament owner A; Finish X/Y (2.2) | `hints.js`, `screen-tournament.js` | Medium |
| 11 | Flip = Y everywhere (1.10) | `hints.js` `collection`, `index.html:914` | Medium |
| 12 | Ready = tap-A toggle everywhere; B never Unready (1.6) | `screen-lobby.js:578`, `:660`; `screen-tournament.js:400` | Medium |
| 13 | Two hold lengths only (1.1) | `hold.js` + every `createHold` call | Medium |
| 14 | Stop remapping `lb`/`rb` to the triggers in Loadout (K8) | `screen-loadout.js:817`, `:913-914`, sub-screens | Medium |
| 15 | Hover on clickable tabs; make page tab glyphs clickable (M7, 2.4) | css, `app.js:602` | Medium |
| 16 | One hold registry in app.js for keyboard, pad and mouse (section 0, M9) | `app.js:518-623`, `:731-790` | Medium |
| 17 | Clean up dead code and stale data and docs (2.3, 2.2 Low rows) | `sim-events.js`, `screen-rewards.js`, `screen-tournament.js:139`, `hints.js`, `HINTS.md`, `HINT-BAR-ORDER.md` | Low |

Items marked (verify): K3 and M1. Check both in the browser before fixing. Everything else follows directly from the code lines given.


---

# Part 4. Scenario run

## 04 - Scenario run (play-through as a player), 2026-12-22

Prototype: `http://localhost:8765` (MTX Controller Flow, local, not yet in MTX Mockup Working Flow).
Method: built-in browser, keyboard events (`keydown` / `keyup` on `document`), real mouse hover / click where needed, holds of about 2 s.
Gameplay itself was not played. Fights were pushed through Match Found, Standby, Statistics, Match Result and the load screens.
No product file was changed. Before the run, localStorage was backed up (66 keys). It was cleared for a first-run test and restored after the run, so the user's saved state is back as it was.

Related reports in this folder: `03-input-consistency-audit.md` (input rules), `05-player-data-inventory.md` (every saved key). This file cross-references them and does not repeat their key tables.

---

### 1. Summary

- 36 issues: 6 High, 17 Medium, 13 Low.
- Main themes:
  1. **Fight outcome is not connected.** Quick Fight always shows a win and records nothing. Rank Fight rolls a random win or loss after the Match Result has already shown a win and paid the XP. Draw does not exist. The W/L/D record on the profile card never changes.
  2. **The same data is shown with different values on different screens.** This covers the wallet, record, AKA, quest progress, E level and the opponent's ID.
  3. **The same action uses hold in one place and tap in another.** This covers Ready, Create, Confirm, Buy and Flip. Holds are not labelled the same way either: some hints say "(HOLD)" and most say nothing.
  4. **Hint bar problems.** Some keys are shown twice, some hints are shown for keys that do nothing, and some keys that work have no hint.
- Console: no JavaScript errors. Six 404s:
  - `mtx/assets/video/match-found.webm`, requested on every match. The Match Found video never plays.
  - `mtx/img/bg-gym.webp` and `mtx/img/tex-scratch.webp`, wrong path (missing `assets/`), requested when the Career / Management screens load.
- No `NaN`, `undefined`, `null` or `[object` text was seen on any visited screen.

---

### 2. Coverage

| Screen / flow | Visited | Issues (IDs) |
|---|---|---|
| Shader preload (first launch) | y | - |
| Intro "Press any key" | y | F-01, F-02 |
| Login / Sign up | y | F-03, F-04, F-05, F-06 |
| Loading screen | y | - |
| Character Select (4 slots) | y | F-08, F-12 |
| Create Character (Preset / Country / Head: Skin, Head & Face, Eyes / Body) | y | F-07, F-09, F-10, F-11, F-13 |
| Name entry (visual keyboard) | y | F-14, F-15 |
| Create / Remove / Discard dialogs | y | F-12, H-01 |
| Campaign / Event spotlight | y | M-01 |
| Main menu | y | M-02, M-03, H-02 |
| Quick Fight (find, Training, Tutorial pages) | y | M-02, M-03, M-04 |
| Match Found, Standby, Statistics, back to menu | y | G-01, G-02, G-03, G-05, H-02 |
| Ultimate Fight / Career hub | y | G-04, H-03 |
| Simulate Day, Manager offer, Simulate result | y | H-03, H-04 |
| Rank / Casual fight, Match Result (Progression, Quests) | y | G-01, G-04, G-06, G-07 |
| Tactical Style (Mastery > Y) | y | L-01 |
| Mastery hub | y | L-02 |
| Attributes | y | H-01, H-05 |
| Mastery skill tree | y | H-01, H-06, M-05 |
| Rewards (locked tile, opened through `MTX.api.show`) | y | L-02, M-06 |
| Quests | y | G-07 |
| Management, Social Media, Collection | y | H-04, M-07 |
| Leaderboard | y | D-01 |
| Shop / Store (tab, item, buy dialog) | y | H-01, D-02, M-08 |
| Profile overlay (Profile / Loadout / Customize / Inventory, Edit profile) | y | D-02, D-03 |
| Match History, Match Detail | y | D-04 |
| Tournament (hub, Browse, Overview, Your Arena, Buy ticket, Settings) | y | T-01, T-02, T-03, T-04 |
| Custom Lobby (list, PIN join, public join, Create form, Waiting room, Leave) | y | H-01, H-02, H-07, D-05 |
| Options (Tab) | y | O-01, O-02 |
| Settings (6 tabs, Unsaved changes dialog) | y | O-03, O-04 |
| Friends (F) | y | O-05 |
| Notifications (bell on the social bar) | y | O-06 |
| Training Mode / Tutorial | y (toast only) | M-04 |
| Real gameplay (fight HUD) | n (out of scope) | - |
| Tournament bracket / fight / champion | n (needs a full tournament flow; no Dev skip found) | - |
| Pack opening (`s-pack`) | n (no pack bought) | - |

---

### 3. Issues

Each issue gives the screen, the steps, expected vs actual, the severity and a recommendation.
Keyboard names: Space / Enter = A, Esc / Backspace = B, Q / E = LT / RT (Customize: LT / RT), Z / C = second tab row, Tab = Menu, F = View.

### 3.1 First run, login, character creation

**F-01 Intro: "ESC QUIT" hint, but Esc starts the game (Medium)**
- Steps: fresh load, then press Esc on "Press any key to start".
- Expected: Esc quits or asks to quit, as the hint says.
- Actual: the login opens. Esc counts as "any key".
- Recommendation: leave Esc out of "any key", and open the quit dialog (or nothing on web). Otherwise remove the "ESC QUIT" hint.

**F-02 Intro text has a double space (Low)**
- Actual: "PRESS  ANY KEY TO START" (two spaces).
- Recommendation: use one space.

**F-03 Login: "ESC QUIT" hint, but Esc goes back to the intro (Low)**
- Steps: Intro, then any key to reach Login, then Esc.
- Actual: the intro comes back and nothing quits. The panel also has a "Cancel" button for the same action.
- Recommendation: label it "ESC BACK" or "ESC CANCEL", to match the button.

**F-04 Login and Sign up accept anything (Medium, mock)**
- Steps: empty user name and empty password, then Enter. Also 5 emoji + 120 letters + spaces.
- Actual: both log in. The empty name falls back to "SX.MTX". Sign up does not check the email or the password either. The typed name is not used anywhere after login (the character keeps its own name).
- Recommendation: show the planned validation states, even as mock errors (required field, too long, unsupported characters). Add `maxlength` to the fields.

**F-05 Login toast overflows the screen with a long name (Medium)**
- Steps: log in with a 125-character name.
- Actual: the "LOGGED IN AS ..." toast is 1881 px wide in a 1511 px box (one line, no ellipsis).
- Recommendation: limit the name in the toast (ellipsis) and limit the field length.

**F-06 "Forgot password" does nothing (Low)**
- Steps: click "Forgot password".
- Actual: no response.
- Recommendation: show a toast "Not in prototype" or a mock screen.

**F-07 Create Character: the only way to finish is "ESC BACK" (High, UX)**
- Steps: Character Select, empty slot, Create, then edit the fighter.
- Actual: the hint bar only shows "ESC BACK". There is no Create / Done / Confirm button or hint. The player has to press Back to get "Create this fighter?". A new player reads Back as "cancel".
- Recommendation: add a primary "Create" (A or Menu) to the hint bar and to the panel. Keep Back for leaving (Discard).

**F-08 A new fighter gets another character's stats (Medium)**
- Steps: create a fighter named "WWWWWWWWWWWWWWWW".
- Actual: the slot gets ID `SXSMT#4406`, Overall 69, record 8-6-1 and KO 44%. Those belong to the placeholder "SX.SAMART". A brand-new fighter should be 0-0-0.
- Recommendation: new fighters start with a fresh record and an ID made from the name. See `screen-charselect.js` `NEW_CHARACTERS`.

**F-09 Country and Gender choices are lost (Medium)**
- Steps: Create, Preset, Country = United Kingdom, Gender = Female, then Create.
- Actual: the slot only stores name / aka / stats, and the profile card still shows the Thailand flag. `mtx.customize.look` stores country 4 / gender 1, but nothing reads it for the card.
- Recommendation: save country and gender per slot and show the flag from the slot.

**F-10 The look is saved globally, not per character (Medium)**
- Actual: `mtx.customize.look` is one key. Creating a new fighter overwrites the look used for every slot and for later "edit with ticket".
- Recommendation: key the look by slot ID.

**F-11 Hint bar in Create Character is missing keys (Medium)**
- Actual: only "ESC BACK" is shown. Q / E (top tabs), Z / C (Head sub tabs), X (reset section) and R (rotate) all work but have no hint. The comment in the code says Rotate is hidden on PC and Reset "works, not shown".
- Recommendation: show at least Q / E tabs, X Reset and the confirm action. Hidden working keys are not discoverable.

**F-12 Remove Character dialog focuses "REMOVE" by default (Medium)**
- Steps: Character Select, a filled slot, then I (Remove).
- Actual: the focus starts on the destructive "REMOVE", so one Enter deletes the fighter ("This cannot be undone").
- Recommendation: default the focus to Cancel, or make Remove a hold, as Leave / Buy use elsewhere.

**F-13 Hair sub page is missing (Low)**
- Actual: Head has Skin, Head & Face and Eyes. The code comment and Figma (1297:193731) list Hair too, but `HEAD_SUBS` has no Hair entry.
- Recommendation: add the Hair page or remove it from the spec.

**F-14 Name keyboard: typing accepts ASCII only (Medium)**
- Steps: in the name field, type Thai letters or emoji on the physical keyboard.
- Actual: they are ignored (`/[ -~]/` filter in `components/visual-keyboard.js`). A Thai game cannot take Thai names.
- Checked and working: empty name and spaces-only both give "Enter a name."; the 16-character limit holds; leading and trailing spaces are trimmed.
- Recommendation: decide the allowed character set (Thai, Latin, digits) and show the rule in the field.

**F-15 Name keyboard: "ENTER DONE" changes meaning (Low)**
- Actual: after arrow-key navigation, Enter presses the key under the cursor, not Done. The legend always says "ENTER DONE". The on-screen keys DONE / DELETE also repeat the legend keys.
- Recommendation: legend "Enter = press key", and Menu / Start = Done. Or keep Enter = Done always.

#### 3.2 Main menu and Quick Fight

**M-01 Campaign / News opens on every character select (Low)**
- Actual: it opens after every login and every Change Character. On slide 3 (Ultimate Fight event) there is no CTA. "Claim" on the Rewards slide closes the window with no visible reward screen.
- Recommendation: show it once per session. Give each slide a CTA or a "View" action.

**M-02 Quick Fight: "Q E MODE" hint while searching, and the mode changes under the search (Medium)**
- Steps: Quick Fight, A (search starts), then E.
- Actual: the card title switches to "Training Mode" while the "Finding match Quick Fight" box stays. After that, A on the card no longer cancels the search (`startQuickFight` only toasts when the page is not 0). The search finishes and a Quick Fight starts from a card that says Training Mode.
- Recommendation: lock Q / E while finding, and hide "Q E MODE" (`modeCard.finding` hints).

**M-03 Esc while searching is labelled "BACK" but cancels the search (Low)**
- Recommendation: the hint should read "ESC CANCEL SEARCH" while finding.

**M-04 Training Mode and Tutorial are toast-only (Low, not built)**
- Actual: A shows a toast and nothing opens.
- Recommendation: list them as not in the prototype, or route them to a placeholder screen.

#### 3.3 Fights, results, progression

**G-01 Win / Lose / Draw are not supported; the Match Result always shows a win (High)**
- Quick Fight: Statistics always shows "SX.MTX WINNER, Decision". No Match Result or Progression page follows. Nothing is recorded: the W/L/D record stays 20-15-12, there is no history entry and no XP.
- Rank Fight (Ultimate Fight): Statistics shows the player as WINNER and the Match Result plays a fixed "win by KO" sample with full XP. Only after that, `resolveFight()` in `screen-career.js` rolls `Math.random() < .7` for win or loss. A forced loss (Math.random patched to 0.95) wrote `result: "LOSS", rp: -15` to `mtx.mtx_match_history_v2`, after the screens had shown a win and paid the XP.
- Casual Fight: toast only, nothing recorded.
- Draw: no code path.
- No Dev control exists to choose the outcome.
- Recommendation: add a Dev "Next fight result: Win KO / Win Decision / Loss / Draw" (for example `mtx.dev_fightResult`). Roll the result before Standby ends, and drive Statistics (winner card), Match Result (header + XP), the history entry and the profile record from that one value.

**G-02 Opponent shows the player's tag and a stray "2" in the name (Medium)**
- Where: Standby, Statistics and Lobby.
- Actual: the opponent is "2ZAX MTX" with tag `SXMTX#1111` (the player's own tag). History and Match Detail name the opponent "Tawan Singmanee", so two different opponents appear for one fight.
- Recommendation: use one opponent object for the whole fight.

**G-03 Ready is a hold in Standby but a tap in the Lobby (Medium, consistency)**
- Standby: "SPACE READY (HOLD)" in the hint bar plus "SPACE READY UP" on the card, so Space is shown twice.
- Custom Lobby waiting room: A on your own card readies at once (tap).
- Recommendation: pick one. A tap is enough for Ready, since Unready is free.

**G-04 Match Result data is a sample, not the player's (High, data not connected)**
- Actual: the Career hub shows E Lv 25 at 2,512 / 19,500 XP. The Match Result shows E Lv 26 on a 5,200-8,400 bar with Manager "Master Fon" and Sponsor "Vogue & Victory", while the hired manager is Pattraphorn Sirisophon and there is no sponsor. Afterwards the hub shows E 4,351 (+1,839), but the Match Result showed different totals.
- Recommendation: feed `match-result.js` `PROG` from `MTX_PLAYER` plus the active manager, sponsor and events. Until then, label it "Sample data" in Dev.

**G-05 Statistics: "SPACE CONTINUE" is shown twice (Low)**
- Actual: once as a CTA and once in the hint bar. Esc does nothing, and no hint for it is shown (OK).

**G-06 Progression: the E value falls below the bar's range after the level-up (Medium)**
- Steps: Rank fight, then Match Result Progression.
- Actual: E reads "Level 26, 5,200-8,400, 5,134", then drops to "5,039" once the debuff rows apply. The value ends below the new level's lower bound (5,200) while the level stays 26.
- Recommendation: apply the debuffs before the level-up check, or clamp the value.

**G-07 Quest progress differs between Match Result and Quests (Medium, data not connected)**
- Actual: Match Result shows Phranakhon 01 at 2/15, then 7/15, with Straight Shooter II / Body Kick Drill reaching 95/95 and 65/65. The Quests screen shows Style Level 01 at 0/10 with different quests, and Body Kick Drill at 0/65 on level 02 (locked).
- Recommendation: one quest source (`MTX_QUEST_DATA`) and one progress store for both screens.

#### 3.4 Career, Mastery, Management

**H-01 Hold vs tap for the same kind of action (High, UX consistency). This is the main item the user asked for.**

| Action | Where | Input | Shown as |
|---|---|---|---|
| Confirm a dialog | Create Character "Create this fighter?" | tap | "SPACE CONFIRM" |
| Confirm a destructive dialog | Remove Character | tap | "SPACE CONFIRM" |
| Confirm a purchase | Store buy dialog ("600") | **hold** | no hold hint; the button label is only the price |
| Confirm a purchase | Tournament "Buy create ticket?" | tap | "BUY" |
| Create | Custom Lobby form "Create" | **hold** | no hold hint |
| Create | Create Character | tap (after Back) | none |
| Ready | Standby | **hold** | "READY (HOLD)" |
| Ready | Lobby waiting room | tap | "READY UP" on the card |
| Confirm attribute points | Attributes | **hold** | "SPACE CONFIRM" (no hold) |
| Unlock a node | Mastery | **hold** | "SPACE UNLOCK" (no hold) |
| Select a manager | Simulate Day offer | **hold** | no select hint at all, only "Y FLIP" / "ESC DECLINE" |
| Simulate Day | Career | **hold** Y | "Y SIMULATE DAY" (no hold) |
| Flip a card | Manager offer, Match Result sponsor | Y | "Y FLIP" |
| Flip a card | Management screen | A (Enter) and Y | no hint |
| Change a value | Settings Gameplay / Controls / Graphics | A / D | "A D CHANGE" |
| Change a value | Settings Online / Interface | Space | "SPACE TOGGLE" |

- Recommendation:
  1. One rule: hold only for costly or irreversible actions (spend currency, delete, leave a match), tap for everything else (`03-input-consistency-audit.md` has the full rule set).
  2. Every hold shows the same hold glyph or the "(HOLD)" suffix in both the hint bar and the CTA.
  3. Flip is always Y.
  4. Change a value is always left / right, with A as an optional toggle on on/off rows.

**H-02 Keys shown twice (Medium)**
- Standby: "SPACE READY UP" on the card plus "SPACE READY (HOLD)" in the hint bar, with different wording.
- Statistics: "SPACE CONTINUE" twice.
- Mastery node detail: "ESC CLOSE" on the panel plus "ESC BACK" in the hint bar. The same key carries two labels on one screen.
- Custom Lobby Create form: its own "ESC CANCEL" plus the list hint bar behind it ("ESC BACK SPACE JOIN Y CREATE Q REFRESH E FIND") stays visible.
- Options: "ESC BACK" and "TAB CLOSE" do the same thing.
- Friends: "ESC BACK" and "F CLOSE" do the same thing.
- Character Select: "SPACE SELECT" on the CTA and in the focus ring.
- Recommendation: one place per key. Hide the base hint bar while a modal with its own hints is open.

**H-03 Career hub hint bar is only "ESC BACK" (Medium)**
- Actual: Y Simulate Day (hold) and Q / E (mode on the fight card) work without hints. The Q / E hint only appears when the fight card is focused.
- Recommendation: show "Y SIMULATE DAY (HOLD)" in the bar.

**H-04 Manager offer has no Select hint; the selection is a hold (Medium)**
- Steps: Career, hold Y (Simulate Day), then the Personal Manager offer appears.
- Actual: the hints are "Y FLIP" / "ESC DECLINE". A tap of Space does nothing, and a ~2 s hold selects. The result card also mixes case: "STAT CHANGE Money Gain +5%".
- Recommendation: add "SPACE SELECT (HOLD)".

**H-05 Attributes: "Overall" does not move (Low)**
- Steps: +1 Knee Power, then hold Space to confirm.
- Actual: Attack goes 30 to 31 / 50, but "30 OVERALL" stays 30. The "A D Adjust" hint is in the DOM but hidden.
- Recommendation: recompute Overall, or label which value it is.

**H-06 Mastery: unlock gives no message on a locked node (Low)**
- Steps: focus "Critical Damage" (Requires Block Strength), hold Space.
- Actual: rumble only. `isHoldToUnlockReady()` returns true for a locked node.
- Recommendation: a toast "Unlock Block Strength first", and return false for locked nodes.

**H-07 Custom Lobby: after "Move here" the Ready hint is missing (Low)**
- Actual: the card says "READY UP SPACE", but the hint bar only has "ESC LEAVE". The first Esc after the move did nothing. The second opened "Leave lobby?".
- Recommendation: show the Ready hint, and re-check the swallowed Esc.

**M-05 Skill tree level labels mix Thai and Arabic numerals (Low)**
- Actual: "ขั้น ๑ ... ขั้น ๙, ขั้น 10".
- Recommendation: use one numeral system (๑๐ or 1-10).

**M-06 Rewards labels (Low)**
- Actual: "STYLE LEVEL 2 0/5 UNLOCKED" reads as "0 of 5 unlocked, unlocked".
- Recommendation: "0 / 5 claimed" plus a locked state.

**M-07 Collection and Management text case (Low)**
- Actual: "1 / 112 unlocked" is lower case. The rest of the UI is upper case.

**M-08 Store: hint bar is only "ESC BACK" (Medium)**
- Actual: Q / E tabs (glyphs on the tab row only), item select and the buy hold have no hints. A tap on a price opens the buy dialog. The dialog CTA shows only "600" with no currency name and needs a hold, which nothing says.
- Recommendation: "SPACE BUY" in the bar, "HOLD TO BUY" in the dialog, and the currency name next to the price.

**L-01 Tactical Style: 4 of 5 styles locked, with no unlock reason (Low)**
- Unlock: `mtx.styleUnlockAll = "1"` (Dev > Player data, "Unlock all Tactical styles").

**L-02 Mastery "Reward" tile is locked by a Dev flag only (Medium)**
- Actual: the tile has class `is-locked` and cannot be focused or clicked. No reason is shown.
- Controlled by `mtx.navSkipLocked` (default "on"). Set it to "off" to reach Rewards from Mastery.
- Recommendation: show the requirement on the tile (for example "Reach Style Level 2").

#### 3.5 Data shown differently on different screens

**D-01 Player record differs by screen (Medium)**
- Profile card: 20-15-12, The Mighty.
- Leaderboard "YOU": 24-6-1.
- Standby / Lobby card: 15-12-15, "Lumpinee Rookie".
- Profile overlay: AKA "Lumpinee Rookie".
- Match Detail: player style "Muay Korat", while the selected style is Phranakhon.
- Recommendation: one player profile object read by every card.

**D-02 Wallet is stale in the Profile overlay, Simulate result and Tournament (Medium)**
- Steps: buy a 600 item in the Store (19,523 becomes 18,923 on Main and Store).
- Actual: the Profile overlay (`#tlOverlay`) and the Simulate result hub still show 19,523. Tournament hard-codes `89 ◆ 19,523 ₥ 3 🎫` (`screen-tournament.js` `wallet()`). It uses text symbols and emoji where every other screen uses icons; the project rule is no currency symbols.
- Recommendation: render one wallet component everywhere, refreshed on wallet change.

**D-03 Profile overlay: "SPACE PLAY" gives no visible result (Low)**
- Recommendation: re-check the walkout song preview. No Now Playing strip was detected.

**D-04 History and Match Detail dates (Low)**
- Actual: fights played on 2026-12-22 are saved as "2026-12-21" / "21 DEC". This is probably the sim date, but it reads as the wrong day.

**D-05 Lobby opponent data (Low)**
- Same as G-02 (2ZAX MTX, player's tag).

#### 3.6 Tournament

**T-01 Every tournament opens "MTX Bangkok Open" (High)**
- Steps: Tournament, Browse, focus "Thasao Open" (or Korat Brawl), then Space.
- Actual: the overview for "MTX Bangkok Open" opens (`overview()` is hard-coded).
- Recommendation: render the overview from the picked card.

**T-02 Ticket can be bought without enough credit, and the ticket count goes down (High)**
- Steps: Tournament, Your Arena, Create, then Q / E to switch the price to "2,400 MTX Credit", then Buy (tap).
- Actual: it buys with 89 credit, and the credit stays 89. The ticket counter goes from 3 to 1 (the wallet shows `S.bought ? 1 : 3`). The other currency option costs 250,000 while the wallet shows 19,523 / 18,923.
- Recommendation: check the balance and show "Not enough credit". The ticket count should come from the inventory. If the player already owns tickets, Create should use one instead of offering to buy.

**T-03 "Your Arena" dialog: the first Space did not confirm, Enter did (Low, needs a re-check)**

**T-04 Tournament Settings: there is no Create / Open button in reach (Medium)**
- Actual: Down stops at "Corner recovery" in the left column, and Esc leaves without asking. "A/D CHANGE" uses a slash, while other hints use a space.
- Recommendation: add the Create CTA row, and use "A D CHANGE".

#### 3.7 Options, Settings, Friends, Notifications

**O-01 Options "Main Menu" logs out to the Login screen with no confirmation (Medium)**
- Actual: `mtx.login` is removed and the next step is the Login form.
- Recommendation: rename it "Log out", or go to Character Select, and add a confirm dialog.

**O-02 Options "Exit Game" does nothing (Low)**
- Recommendation: a confirm dialog, then "Exit is not available on web" (toast).

**O-03 Settings hint "TAB SAVED" (Low)**
- Actual: Tab does not save; it closes. The label reads like a status, not an action.
- Recommendation: "TAB CLOSE", plus a "Saved" toast.

**O-04 Settings: the "Unsaved changes" dialog opens with no button focused (Low)**
- Actual: a key press is needed before Enter works. "DATA SAVER : SPECTATOR" has a stray space before the colon.

**O-05 Friends: "F CLOSE" did not close after Search / Select (Low, needs a re-check)**
- Actual: Y Search opened no visible keyboard. Space on a friend changed the hints to "ESC BACK" with no visible menu.

**O-06 Notifications bell does nothing (Low, not built)**

---

### 4. Locked or unreachable systems (data not connected)

Most keys are listed in full in `05-player-data-inventory.md`. Below is what blocked this run and what to change to get past it. The Dev panel already has "Player data" presets (`mtx/js/dev-player-data.js`: New player / Mid game / End game, all unlocked), which write the keys below and reload.

| System | What blocks it | Key / variable | How to reach it in the prototype |
|---|---|---|---|
| Fight outcome (lose / draw) | No outcome choice. Rank uses `Math.random() < .7` in `screen-career.js` `resolveFight()`; Quick Fight has none | none | Not possible without code. Recommend `mtx.dev_fightResult` |
| Match Result for Quick / Casual Fight | Only played when `room.uf` (Ultimate Fight) | `screen-lobby.js` `S.room.uf` | Use Career > Rank Fight |
| Match Result pages | Rank page off by default | `mtx.mresRank`, `mtx.mresProg`, `mtx.mresQuest`, `mtx.mresScen` (normal / levelup / allclear), `mtx.mresSponScen` | Dev > Match Result |
| Mastery Reward tile | Locked by the Dev nav flag | `mtx.navSkipLocked` = "off" (also `mtx.showLocked`) | Dev toggle, or `MTX.api.show('rewards')` |
| Tactical styles 2-5 | Locked | `mtx.styleUnlockAll` = "1" | Dev > Player data |
| Quests Style Level 02+ | "Rank up from Style Level 01" | `mtx.player` `styles.<id>.level` | Dev > Player data style level |
| Skill tree nodes | Parent node and skill points | `mtx.skills.v1`, `mtx.player` skillTotal | Unlock parents (hold), or a preset |
| Sponsor | "No sponsor available" on Management | `mtx.sponsorStage`, `mtx.mtx_sponsor`, `mtx.sponsorDaysLeft`, `mtx.simDayCount` | Simulate days until an offer appears, or a preset |
| Manager | Offered on Simulate Day | `mtx.mtx_personal_manager`, `mtx.managerHiredDate` | Hold Y on Career |
| Tournament host | Needs a ticket. `S.bought` is memory only and not saved | `screen-tournament.js` `S.bought` | Buy the ticket (T-02). It resets on reload |
| Store owned / Rewards claimed / Collection | Lists | `mtx.store_owned`, `mtx.rewards_claimed`, `mtx.mtx_collection` | Dev > Player data "all / none" |
| Customize with a ticket | Ticket count | `mtx.ticket_customize` | Dev > Player data |
| Unlock input mode | Hold vs confirm dialog for Mastery | `mtx.unlockInput` (hold / confirm) | Dev select `#unlockInput` |
| Profile W/L/D, Leaderboard "YOU", lobby card record | Hard-coded per screen; not fed by fights | charSlots placeholder, leaderboard data, `screen-lobby.js` `SB_ME` | Code change needed |
| Wallet on Tournament | Hard-coded string | `screen-tournament.js` `wallet()` | Code change needed |
| Match Found video | File missing (404) | `mtx/assets/video/match-found.webm` | Add the file |

What a simulate / edit tool still needs (on top of Dev > Player data), so every goal can be reached without real play:
1. **Next fight result**: Win KO / Win Decision / Loss / Draw, read by Statistics, Match Result, history, record, rank points and sponsor challenges.
2. **Record editor**: W/L/D, KO rate and Overall per character slot, shown on every card.
3. **Quest progress editor**: per quest, the same store the Quests screen and Match Result read.
4. **Tournament state**: owned tickets and stage (hub / lobby / bracket round / champion), saved to localStorage.
5. **"Jump to" buttons** for flows that need long waits: skip the find (15-20 s), skip Standby (25 s), skip the load screens (4 s each).

---

### 5. Recommendations, in priority order

1. Add one fight-result value (Dev selectable) and drive every post-fight screen from it (G-01, G-04, G-07, D-01).
2. Write one input rule for hold vs tap and apply it to the 16 cases in H-01. Show holds the same way everywhere.
3. Hint bars: one place per key, hide the base bar under modals, and show every working key (F-07, F-11, H-02, H-03, H-04, M-08).
4. Use one wallet and one player-profile component on every screen (D-01, D-02).
5. Fix the wrong-object bugs: the tournament overview (T-01), buying without enough credit (T-02) and the opponent tag (G-02).
6. First run: save country and gender per slot, give new fighters a fresh record, focus Cancel by default in Remove, and add a Thai-capable name rule (F-08 to F-14).
7. Fix the asset paths: `mtx/img/bg-gym.webp` and `mtx/img/tex-scratch.webp` should be under `mtx/assets/img/`, and add `match-found.webm`.


---

# Part 5. Player data inventory and Dev editor

## Player data inventory (2026-12-22)

Every value that gates progress or an unlock, or shows player data, in the MTX controller-flow prototype.
Paths are under `mtx/js/`. "store" is the `api.store` helper in `app.js:18`: it reads and writes `localStorage` with the prefix `mtx.`.

Editor: Dev panel, tab **Player data** (`dev-player-data.js`, appended below the cards of `player.js`).

Columns:
- **Persists**: yes = saved in localStorage; no = in memory, lost on reload.
- **Live**: the screen picks up an edit without a reload.
- **Safe**: can a tester edit it without breaking the screen? Notes give the risk.

### 1. Core player save: `mtx.player` (player.js)

One JSON object. API `window.MTX_PLAYER`. Saved on every change, and every change re-renders the HUD and calls the `on()` listeners. Live: yes. Safe: yes through the API, which clamps (`player.js:142` `clampAll`).

| Value | Where | Read by | Persists | Editor |
|---|---|---|---|---|
| E level, E XP | `player.js:43` DEFAULTS `e`, curve `player-data.js` | HUD chips, Attributes (points = E level x 5, `player.js:333`), manager requirement "ELevel" (`data/mgmt-cards.js`) | yes, per style | Player card and every-style table |
| S level, S XP | `player.js:44` | HUD, Skill tree (S level up = +1 Skill point, `player.js:161`) | yes, per style | same |
| R level, R XP | `player.js:45` | HUD, Media, Rewards | yes, per style | same |
| Style level 1-5, quests done | `player.js:46` `styles[id]` | Quests (`screens/screen-quests.js:24`), Tactical caps, Attributes caps | yes, per style | same, plus "+1 quest" |
| Skill points earned `skillTotal` | `player.js:48` | Skill tree (`screens/screen-skilltree.js:115`), `app.js:844` | yes, per style | every-style table |
| Rank points `rp` | `player.js:49` | HUD rank badge through `leaderboard.rankOf` (`screens/screen-leaderboard.js:88`, Champion at 1000 RP, `:17`) | yes | Wallet card |
| MTX Credit `l` | `player.js:50` | HUD gold cell (icon-credit) | yes | Wallet card (label still "L") |
| Money `cash` | `player.js:51` | HUD, Store purchases (`spendCash`), manager hire cost check (`screens/screen-manager.js:737`) | yes | Wallet card |
| Personality answers | `player.js:47` | `components/personality.js` | yes | not in editor (dialog tone only, no gate) |
| Active style `active` + `mtx.style` | `player.js:67`, `screens/screen-tactical.js:101,160` | every per-style reader | yes | Style dropdown at the top of the Dev panel |
| Legacy `mtx.store_cash`, `mtx.skillTotal` | `player.js:109-112` | first run only, copied into `mtx.player` | yes | cleared by Reset |

Clamp note: `clampAll` (`player.js:142`) forces levels to 1..max and money to 0 or more. `load()` (`player.js:93`) does **not** clamp. A bad value saved in `mtx.player` stays until the next change. "Broken numbers test" uses this on purpose.
`setStyleProg` (`player.js:84`) does not clamp levels of a style that is not active. The editor clamps them itself.

### 2. Unlocks and other saves, one key per screen

| Key (`mtx.` + ...) | Where | Read by | Persists | Live | Safe | Editor |
|---|---|---|---|---|---|---|
| `styleUnlockAll` "0"/"1" | `screens/screen-tactical.js:27,60,69` | Tactical lock on the 4 other styles | yes | yes, through `tactical.setUnlockAll` | yes | checkbox |
| `store_r` R points | `screens/screen-store.js:224,353,539`, `screens/screen-rewards.js:102,129` | Store R Shop, Rewards buy | yes | read on Store / Rewards enter | yes; `0` falls back to the old value in Store `init` (`|| rPoints`, `:224`) | number |
| `store_owned` JSON id list | `screens/screen-store.js:225,540` | Store owned state, Customize | yes | no, read at init | yes | All / None |
| `store_stacks` JSON | `screens/screen-store.js:226` | Store pack stacks | yes | no | yes | cleared with None |
| `rewards_claimed` CSV ids | `screens/screen-rewards.js:160,165`, `screens/screen-store.js:77,105,580` | Rewards claimed tiles, Store owned | yes | Store live, Rewards at init | yes | All / None |
| `rewards_fig1` "1" | `screens/screen-rewards.js:159`, `screens/screen-store.js:350` | one-time seed of 4 claimed rewards | yes | - | yes | set by the editor so the seed does not overwrite an edit |
| `ticket_customize` | `screens/screen-loadout-inventory.js:30,31,151` | Character Customize Ticket count | yes | no, read when the script loads | negative shows as is | number |
| `social_followers` fans | `screens/screen-media.js:99,158,281,308` | Media stats, Sim result Fans | yes | yes, through `media.addFollowers` | `0` cannot be stored: `+v || followers` (`:158`) falls back to 125,420 | number |
| `social_my_posts` | `screens/screen-media.js:159` | Media posts | yes | no | yes | cleared by Reset |
| `fitness` | `screens/screen-manager.js:188,850` | Management Simulate Day | yes | no, `loadState` at init (`:92`) | negative not checked | number |
| `simDayCount` | `screens/screen-manager.js:189,871` | manager requirement "Total Simulated day > 365" | yes | no | NaN not checked | number |
| `simDate` | `screens/screen-manager.js:185,839` | calendar | yes | no | invalid date falls back (`:186`) | cleared by Reset |
| `sponsorDaysLeft`, `sponsorStage`, `sponsorDeadlineLeft`, `sponsorProgress`, `sponsorSignedDate` | `screens/screen-manager.js:187,204-206,228-231` | sponsor contract run | yes | no | `0` days expires the sponsor on load (`:208`) | days only |
| `mtx_personal_manager` id | `screens/screen-manager.js:190,884` | hired manager, buffs | yes | no | unknown id = none | select |
| `managerHiredDate` | `screens/screen-manager.js:193` | manager days | yes | no | yes | cleared by Reset |
| `mtx_sponsor` "id|tier|level" | `screens/screen-manager.js:14,15,192,245` | current sponsor contract | yes | no | yes | select, tier 1 |
| `mtx_collection` {mgr, spon, evt, evv, scn, sponCt} | `screens/screen-manager.js:195,215,244` | Collection unlocks | yes | no | unknown ids are filtered (`:197`) | All / None |
| `col_tab` | `screens/screen-manager.js:200` | Collection tab | yes | - | - | UI only, not in editor |
| `attr_state` invested attributes | `screens/screen-attributes.js:23,117,124` | Attributes, Loadout | yes | no | spending more than E level x 5 gives negative free points | read only, cleared by New player |
| `skills.v1` Skill tree nodes | `skill-state.js:6` | Skill tree, Loadout, Attributes feed | yes | - | yes | read only, cleared by New player |
| `unlockRule`, `unlockInput` | `screens/screen-skilltree.js:169,410` | Skill tree unlock rule and input | yes | - | - | dev setting, existing Dev controls |
| `charSlots`, `character` | `screens/screen-charselect.js:20,23,37,109,124` | Character Select slots | yes | - | - | read only count |
| `mtx_match_history_v2` | `screens/screen-history.js:16,156,161` | Match History, Match Detail; win / loss / KO | yes, after the first Career fight | no | - | read only W L D and KO rate; cleared by Reset |
| `login`, `campaign` | `screens/screen-login.js:10`, `screens/screen-campaign.js:9` | remembered login, campaign seen | yes | - | - | not in editor |
| `quick_mode`, `career_mode` | `screens/screen-main.js:34`, `screens/screen-career.js:46` | last mode picked | yes | - | - | UI only |
| `lb_season_end` | `screens/screen-leaderboard.js:211` | season timer | yes | - | - | not player data |

### 3. In memory only (not saved)

| Value | Where | Note |
|---|---|---|
| Tournament state: ticket bought, role, round, wins | `screens/screen-tournament.js:189` (`S`) | Lost on reload. A bought Create ticket is not kept anywhere. Read only. |
| Tracked quests | `screens/screen-quests.js:31` | UI pin only |
| Leaderboard win rate, KO, fights | `screens/screen-leaderboard.js:43,44,188` | Random for each load, from RP. Not linked to Match History. |
| Store pending pack, Rewards page | `screens/screen-store.js`, `rewards_page` | UI state |

### 4. Findings

1. **No single save.** Progress lives in about 25 keys owned by 10 screens, and most screens read them once at load. An edit outside `MTX_PLAYER` needs a reload. The editor shows "Reload to apply", and the presets reload by themselves.
2. **Zero is lost** in `social_followers` (`screen-media.js:158`) and in `store_r` at Store init (`screen-store.js:224`): `+v || default` treats 0 as missing. A new player with 0 fans shows 125,420.
3. **`load()` does not clamp** `mtx.player`. Negative levels and NaN reach the HUD until the next change.
4. **Win / loss / KO** has three sources that do not agree: Match History (saved rows), Leaderboard (random), Tournament (memory). No value gates on them yet.
5. **The HUD premium currency is "L"** in the save and in the Dev labels, but the icon and the Tournament shop call it MTX Credit.
6. **Manager requirements** (E level, Gym level, simulated days, Fanbase) are checked only for days and money (`screen-manager.js:737`). Gym level and Fanbase pass.

### 5. Presets in the editor

| Preset | E / S / R | Style level | Skill points | RP | MTX Credit | Money | R points | Unlocks |
|---|---|---|---|---|---|---|---|---|
| New player | 1 / 1 / 1 | 1 | 0 | 0 | 0 | 0 | 0 | none; Skill tree and Attributes cleared |
| Mid game | 30 / 20 / 15 | 3 | 25 | 450 | 1,200 | 250,000 | 5,000 | all styles; 40% of store items, rewards, collection |
| End game, all unlocked | 100 / 100 / 100 | 5 | 300 | 1,200 | 99,999 | 99,999,999 | 999,999 | everything; 400 simulated days |
| Broken numbers test | -5 / 1e9 / 0, XP NaN | kept | -3 | NaN | 1e15 | -500 | NaN | fitness -50, days NaN, tickets -3, fans 1e15 |
| Reset to defaults | removes every key in sections 1 and 2 (not dev or layout settings), then reloads |
