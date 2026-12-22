# After-match flow review (Match Result, Fighter Progression, Sponsor card, Quests, Style Level Unlocked)

Date: 2026-12-22. Read-only review of the code; no product file was changed. The browser was not used, because another agent owns it. The logic was checked by reading the code and by running small node scripts on the data files (`mgmt-cards.js`, `random-events.js`, `player-data.js`, `quests-phranakorn.js`).

Paths are relative to `mtx-controller-flow/`. "MR" means `mtx/js/components/match-result.js`.

## 0. Flow map, as the code runs it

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

## 1. Summary table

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

## 2. Data errors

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

### D2. Win or loss is decided after the Match Result. High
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

### D3. The XP shown is not the XP given, so level ups on screen and in the save differ. High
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

### D4. Manager and Sponsor rows are hard-coded. High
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

### D5. Sponsor benefits count in the XP while the contract is Inactive. Medium
- Code: the Sponsor row is always in PROG (MR:20, 24, 26). The overlay shows the card as `inactive` when `pending` (MR:431). When it is not all complete (Sample progress), the card stays Inactive, yet "Vogue & Victory +25 %" is still added.
- The comment at MR:403 says "its benefits count in that XP". That is true only when the challenges are done.
- Recommendation: add the Sponsor row only when the contract is active, or when `S.sp.all` became true in this match. Otherwise show it as "Inactive, 0 XP".

### D6. Reopening the card with Y after the sequence shows old data. Medium
- Code: `spoOpen(false)` (MR:431-434) draws `progress: d.from` and `state: inactive` when pending. The rows use `r.from`. Nothing stores the values after the sequence.
- Repro: Dev > Sponsor card "Sample, all complete". Let the auto sequence finish (the card turns Active). Press Y.
- Result: the card is Inactive again, with the before-fight counts, for example Win 1/2.
- Recommendation: after the sequence, open the static card with `to` values, and with `state: "active"` when `S.sp.all`.

### D7. Sponsor gains on screen differ from what is saved. Medium
- Code: MR:407 uses fixed gains (Fanbase +140, Damage +96, Any Part Strike +24, Knockdown +1). The comment at MR:406 says "The store is not written".
- What is saved: `screen-manager.js:262-272` writes later with random values (fans 250 to 600, strikes 10 to 24, other types 25 to 60 % of the target). This happens only in career Rank mode.
- More problems:
  - `/Knockdown/i` (MR:408) also matches "Win the match with no more than (Times) knockdowns". That is a limit, not a counter, so it gets +1.
  - Win Streak is +1 even when the save resets the streak.
- Recommendation:
  - Use one function, for example `MTX_MGMT.applyFight(result)`, that returns `{from, to}` per challenge.
  - Show those values in MR, then write the same values.

### D8. Quests panel and list use different Style Levels. Medium
- Code:
  - MR:285 takes the level from `MTX_PLAYER.styleOf(...)`. The default is 1 (`player.js:46`), so the panel shows "01" and "Rank up to Style Level 02".
  - The list is always tier 3 (`QTIER = 3`, MR:51), the quests that lead to Level 03.
  - Style Level Unlocked shows 02 to 03 (MR:502).
- Also, the panel needs 15 quests (the length of tier 3), but `player.js CONFIG.styleTargets` is 6 per level.
- Recommendation: use the player's style level as the tier (`QTIER = lv + 1`, or the Quests screen's own rule), or set the player to that level in the scenario. Use one source for the target count.

### D9. Event "Coaching License Lapsed" is missing from the data. Medium
- Code: MR:23 shows E -8 %, 1 day. It is not in `mtx/js/data/random-events.js`. The node check found every other event row with the right % for its stat. Isolation Retreat, Court the Press, Overhaul the Coaching Staff, Returning Member, Olympic Federation Partnership, Head Trainer Poached and Social Media Feud are all correct.
- Recommendation: replace it with a real event that has an EXP debuff, or add it to the data.

