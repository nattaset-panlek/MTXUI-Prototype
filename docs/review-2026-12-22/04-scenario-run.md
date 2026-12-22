# 04 - Scenario run (play-through as a player), 2026-12-22

Prototype: `http://localhost:8765` (MTX Controller Flow, local, not yet in MTX Mockup Working Flow).
Method: built-in browser, keyboard events (`keydown` / `keyup` on `document`), real mouse hover / click where needed, holds of about 2 s.
Gameplay itself was not played. Fights were pushed through Match Found, Standby, Statistics, Match Result and the load screens.
No product file was changed. Before the run, localStorage was backed up (66 keys). It was cleared for a first-run test and restored after the run, so the user's saved state is back as it was.

Related reports in this folder: `03-input-consistency-audit.md` (input rules), `05-player-data-inventory.md` (every saved key). This file cross-references them and does not repeat their key tables.

---

## 1. Summary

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

## 2. Coverage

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

## 3. Issues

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

### 3.2 Main menu and Quick Fight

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

### 3.3 Fights, results, progression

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

### 3.4 Career, Mastery, Management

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

### 3.5 Data shown differently on different screens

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

### 3.6 Tournament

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

### 3.7 Options, Settings, Friends, Notifications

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

## 4. Locked or unreachable systems (data not connected)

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

## 5. Recommendations, in priority order

1. Add one fight-result value (Dev selectable) and drive every post-fight screen from it (G-01, G-04, G-07, D-01).
2. Write one input rule for hold vs tap and apply it to the 16 cases in H-01. Show holds the same way everywhere.
3. Hint bars: one place per key, hide the base bar under modals, and show every working key (F-07, F-11, H-02, H-03, H-04, M-08).
4. Use one wallet and one player-profile component on every screen (D-01, D-02).
5. Fix the wrong-object bugs: the tournament overview (T-01), buying without enough credit (T-02) and the opponent tag (G-02).
6. First run: save country and gender per slot, give new fighters a fresh record, focus Cancel by default in Remove, and add a Thai-capable name rule (F-08 to F-14).
7. Fix the asset paths: `mtx/img/bg-gym.webp` and `mtx/img/tex-scratch.webp` should be under `mtx/assets/img/`, and add `match-found.webm`.
