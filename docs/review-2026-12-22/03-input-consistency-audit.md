# 03 Input consistency audit (code review, 2026-12-22)

Scope: `mtx/js/app.js`, `mtx/js/screens/*.js`, `mtx/js/components/*.js`, `mtx/js/sim-events.js`, `mtx/js/data/hints.js`, `index.html` (static hint bars and page glyphs), and the docs `HINT-BAR-ORDER.md`, `HINTS.md`, `cta-rework.md`, `pc-hintbar-hide.md`. `*.bak` files were skipped.

Method: I only read the code. I did not run anything in the browser, because another agent owns it. Every item is something the code says. Items marked **(verify)** follow from the code path, but a quick check in the browser should confirm them before anyone fixes them. Line numbers are from 2026-12-22.

Severity:
- **High**: the player can lose progress or money, an action fires without the input it asks for, or the shown key is wrong.
- **Medium**: the same action feels different from one screen to the next, or a hint is wrong or duplicated in a way players will notice.
- **Low**: cosmetic issues, naming, dead data or docs.

---

## 0. How input reaches a screen (needed to read the findings)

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

## 1. The same kind of action with a different input in different places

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

### 1.2 Spend currency or points (buy, unlock)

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

### 1.3 Choose / select (commit a choice that changes the run)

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

### 1.4 Save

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

### 1.5 Start (match / tournament / bracket step)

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

### 1.6 Ready / Unready

| Screen | Input | File:line |
|---|---|---|
| Custom Lobby waiting room, Ready | **tap A** on your own card; a mouse click on the ring is blocked on purpose | `screens/screen-lobby.js:675-680`, `:801` |
| Custom Lobby Standby (just before the fight), Ready | **hold A 900 ms**; a mouse press-and-hold on the ring works | `screens/screen-lobby.js:578`, `:760-761` |
| Custom Lobby Unready | tap A **or** tap B | `screens/screen-lobby.js:660` |
| Tournament waiting room, Ready | **tap X (toggle)**, page shows "X Ready up" | `screens/screen-tournament.js:400`, `:277` |

**Medium.** One concept uses three inputs (tap A, hold A, tap X) and works with the mouse in one place but not the other. Recommendation: **Ready = tap A on your own card. Unready = tap A again (toggle).** B should not Unready, because B means leave. Mouse click on the card or ring = the same toggle. Drop the Standby hold: readiness is easy to undo, so a hold is not needed.

### 1.7 Leave / Back with or without a confirm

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

### 1.8 Delete / remove / reset / kick (destructive)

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

### 1.9 Decline an offer

| Screen | Input | File:line |
|---|---|---|
| Offer page (Manager / Sponsor) | B, then a dialog tap | `components/offer-page.js:253-266` |
| Event popup | B, then a dialog tap. The X hold-to-decline is still wired, but `DECLINE_BTN = {}` is empty, so it never runs | `sim-events.js:61`, `:124-130`, `:655-666` |
| Offer page X | **hold X = Reroll** (manager perk) | `components/offer-page.js:109-122` |

**Low**, plus dead code. The comments at `sim-events.js:2-5`, `:124` and `:655` still describe "hold X to decline". Recommendation: delete `declineHold` and its pad and keyboard release lines (`app.js:567`, `:570`, `:787`), and fix the comments.

### 1.10 Flip a card

| Screen | Input | File:line |
|---|---|---|
| Management | **Y** | `index.html:760` (`data-y="fn:flipCard"`), `hints.js` `management.flip` |
| Collection | **A** (Y = Compare) | `hints.js` `collection`, `index.html:914` (`data-y="fn:compareCard"`) |
| Collection group | **Y** | `hints.js` `collection.group` |
| Offer page | **Y** | `hints.js` `offer.card` |
| Mouse, anywhere a card flips | right click (otherwise right click = B) | `app.js:632-634` |

**Medium.** The same card flips on Y in three places and on A in Collection. Recommendation: **Flip = Y everywhere.** Collection A = Compare (or open), or move Compare to X.

### 1.11 Cancel match search

| Where | Input | File:line |
|---|---|---|
| Locked find on the mode card | **tap A or B cancels at once** | `app.js:401`, hint `modeCard.finding` `"b+a"` |
| Leaving / switching while finding | dialog (three different titles, see 1.7) | `app.js:169`, `:306`, `screens/screen-main.js:54` |

**High.** A tap of **A** cancels the queue. A is the confirm key: players who mash A while waiting will drop their search. The hint "b+a" draws both glyphs as a pair, which reads as "press B and A together". Recommendation: only B cancels, and the hint is `b: "Cancel search"`.

---

## 2. Duplicate key hints, dead hints and glyphs without a handler

### 2.1 A hint bar key that is also drawn on the page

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

### 2.2 Hint bar keys that do nothing, or that name the wrong action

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

### 2.3 Keys that work but have no hint, or code that never runs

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

### 2.4 Page glyphs that look clickable but are not

The Q/E arrows in tab strips (`index.html:594`, `717`, `805`, `862`, `895`, `922`, and `tabsHtml` in Loadout and Profile Content) are bare `.glyph`. They are not in `HINT_SEL` (`app.js:602`), so clicking them does nothing. The duplicate hint bar item is the only clickable form of that key. The pack "B Back" (`.hint-inline`, `index.html:641`) also looks like a hint but is not clickable. The skill and loadout card "B Close" is clickable, because node-detail has its own handler (`screen-skilltree.js:977`, `screen-loadout.js:931`). **Low.** Recommendation: add `.glyph[data-btn]` inside `.lb-tabs, .tl-tabs, .col-tabs, .md-pages, .md-rounds, .attr__tabs, .tl-inv__rail` and `.hint-inline` to `HINT_SEL`, so a page glyph and its hint behave the same.

---

## 3. Keyboard vs pad mismatches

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

## 4. Mouse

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

## 5. Proposed single rule set

### 5.1 Tap vs hold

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

### 5.2 Key roles (pad / keyboard)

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

### 5.3 Hint bar rules (add to `HINT-BAR-ORDER.md`)

1. **One key, one place.** If the page draws a key (tab arrows, CTA glyph, card keys, row arrows), the hint bar leaves it out. The CTA is the hint.
2. **Every hint does something now.** If the action is locked, the hint stays with `off: true` (rule 5 already in the doc). If the key has no handler, the hint is removed. Combo hints are only for real pairs (Q/E, Z/C, ◄ ►), never for two separate keys (`b+a`).
3. **Same word for the same action** across screens: Back / Close / Leave; Select (not Choose); Reset (not Restore); Tabs / Page / Round named after what the tabs hold.
4. **The label names the input** when it is a hold: "Start (Hold)", "Choose (Hold)". The quick-tap toast uses the same key glyph as the bar.
5. **Hidden working keys are allowed only for aliases** (keyboard Enter for Space, R for Menu Save). Any destructive key must be shown.
6. **The data is the truth.** Every runtime bar is built from an id in `hints.js` with `patch`, not from an inline list. `HINTS.md` is rebuilt after each change. Remove `ls: "Move"` from the data, or stop filtering it in `hint-bar.js:52`, so the two match.
7. **Clickable = looks clickable.** Anything that presses a key on click (hints, page glyphs, CTAs) gets the same cursor and mouse hover. Anything that is display only gets `cursor: default`.

---

## 6. Fix list in priority order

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