### D10. Row XP is typed in by hand. Medium
- Code: MR:20-27 types the XP per row. The node check shows `round(Aftermatch x %)` matches every row today. But AFTER (MR:31) is a separate constant: change it, and every row is wrong, while the "Bonus %" box still shows the same %.
- Recommendation: compute `xp = Math.round(AFTER[t] * p / 100)` when the rows are built.

### D11. Total is off by rounding. Low
- E: Total 1,839 vs 1,170 x 1.57 = 1,836.9.
- S: 878 vs 877.5.
- R: 852 vs 852.
- Fine for a prototype. Write down the rule (round per row, or round the total) for the backend.

### D12. Bonus and Total clamp at 0. Low
- Code: MR:212 `Math.max(0, sum %)`, MR:213 `Math.max(0, sum XP)`, MR:94 `Math.max(0, ...)`.
- A net debuff stat shows "+0 %" while the rows show negatives. The XP lost inside the level is never applied, but `player.js:160` would allow it.
- Recommendation: show a signed value (for example -12 %), and decide whether a net loss is allowed.

### D13. Style name spelled three ways. Low
- "Phra nakorn" (MR:508, "as in Figma", handoff:158).
- "Phranakhon" (MR:295 fallback, `player.js:46` id `phranakhon`).
- `quests-phranakorn.js` / `MTX_QUEST_DATA.phranakorn`.
- Recommendation: pick one display name and read it from the Tactical style data in both places.

### D14. Rank page values are fixed. Low
- Code: MR:14 uses RANK.from 640 and +17. The player's RP is 612 (`player.js:49`), and MR:95 adds 17 to it. So the page shows 640 to 657 while the save goes 612 to 629. RP is added on any result (see D2).

### D15. Quest completions and Style Level up are not saved. Low (prototype)
- MR never calls `MTX_PLAYER.addQuestDone` or `setStyle`. After "Style Level Unlocked", Tactical and Quests still show the old level.
- This is part of the "systems are not connected yet" gap. A dev toggle "apply to save" would let the testers reach unlocks.

---

## 3. UX problems

### U1. Y in the first 0.45 s of Fighter Progression stops the auto play. High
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

### U2. A in the first 0.45 s skips the sponsor sequence without showing it. Medium
- Code: `skip()` calls `prSkip()` (MR:247). `clearTimers()` clears the pending `spoOpen(true)`, and E finishes at once.
- The challenge progress of this match is never shown. Back to this page later replays it instantly, without the card.
- Recommendation: when skipping before the sequence, open the card in its end state (`spoSkip`) first, or keep the sequence out of `timers`.

### U3. Mashing A skips every page and exits. Continue has no lock. Medium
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

### U4. Skip works differently per page. Medium
- Code:
  - Fighter Progression: one A finishes **one stat** (MR:247-249), so 3 presses.
  - Quests: one A finishes **all** quests (MR:384).
  - Rank: one press finishes the page.
  - The header comment (MR:12) says "Quests = one quest".
- Recommendation: one rule for every page. Skip should finish the page, as on Simulate Day Result. Then fix the comment.

### U5. "Y Flip" is shown during the auto sequence, but Y does nothing there. Medium
- Code: the hints patch (MR:65) sets `y: "Flip"` whenever `S.spo`. `spoInput` returns on Y while `o.seq` (MR:472).
- Recommendation: `y: S.spo.seq ? null : "Flip"`.

### U6. On the static card, A closes it but is not shown. Low
- Code: MR:65 sets `a: null` when not seq, and MR:474 closes on A. Both A and B close it, and only B is shown. This is fine, but say it in `hints.js` note, or show "A Close" and leave B as the only Close.

### U7. Hint bar repeats the key drawn on the page (Rank page). Low
- Code: the drawn CTA `cta("Skip")` (MR:117) has the A glyph and "Skip" (later "Next" or "Continue"). The hint bar shows "A Skip" too (MR:65, `hints.js:73`). The CSS hides the CTA on Progression, Quests and Style Level Unlocked (`match-result.css:77, 234, 328`), so only the **Rank** page shows both.
- This is the same kind of repeat as Q / E on a tab bar plus Q / E in the hint bar.
- Recommendation: on Rank, drop A from the hint bar (`patch: { a: null }`), or hide the CTA as on the other pages.

### U8. Scrolling is not hinted, and the list fights the player's scroll. Low
- Up / Down scroll the buff table and the quest list (MR:550-551), but the hint bar never shows it.
- While rows come in, `prReveal` (MR:259) and `prLayout` (`scrollTop = 0` at each phase, MR:200) move the list. A manual scroll during the animation is undone.
- Recommendation: show "Up/Down Scroll" when the scrollbar is visible. Pause auto scroll for a few seconds after a manual scroll.

### U9. The first row's numbers jump with no count-up. Low
- Code: `tween` (MR:74) uses `from = el._v ?? to`. `prSet` never seeds `_v` on the tag or the Total cells, so the first row (Aftermatch +1,170, the biggest one) jumps, and only the later rows count.
- Recommendation: in `prPhase`, seed `_v` with `B.from` on the tag and with 0 on the Total cells, as `startRp` does (MR:137).

### U10. B on Fighter Progression does nothing and gives no feedback. Low
- `canBack` is false (MR:67) and the hint is hidden, so this is correct. A press still gives no feedback. Optional: a small rumble or nothing. It is fine as is.

### U11. Stale comments. Low
- MR:12 says "LB / RB move between pages". There is no LB / RB code.
- `app.js:394` says "A / LT / RT".
- Fix them so the other team is not misled.

---

## 4. Edge cases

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

## 5. UI text rules

- No "·" in shown UI text. Found only in a CSS comment (`match-result.css:1`), which is fine.
- No currency symbols: none.
- Progress bars: the E / S / R bars, the Rank bar and the quest row bars are in the Figma design, so they are fine.
- **Brackets in labels (T1, Low):**
  - The sponsor card rows show the raw challenge names from `mgmt-cards.js`: "Win (Match)", "Win Streak (Streak)", "Any Part Strike (Hit)", "Dealt Significant Strike (Critical) (Hit)", and the unfilled placeholder "Win the match with no more than [Value] damage taken.".
  - Quest objectives: "Land 65 Hooks (left or right) ...", "Land Jorakhe Fad Hang (DSM) 8 times", "Break 12 of your opponent's armor parts (head, body or leg)".
  - Recommendation: a display-name map in `mgmt-card.js` (for example "Match Wins", "Win Streak", "Strikes Landed") and new objective wording.

---

## 6. Recommendations, in priority order

1. Pass a real fight result (win, loss or draw, plus stats) into `MTX_MATCH_RESULT.play`. Decide it before Statistics, and drive the XP, sponsor gains, RP and the save from it (D2, D7).
2. Build the progression rows from the player's state: the current XP and need from `MTX_PLAYER`, and the Manager, Sponsor and Event buffs from the stored cards and events. Compute row XP from Aftermatch x % (D3, D4, D5, D9, D10).
3. Fix the level up logic: decide it on the net total, support several level ups, and respect max level (D1, E1, E3).
4. Fix the sponsor card states: guard Y and A before the sequence, show the after values on reopen, and hide "Y Flip" during the sequence (U1, U2, D6, U5).
5. Use one Skip rule, and lock input after `pageDone`. Consider a hold for the final Continue (U3, U4).
6. Add a Dev "Match Result data" panel to edit each stat (level, XP, need), the manager and sponsor, the challenge progress, the quest progress, the Style Level and the result. Add an "apply to save" toggle, so the testers can reach each unlock without connected systems (D15, E5).
7. Small fixes: seed the count-up start values, show the scroll hint, rename the style in one place, remove brackets from labels, and update the stale comments (U7 to U11, D13, T1).
