# MTX prototype: frontend AI handoff, 30 Nov to 15 Dec 2026

Audience: a new frontend AI agent that continues building the MTX game UI prototype.
Baseline: commit `04b400c` (27 Nov 2026, the "30/11 version"). Compared against the working tree on 2026-12-15 (late).
Every claim here was checked against the code. Where an older doc disagrees with the code, the code wins and the
disagreement is listed in the appendix.

---

## 1. Purpose and how to run

### 1.1 What this is
- A vanilla JS + HTML + CSS prototype of the MTX game menus, built to hand over to the Unreal team.
- Repo: `C:\Personal\Figma FlowUX Prototype\Figma FlowUX Prototype\mtx-controller-flow` (git).
- Stage: fixed 1920 x 1080 (`#stage`), scaled to fit the window. Dev > Design > Ratio also offers 21:9 (2520 wide).
- Figma source of truth: file `eKm2meOcqHG0cFBt4eoWQr`, page Prototype `387:41901`. Most code comments name the Figma node they follow.

### 1.2 Run and navigate
- Served at http://localhost:8765 by `tools/bake-server.mjs` (launch config `mtx` in `../.claude/launch.json`).
- One server only, shared by every session. If 8765 is up, attach with `preview_start {name: "mtx-attach"}`. Never start a second server on another port.
- Screens are `section.screen[data-screen]` in `index.html`: `main`, `charselect`, `career`, `mastery`, `tactical`, `skilltree`, `quests`, `store`, `pack`, `rewards`, `attributes`, `management` (alias `simulation`), `leaderboard`, `matchdetail`, `history`, `collection`, `media`.
- Navigate: `MTX.show("quests")` in the console, or a deep link `#screen=skilltree&style=phranakhon&open=<nodeId>`.
- Overlays are not screens. Open them through their global:

| Overlay | Open | File |
|---|---|---|
| Profile / Inventory / Loadout / Customize tabs | `MTX_LOADOUT.open()` | `screens/screen-loadout.js` (+ `screen-profile-layout.js`, `screen-loadout-inventory.js`, `screen-customize-redesign.js`) |
| Customize Character | `MTX_CUSTOMIZE.openCharacter({ onDone, onCancel })` | `screens/screen-customize-redesign.js` |
| Manage content | `MTX_PROFILE_CONTENT.open(tab, onBack)` | `screens/screen-profile-content.js` |
| Custom Lobby | `MTX_CLOBBY.open()` | `screens/screen-lobby.js` |
| Tournament | `MTX_TOUR` | `screens/screen-tournament.js` |
| Friends / Options / Settings | `MTX_FRIENDS` / `MTX_OPTIONS` / `MTX_SETTINGS` | `screen-friends.js`, `screen-options.js`, `screen-settings.js` |
| Simulate Day popups | `MTX_SIM_EVENTS` via `screen-manager.js` | `sim-events.js` |

- Dev tools: backtick key, or the Dev chip at the top. `H` hides HUD and tools. The action log replaces toasts (`MTX.api.toast` writes to the log, not the stage).

### 1.3 Cache rule: bump `?v=` on every changed asset
- Every `<script>` and `<link>` in `index.html` carries a `?v=` tag (about 120 of them), e.g. `skill-frame.js?v=sf2-equip1-pnmask1-skill-icons1-pkart1-spe1-std1-fr1-slot1`.
- When you change a JS, CSS or image file that `index.html` loads, append a short new suffix to its `?v=` in `index.html`. Without it the browser keeps the old file and your change looks broken.
- Images referenced from JS use their own `?v=` in the path (e.g. manager art `MGR_001.webp?v=v4`). Bump it there when the art changes.

### 1.4 Working rules
- Edit in place. Keep ids, classes and existing structure; no full rebuilds.
- Before changing a background, read `docs/BACKGROUND-RULES.md` (copy the Figma `screen__bg` stack exactly).
- Hint labels live in `mtx/js/data/hints.js`. After editing it run `node tools/build-hints-doc.mjs` to refresh `docs/HINTS.md` (it is stale now, see appendix).
- Older `.bak` files (`mtx/js/screens/.screen-*.bak`, `.index*.bak`) are backups. Do not load or edit them.

---

## 2. What changed since 30/11

Commits: `0c81be1` (1 Dec), `377c193` (2 Dec), `277a0f4` (8 Dec), `9624840` and `102b83e` (9 Dec), `28aee67` (11 Dec), `6053b3d` (14 Dec), plus uncommitted work of 15 Dec (marked "15 Dec, uncommitted"; `git diff HEAD --stat` = 29 files on 2026-12-15 late).
About 88 code files changed in `mtx/` and `index.html`; `transitions/` and `tools/` hold reference studies and build scripts.

### 2.1 Simulate Day, Management, Collection

| Feature | What changed | Key files |
|---|---|---|
| Offer page (Manager / Sponsor) | New Choose page with 3 cards, replaces the old popups. Hold A 1000 ms on a card = choose (the hold is the confirm, no dialog). Y flips. B / Esc / click on the hint = Decline dialog. X does nothing unless a manager perk gives it a job. Empty state = B Continue. | `components/offer-page.js`, `sim-events.js` |
| Reroll manager perk (15 Dec, uncommitted) | Hired manager Talungtung Sahua (`MGR_10`, Business Planner, buff line "A chance to reroll the sponsor proposal (Once per encounter)"): on the Sponsor page, hold X 1000 ms = the selected card becomes another random sponsor (diagonal wipe, not a flip). Hint "Reroll (Hold) 1/1", then 0/1 greyed (`off`); a quick tap toasts "Hold to reroll", a try at 0/1 toasts "Reroll already used this encounter". Uses reset every encounter (each `page.open`). Only this one perk is built: `PERKS` has one entry; the 7 other manager "*" special effects are not (section 12.3). | `offer-page.js` `PERKS`, `perksOf`, `doReroll`; `sim-events.js` `managerId`, `cancelReroll`; `screens.css` "Manager perk Reroll" |
| Random Event | Generator per user spec: Nothing, Raul special (EVN_1-3), Bad Day, Pool Shortage, Burned Out (EVN_5), Normal hand. 5 screen layouts. Forced choice: no Back. | `random-event-gen.js`, `sim-events.js`, `data/random-events.js` |
| Event card | One style only: Silver Flip, 430 x 601, Y or right click flips. | `components/event-card.js` |
| Event hints | Interview, Social post, Random Event: A label is "Answer (Hold)". Y Details is off (`DETAIL = []`). | `data/hints.js` |
| Simulate Day Result | New result overlay after every choice, counts values into a Player Hub copy (with a Fans cell). A skips, then Continue. | `components/sim-result.js`, `index.html #modalSimResult` |
| Card details table | Shared table for the Y details view (code kept, view switched off). | `components/compare-table.js` |
| Management cards | One renderer for every Manager / Sponsor card (front / back, Tier 1-5, sponsor inactive / active). 112 managers, 16 sponsors. Manager art MGR_001-112 (v4 set, 14 Dec). | `components/mgmt-card.js`, `data/mgmt-cards.js` |
| Management screen | Layout from Figma `1082:84024`. Bar = B Back + LS Move; Y Flip shows under the focused card. | `screens/screen-manager.js` |
| Collection | Random Event tab shows every card; collected = Silver Flip, else locked "???" face. | `screen-manager.js` |
| Calendar | Past days use the brush cross `day-cross-brush.svg` (allowed exception, see section 8). | `screen-manager.js`, `screens.css` |
| Media | Only posts and Fans. "Followers" renamed "Fans" everywhere. | `screens/screen-media.js` |
| Decline | Declining a Manager / Sponsor offer advances the day. | `sim-events.js` |

### 2.2 Input, hint bar, dialog

| Feature | What changed | Key files |
|---|---|---|
| Hint data | Every bar label moved to data: `MTX_HINTS[id]`. Bars built from an id get `data-hint-set`. | `data/hints.js`, `components/hint-bar.js` |
| Platform preset | PC / Console preset, feature list, wording, `PC_HIDE` list. | `data/platform.js`, `base.css` |
| Right click = B | On every screen; over a flippable card it flips instead. | `app.js` contextmenu |
| Clickable hints | A hint click presses its key (pointerdown / pointerup, so holds work). Hover ring on PC + mouse. Combo hints (LT+RT) are display only. | `app.js` `HINT_KEY`, `components.css` |
| Single dialog | `MTX_UI.dialog` is the only popup. Black `MTX_UI.modal` removed. Mouse-opened dialogs hide their key hints until a key is pressed. | `components/dialog.js`, `dialog.css` |
| CTA pill | Every `.btn-cta` follows Figma "Accept Button / 06 Pill" (5 styles, scratch texture). | `components.css` block "CTA rework 2026-12-04", `docs/cta-rework.md` |
| Social bar keys | Friends / Options glyphs hidden on PC keyboard / mouse; shown on pad and Console. | `screens.css` |
| Scrollbar | Figma `MTX / Scrollbar 719:78179` look; hides itself when content does not overflow. | `components/scrollbar.js` |

### 2.3 Loadout, Skill tree, Style Hub, Quests

| Feature | What changed | Key files |
|---|---|---|
| Loadout hub | Layout from Figma `1174:118308`: 4 clusters (Special, Decisive, Signature, Perk) in one row, grid strip below. Levels group, slots, grid. | `screens/screen-loadout.js`, `loadout.css` |
| Skill panel | Browsing the grid shows no card. A opens the card, A again equips, B closes. No moving while the card is open. | `screen-loadout.js` `handle` |
| Swap | A skill equipped in another slot reads "Swap" (card CTA and A hint). | `screen-loadout.js` `equipLabel` |
| Styles | Z / C (pad LT / RT) browses every style. Locked style = same layout, all slots empty and dimmed, only B, Z / C and tab keys work. | `screen-loadout.js` |
| Presets | 3 presets per style, kept across reloads. Y opens a "Preset N" dropdown (Up / Down, A select, B cancel). The preset box now fits its label (`.tl-pre__btn` `width: max-content`, was min-width 196) and sits at `z-index: 60` with `isolation: isolate`, above every hub, grid and card layer (15 Dec, uncommitted). | `screen-loadout.js` `banks`, `preOpen`, `loadout.css` `.tl-pre` |
| Owned tier chip (15 Dec, uncommitted) | Grid cells show what you own against the max, numbers only, above the name bar: Decisive family "Tier 2/3" (`famTop` / family tier count), Perk "Lv 2/3" (`own` / 3). Special and Signature cells and locked perks get no chip. | `screen-loadout.js` `tierChip`, `loadout.css` `.tl-cell__tier` |
| Mouse | Hover picks without scrolling, click pins the card, right click goes up one level. Q / E hints hidden in mouse mode. Mouse skips the group step (15 Dec, uncommitted): hovering a slot of any group picks it, clicking a slot opens its skill grid at once. | `screen-loadout.js` |
| Inventory tab | Rail of sub categories + 6 x 4 grid + detail. Double click (or A) on Customize Ticket opens Customize Character. Owned counts are mock. | `screens/screen-loadout-inventory.js`, `loadout-inventory.css` |
| Skill Slot (15 Dec, uncommitted) | One data-driven component for every skill slot: `MTX_SKILL_FRAME.slot({ styleId, id, frameType, tier, ... })` reads the skill record by id (frameType + icon) from `MTX_SKILLS`. Frame types Decisive, Special, Signature (own ring colour) and Perk (3 tier frames Lv 1-3, with per-level art where it exists), all drawn in one 144 icon box, so one `size` gives equal slots on every screen. Replaces per-screen `html({ type, icon })` calls and the old `skillIcons` / `perkArt` API (both removed). Details in section 3.1. | `components/skill-frame.js`, `skill-frame.css`, `docs/SKILL-FRAME-STANDARD.md`, data from `tools/skilltree/build-v6.mjs` |
| Skill art (15 Dec, uncommitted) | Decisive and Special art is white-only SVG (art only, 144 viewBox; the code draws base, ring and shade). Perk art per level for `pn_trip`, `pn_cc`, `pn_flaw` (`mtx/assets/img/perk/<id>-lv<N>.webp`, 9 files). Other perks use the mock `loadout/pf2-icon-N.svg` by perk order. | `mtx/assets/svg/skill/phranakhon/`, `mtx/assets/img/perk/` |
| Special Move icons (15 Dec, uncommitted) | 7 Phra Nakorn Special icons in `mtx/assets/svg/skill/phranakhon/special/`. 4 are mapped to tree nodes in `build-v6.mjs` `PN_SPECIAL_ART`: `pn28_spe1` flying-knee-l, `pn35_spe2` spin-elbow-r, `pn53_spe3` superman-punch, `pn64_spe4` tornado-kick. 3 are SVG only, no node: question-mark-kick-r, spin-punch-r, axe-kick-r. The repo CSV has 4 Special Moves; a newer sheet has 7 (decision pending, section 12.1). | `tools/skilltree/build-v6.mjs`, `tools/skilltree/source/SkillTree_PhraNakorn.csv` |
| Decisive names (15 Dec, uncommitted) | Repo CSV renamed the Phra Nakorn DSM rows: granted DSM "Bata Loob Pak" (was "Tier Initial"), family Mon Yan Lak is now Naka Bid Hang, Jorakhe Fad Hang is now Pak Look Toi; Salab Fan Pla unchanged. Family ids stay `monyanlak`, `salabfanpla`, `jorakhefadhang`, so code that keys on them still works. | `SkillTree_PhraNakorn.csv`, `skills.json` |
| Equip overlay | Equip on an owned skill opens a slot picker over the Skill tree and stays there. Y Compare, RS switch panel. | `components/equip-overlay.js`, `equip-overlay.css` |
| Skill tree | Disabled nodes when short of points (red flash on try). Astral Silk ribbon look as an option. Skill video side panel without drawer background. | `screen-skilltree.js`, `components/skilltree-silk.js`, `node-detail.*` |
| Style Hub / Rewards | Locked reward cards and tabs stay visible but focus skips them (Dev toggle). Rewards lock per Style Level group. | `app.js` `MTX_NAV_LOCK`, `screen-rewards.js`, `screen-store.js` |
| Quests | Figma `977:75714`. Level tabs 01-05 (Q / E), tab 05 = Maxed card. Locked tab readable. 15 Dec wording (uncommitted): locked = "Locked" + "Rank up from Style Level NN to unlock."; max = "Mastered", kicker "You have completed all {Style} Tactical Style trials.", note "You have mastered the {Style} Style." (full list in section 4.3 Quests). | `screens/screen-quests.js`, `data/quests-phranakorn.js`, `index.html` `mqLockNote` |

### 2.4 Customize and Profile

| Feature | What changed | Key files |
|---|---|---|
| Customize Character | New, from Figma section `1296:157488`: Preset, Country, Head, Eyes, Hair, Body. Opened by Create Character. Integer sliders, no Randomize, Tattoo "Area", Facial Hair as slots, Ankle category (placeholder icon). Camera zooms per page. | `screens/screen-customize-redesign.js`, `customize.css` |
| Profile Customize | 4th tab of the Profile overlay: Gloves, Shorts, Prajied, Mongkol, Tattoos, Ankle. | same files |
| Profile tab | Container layout: Identity block fixed at top, free-placed L 190 / S 90 blocks on a 100 px grid, bottom slot picker card row. | `screens/screen-profile-layout.js`, `profile-layout.css` |
| Manage content | Tabs Name card, Achievements, Belts, Walkout, Background, Stickers. Sticker size 50-200 % and rotate 15 degree steps. | `screens/screen-profile-content.js`, `profile-content.css` |
| Fighter on Profile | Shared character (2D / 3D / video per Dev mode) on the Profile page. | `components/character3d.js` |

### 2.5 Store, Main menu, records, other

| Feature | What changed | Key files |
|---|---|---|
| Store | Store and MTX Credit tabs redesigned (Figma `1198:170363`). Currency renamed MTX Credit. Real money "4.99 USD". | `screen-store.js`, `store-redesign.css` |
| Mode card art | Art layer on focused cards in Main and Ultimate Fight; Quick card pages Beat Up / Training / Tutorial. | `mode-card-art.css`, `screen-main.js`, `screen-career.js` |
| Now Playing | Social bar music player: song change slides open, collapses after a hold. Triggered only by the Dev "Now Playing" chip today. | `components/now-playing.js`, `now-playing.css` |
| Currency wallet | Right aligned. Wallet style "Minimal Blocks" default; currency icons default "original" (15 Dec). | `hud-style.js` |
| Match History / Leaderboard | Started toward Figma `960:140381`, `969:76389`, `969:76980` (venue art rows, Standing card, RP ranking). Not final. | `screen-history.js`, `screen-leaderboard.js`, `docs/feedback-2026-12-11.md` |
| Lobby | Ready moved from X to A on your own card; hints follow the focused slot; LS Select removed. | `screens/screen-lobby.js` |
| Focus ring layering (15 Dec, uncommitted) | `.focus-ring` and tree node focus rings now sit at `z-index:-1` inside an isolated stacking context. | `base.css`, `screens.css` |
| Transitions library | Reference studies (brush, dab, logo slam, slab glitch, TR07 hand wrap, VFX block break / hit). Not wired into the game. | `transitions/` |
| Tools | `build-mgmt-cards.mjs`, `build_random_events.mjs`, `build-hints-doc.mjs`, `build-standalone-demo.mjs`, skill tree `build-v6.mjs`. | `tools/` |
| Perk art source (asset note) | 9 Phranakhon perk icon PNGs (3 perks x Lv 1-3) were exported outside the repo, to `C:\Users\Pc\Downloads\New\MTK_Phranakhon_perks(14DEC26)_export\` (`perk_01..03_<Thai name>_lv1..3.png`; the original zip folder sits next to it). The repo uses converted copies `mtx/assets/img/perk/{pn_trip,pn_cc,pn_flaw}-lv1..3.webp`. Which PNG maps to which perk id was not checked. | outside the repo |

---

## 3. Reusable components: MUST reuse, do not rebuild

**Rule: before making any new UI piece, search `mtx/js/components/` and this table first. If something close exists,
extend it with an option. Never duplicate a component, its CSS or its hint logic inside a screen.**
`GLOBAL-COMPONENTS.md` (repo root) has older notes for the hint bar, item card, visual keyboard and node detail.

| Component | Global / API | File | Renders | Options / props | Used by |
|---|---|---|---|---|---|
| Dialog (the only popup) | `MTX_UI.dialog.open(o)`, `.close()`, `.input(a)`, `.release(a)`, `.isOpen()` | `components/dialog.js`, `css/dialog.css` | Light top (title, body), dark foot with Secondary left / Primary right, keys under the panel, page blur | `title, body, primary, secondary, secondaryKey="b", onPrimary, onSecondary, onClose, hold: ms, holdLabel, closeHint`; label may be `{ html }`. Primary only = one wide button. Dialogs stack. | app, charselect, customize, loadout, lobby, main, profile layout, rewards, settings, skill tree, store, tournament, sim-events, offer page |
| Hint bar | `MTX_UI.hintBar(data, opts)`, `hintItems`, `hintItem`, `hintSet`, `syncFocusHints`, `renderHintBars`, `markPcHide`, `hintAudit()` | `components/hint-bar.js`, data `data/hints.js` | `<nav class="hint-bar">` of glyph + label items in the standard order | data = set id or `{ key: label }` or `[[key, label]]`; label = text or `{ label, off, attrs, only }`; opts `cls, patch, set, launcher, itemAttrs, after`. Static: `data-hints="id"`, focus extras `data-focus-hints="id"` | every screen |
| Glyph | `MTX_UI.glyph(btn, { cls, attrs, combat })`, `keyLabel`, `holdHint` | `components/glyph.js` | `<span class="glyph" data-btn>` relabelled per device by `app.js setDevice` | `combat: true` = fight input keys | everywhere |
| Hold | `MTX_UI.createHold({ ms, vars, steps, flash, startRumble, onDone, onCancel })`, `.start(el, { ctx, source })`, `.cancel(notify)` | `components/hold.js` | Progress CSS vars, `is-holding`, stepped rumble, flash | quick tap (< 250 ms) = `onCancel({ quick })`, use `holdHint` | dialog, offer page, attributes, customize, lobby, manager, skill tree, tactical, tournament, sim-events |
| CTA pill | class `.btn-cta` (+ `--secondary`, ghost, done, `.is-disabled`), children `__grad`, `__tex`, `__label` | `css/components.css` "CTA rework 2026-12-04" | Figma "Accept Button / 06 Pill" | focus ring `::after`; hold ring via Hold; click presses its key (in `HINT_SEL`) | dialogs, skill cards, lobby, store, tactical |
| **Skill Slot (MUST reuse for every skill icon)** | `MTX_SKILL_FRAME.slot(o)` (data first), `html(o)` (plain props), `record(styleId, key)`, `iconOf(rec, tier)`, `skillIcon(styleId, key)`, `focus(type, tier)`, `FRAMES`, `BOX` 144, `BASE` 128, `ASSET`, `ensureSprite` | `components/skill-frame.js`, `css/skill-frame.css`, spec `docs/SKILL-FRAME-STANDARD.md` | One slot for Decisive, Special, Signature and Perk in a 144 box: move frame (base, ring, shade, white art) or perk tier frame + art; optional Equipment Chip flag + Edge Label | `styleId, id or node, frameType` (fallback when the id is not in the data), `tier 1-3`, `artTier`, `state filled / empty / locked`, `size`, `equip 1-3 or "E"`, `equipLabel`, `cls`, `style`, `attrs`, `selected`; see 3.1 | skill tree (`SLOT` 92), node detail (200), loadout (hub 135.4, grid 78.7), equip overlay (150), old Customize (`screen-customize.js`), lobby Player Detail (52), match detail (32) |
| Node detail card | `MTX_UI.nodeDetail.html/render/relabel/model`, `.video.open/close/isOpen` | `components/node-detail.js`, `css/node-detail.css` | Skill info card with level tabs, info rows, CTA, hints; side or popup video | `kind, label, name, video, frame, tabs, rows, cta, hints` | skill tree, loadout, equip overlay |
| Skill info | `MTX_UI.skillInfo.html(o)`, `.levels(el, lv, owned)` | `components/skill-info.js` | Older perk info card (`.tl-info`) | `attrs, bind, primary, cta, secondary` | loadout, skill tree |
| Equip overlay | `MTX_EQUIP.open({ style, node, lv, onClose })`, `close`, `isOpen`, `pad`, `handle` | `components/equip-overlay.js`, `css/equip-overlay.css` | Blurred Skill tree, the skill's 4 Loadout slots, then "Skill Equipped" | Y Compare (two node detail panels), RS switch panel, Y Video in compare | skill tree |
| Management card | `MTX_MGMT.card(x, opts)`, `faces`, `front`, `back`, `manager(id)`, `contract(id, tier, li)`, `vacant(kind)`, `locked(card)`, `resolve`, `keyOf` | `components/mgmt-card.js` | Manager / Sponsor card 383 x 544, front + back | `x` = `"MGR_93"` or `"SPN_13|3|0"` (id, tier, level index) or a model; `opts.state inactive / active`, `progress`, `left`, `offer` | management, collection, offer page, sim result |
| Event card (Silver Flip) | `MTX_EVENT_CARD.html(ev, variant, attrs)`, `locked(ev)`, `pickVariant(ev, rng)`, `stats(variant)`, `art(ev)`, `TYPE` | `components/event-card.js`, `screens.css` "Event Card" | Random Event card 430 x 601, flips with `.evc--flip` | variant = shown outcome | sim-events, sim result, collection |
| Offer page | `MTX_OFFER.calculate(kind, encounter)`, `meets`, `create(host)` then `page.open(kind, encounter or null)` | `components/offer-page.js` | Choose page with N cards | `encounter { count, pool, exclude, player { e, s, r, gym, days, fans, money }, tier, level }`; `PERKS` for manager perks | sim-events |
| Simulate Day Result | `MTX_SIM_RESULT.snapshot()`, `show({ type, id, ctx, snap }, { onClose })`, `press`, `nav`, `isOpen`, `close`; `MTX_UI.rStickScroll` | `components/sim-result.js` | Result card + rows counting into the Hub | `type manager / sponsor / event / interview / post` | sim-events |
| Compare table | `MTX_COMPARE.html({ chip, color, name, rows })`, `row`, `parseLine` | `components/compare-table.js` | STAT / RESULT table | rows `[{ k, v }]` | sim-events (view off) |
| Now Playing | `MTX_NOW_PLAYING.show({ title, artist, img, hold })`, `hide`, `isShown`, `current`, `random` | `components/now-playing.js`, `css/now-playing.css` | Social bar song toast | `hold` seconds | Dev chip only |
| Scrollbar | `MTX_UI.syncScrollbar(list, bar, opts)`, `bindScrollbar`, `watchScrollbar`, `isOverflow` | `components/scrollbar.js`, `.scrollbar` in `components.css` | Thumb sized to the visible share, auto-hidden when no overflow | `thumb, side right / inside, gap, top, height` | history, leaderboard, loadout, inventory, customize, manager, media, profile content, rewards, sim result |
| Pointer input | `MTX_POINTER.isMouse()`, `setKeys()`, `modeOf`, `noPreselect`, `clearsOnEmptyClick`, `hoverPick(root, sel, onPick, { when })`, `isHoverPick` | `components/pointer-input.js` | Mouse vs keys state, `body.input-mouse` | screen `data-pointer="hover"` or `"none"` | dialog, customize, inventory, loadout, manager, profile, settings, tournament |
| Item card | `MTX_UI.itemCard(id, { label, cls, attrs, style, badge })`, `itemLabel`, `itemPriceLabel`, `rarityLine` | `components/item-card.js`, data `data/items.js` | Figma Item Slot Corner card, scales by `--k` | ratio from grid; states `is-focused / is-claimed / is-locked / is-holding` | store, rewards, inventory, customize, profile content |
| Mode card | `MTX_MODE_CARD.create(o)`, `setState`, `startFind`, `stopFind`, `cancelFind`, `isFinding`, `getFind`, `fitTitles` | `components/mode-card.js`, `mode-card-art.css` | Figma Mode Card + Find Strip | `title, description, label, state, id`; find `{ mode, onDone, onCancel, bg, lockOthers }` | main, career, manager, options, app |
| Visual keyboard | `MTX_UI.createVk({ host, render, rumble, esc, ico, pinShown, togglePin })` then `vkOpen`, `vkInput`, `vkHtml`, `vkKey` | `components/visual-keyboard.js` | Text / PIN entry for pad | `{ label, field, max, num, secret }` | lobby, tournament, customize, profile content |
| Screen wipe | `MTX_UI.wipe.register({ id, label, from, to, in, back })`, `route`, `isPlaying`, `list` | `components/screen-wipe.js` | Alpha video transition between two screens | per-transition mode and speed in Dev > Transitions | registered inside `screen-wipe.js` (Main and Ultimate Fight) |
| Motion | `MTX_UI.motion.enter(screen)`, `leave`, `enterRow(row, screen)`, `enabled` | `components/motion.js` | Automatic enter / exit choreography for every screen | none per screen | app (all screens) |
| Tex headers | `MTX_UI.texHeaders.scan()` | `components/tex-headers.js` | Scratch mask on display-font headers (`.tex-scratched`) | opt out with `data-no-scratch` | automatic |
| Spotlight | `MTX_UI.spotlight.open({ id, slides, page, onAction, onClose, closeHint, ctaInHints })` | `components/spotlight.js` | 1200 x 800 slide panel | slide `{ tag, art, title, sub, body, cta, price, media, hint }` | campaign, tournament |
| Personality | `MTX_UI.personality.TONES`, `record`, `icon`, `render` | `components/personality.js` | 4 answer tones with counts | | media, sim-events |
| Loading | `MTX_LOADING.show({ page, duration, tip, onDone })` | `components/loading.js` | Load screen | | app |
| Match result | `MTX_MATCH_RESULT.play({ mode, onDone })` | `components/match-result.js` | Rank, Level, Quests pages after a fight | `mode rank / casual` | app |
| Character | `MTX_CHARACTER3D.attach(host, ...)`, `mode`, `setMode` | `components/character3d.js` | Shared fighter (2D / 3D / video) | Dev 3D tab | charselect, profile, customize |
| Skill tree ribbons | `MTX_SILK.enable`, `setGraph`, `setStates`, `focus`, `surge`, `setColor` | `components/skilltree-silk.js` | WebGL Astral Silk ribbons on tree links | Dev "Skill tree look" | skill tree |

Notes:
- The Loadout, Profile and Customize overlays build their hint bars by hand with `MTX_UI.hintItem` and a `data-hint-set` attribute (Figma order, not always the standard order). Pass `{ set }` to `hintItem` so `PC_HIDE` works.
- `menu: "Options"` and `view: "Friends"` hints are always dropped by `hintItem`; those two live in the social bar (`.social-bar__btn`). Writing them in a set is harmless.
- `MTX_UI.modal` no longer exists; leftover `MTX_UI?.modal?.isOpen?.()` checks return undefined and are harmless.

### 3.1 Skill Slot (15 Dec, uncommitted): data shape and frame types
**MUST reuse.** Every skill icon on every screen is `MTX_SKILL_FRAME.slot(...)`. Screens pass an id and a size; they never
hardcode an art path, frame markup or a per-type size. A new frame type = one entry in `FRAMES`. Verified callers:
`screen-skilltree.js`, `node-detail.js`, `screen-loadout.js`, `equip-overlay.js`, `screen-customize.js`, `screen-lobby.js` `sbSlotArt`,
`screen-matchdetail.js`. (The Skill tree still calls `html()` once for an equip flag test render.)

Input: the skill id (node id; a Decisive family id or the node name also resolve), plus `frameType` as fallback for mock moves
with no record, plus `tier` (perk frame Lv 1-3) or `artTier` (which per-level art to show). Icon path and frame type come from
the record; `o.icon` overrides.

Record fields the slot reads (`MTX_SKILLS.styles.<styleId>.nodes[]`, written by `tools/skilltree/build-v6.mjs`; `mtx/data/skills.json`
and `mtx/js/data/skills-data.js` hold the same data):

| Field | Value |
|---|---|
| `id` | node id, e.g. `pn6_dsmA1`, `pn28_spe1`, `pn_trip`; `family` + `tier` (Decisive) and `name` also resolve |
| `frameType` | `decisive` / `special` / `signature` / `perk` (= `kind`; set only on these four kinds) |
| `icon` | path of the skill's 256 PNG, e.g. `mtx/assets/img/skills/Phranakhon/Special/tornado-kick.png?v=ic1`. Empty = missing-art placeholder (perks without art today) |
| `icons` | perk only, optional: `[lv1, lv2, lv3]` paths, today only `pn_trip`, `pn_cc`, `pn_flaw` (`mtx/assets/img/perk/<id>-lvN.webp`); `icon` = `icons[0]` |

Phranakhon has 31 slot records (10 decisive incl. the granted `pn_dsm_granted`, 4 special, 3 signature, 14 perk); the other 4 styles have 32 each, all on mock art.

`FRAMES` (from `skill-frame.js`):

| frameType | Shape | Variants | Ring | Node Detail label colour | Label |
|---|---|---|---|---|---|
| `decisive` | `mv` (base, ring, shade, Mask Clip art) | 1 | `#FF4060` | `#FF4060` | Decisive |
| `special` | `mv` | 1 | `#C3FD0B` | `#C7F029` | Special |
| `signature` | `mv` | 1 | `#9AA0AB` (the different colour; from the Move Slot swatch `1174:121405`, no Signature 144 icon frame in Figma yet) | `#4DA3FF` | Signature |
| `perk` | `perk` (Base 128 at 8,8 + tier frame + art 116 at 6,6 of the Base) | 3: Lv 1 Bronze, Lv 2 Silver, Lv 3 Gold (`perk-t1..3.svg`) | gradient per tier | - | Perk |

- States: `empty` = ring `#29292E` + plus (perk: `perk-t0.svg` + plus); `locked` = whole frame at .4 (perk: Lv 2 frame, Loadout shows the Lv 1 art); `filled` default.
- Box: `size` is the 144 icon box for every type (Base 128 at 8,8). Everything inside is placed in % of `--sf`, so ratios hold at any size.
- Art: Decisive and Special art is white only, art only, 144 viewBox (checked: every `fill` in `mtx/assets/svg/skill/phranakhon/**` is `#fff`). The code draws base, ring and shade; do not bake a frame into an art file.
- Focus ring: sized for the 144 box. Use `focus(type, tier)`, which returns `--fm` (mask) and `--fk` (ring box factor) from `skill-frame.css :root`: all `mv` types use `mv-base.svg` k 1.0582; perk `perk-base.svg` k 1.0582, perk Lv 3 1.1313. Used by the Skill tree `.tnode__focus` and Equip `.eqo__ring`.
- Old API gone: `perkArt`, `SPEC`, `styles.<id>.skillIcons`, options `perkId`, `artLv`, `moveFrame`. `skillIcon(styleId, node)` still exists but now reads the record's `icon`.
- Build: `build-v6.mjs` sets `frameType` and `icon` from `PN_DECISIVE` (family art by name), `GRANTED`, the move name (Special / Signature art = name slug), perk / attribute PNGs by node id. Change art there and rebuild; do not edit `skills.json` by hand.

### 3.2 Skill icons: one PNG per skill (15 Dec late, uncommitted)

Each skill icon is its own file. There are no sprite sheets: do not combine icons into one image.

| Folder | Files |
|---|---|
| `mtx/assets/img/skills/Phranakhon/DecisiveMove/` | 4 Decisive moves, `<id>.png` |
| `mtx/assets/img/skills/Phranakhon/Special/` | 7 Special moves, all on tree nodes, `<id>.png` |
| `mtx/assets/img/skills/Phranakhon/Perk/` | 3 perks x Lv 1-3: `<perk id>-lv1.png`, `-lv2.png`, `-lv3.png` (`pn_trip`, `pn_cc`, `pn_flaw`) |
| `mtx/assets/img/skills/Phranakhon/Signature/` | 4 Signature moves, all on tree nodes, `<id>.png` |

- Each file is 1:1, 256 x 256, transparent, art only. Moves are white art; perks are colour.
- The frame is drawn by `skill-frame.js` from `frameType` and is never baked into the icon. For engine use, the frame layers are PNGs in `mtx/assets/img/skills/_frame/`; see `docs/SKILL-FRAME-STANDARD.md`, "PNG layers".
- Skill record: `icon: "mtx/assets/img/skills/Phranakhon/<Type>/<id>.png?v=…"`. Perks also have `icons[0..2]`, one per level.
- Missing art: when the record has no icon, or the file fails to load, the slot shows `mtx/assets/img/skills/_placeholder/missing-image.png` inside its normal frame.
  - The slot gets `data-missing-art="<id>"` and the console logs a warning once per id.
  - `MTX_SKILL_FRAME.missing()` lists the ids.
- Folder names are case sensitive: always `Phranakhon` with a capital P. Production hosts are case sensitive even though Windows is not.
- Rebuild: `node tools/skilltree/build-sprites.mjs`, then `node tools/skilltree/build-v6.mjs`, then bump `?v=`.
- New skill icon: drop `<id>.png` in the type folder and map the node to that id in `build-v6.mjs`. A file named after the node id needs no mapping. Then run build-v6. Full spec: `docs/SKILL-FRAME-STANDARD.md`, section "Skill icons".

---

## 4. Input and action flows

### 4.1 Action names, keys and glyphs (read this first)
Internal action names do not match pad button names. Source: `app.js` `KEYS`, `BTN`, `GLYPHS`.

| Action | Keyboard | Pad button (standard mapping) | Xbox glyph | PS glyph |
|---|---|---|---|---|
| `a` | Space, Enter | 0 | A | Cross |
| `back` (hint key `b`) | Esc, Backspace, right click | 1 | B | Circle |
| `x` | X, I | 2 | X | Square |
| `y` | Y | 3 | Y | Triangle |
| `lt` / `rt` | Q / E | 4 / 5 (bumpers) | LB / RB | L1 / R1 |
| `zl` / `zr` | Z / C | 6 / 7 (triggers) | LT / RT | L2 / R2 |
| `rs` | R | 11 (R3) | RS | R |
| `menu` | Tab | 9 | Menu | Options |
| `view` | F | 8 | View | Share / Create |
| moves | WASD, arrows | d-pad, left stick | `ls` LS, `dall` D-pad | L, D-pad |

- A hint written `"lt+rt"` draws LB RB on Xbox and Q E on keyboard. `"zl+zr"` draws LT RT and Z C.
- Hint key `lb` / `rb` also draws LB / RB, but no global input sends `lb` / `rb`. Inside the Profile overlay (Loadout, Inventory, Customize, Manage content) the screens remap Z / C and pad triggers to `lb` / `rb`. Always read the screen's own `KEYMAP` and `handle()`.
- Number keys 1-4 pick a Loadout slot on keyboard (`n1`-`n4`).

### 4.2 Global rules

| Rule | Behaviour | Where |
|---|---|---|
| A confirms | Space / Enter / pad A / left click on a `[data-nav]` item | `app.js` |
| B goes back | Esc / Backspace / pad B / right click | `app.js` |
| Right click = B | Window `contextmenu`: over `.sim-card` with a back face it flips; otherwise sends Escape. Skipped when a component already handled it (`defaultPrevented`), in dev tools, text fields, edit modes. | `app.js` |
| Holds | Every hold uses `MTX_UI.createHold`. Key repeat is ignored for non-move keys. Mouse: press and hold on the item or hint. Quick tap = "Hold to ..." toast. | `hold.js`, `app.js` |
| Hint click | `HINT_SEL = .hint, .social-bar__btn, [data-cl-btn], .btn-cta` (not login rows, not dialog buttons). The glyph's `data-btn` maps through `HINT_KEY` to a synthetic key on pointerdown, released on pointerup. `.is-off` hints do nothing. | `app.js` |
| `HINT_KEY` | `a Space, b Escape, x x, y y, lb q, rb e, lt q, rt e, zl z, zr c, rs r, menu Tab, view f, dl ArrowLeft, dr ArrowRight, dlr ArrowRight, du ArrowUp, dd ArrowDown` | `app.js` |
| Combo hints | Any hint whose key contains `+` (LT+RT, B+A, ...) is display only: no click, no hover ring. | `app.js`, `components.css` |
| Display-only hints | WASD Scroll, D-pad Move, 1-4: no hover ring. | `components.css` |
| Hover ring | Only on PC with `body.input-mouse`, on hints whose key is in `HINT_KEY`. | `components.css` |
| Mouse mode | `body.input-mouse` is on after a real mouse move, off after a real key or pad press. Hint clicks do not count as keys. | `pointer-input.js` |
| Mouse gating | In mouse mode: no preselection on `data-pointer="none"` screens (Main, Ultimate Fight); hover selects on `data-pointer="hover"` screens (Store, Leaderboard); Loadout hides Q / E hints; the first key press after mouse use only brings the selection back. | `pointer-input.js`, screens |
| Modal hint rule | Dialog opened in mouse mode: no button picked, key hints hidden (`visibility:hidden`). First A / D picks a side, first Space picks Primary, next Space presses. Hover moves the focus ring. Controller: hints always shown. Hold dialogs always show hints. | `dialog.js`, `dialog.css` |
| Overlays own input | While a dialog, Options, Settings, Friends, Lobby, Tournament or Profile overlay is open, it gets every input; nothing underneath reacts. | `app.js` |

### 4.3 Per-screen flows

**Main menu (`main`) and Ultimate Fight (`career`)**

| Key | Action | Result |
|---|---|---|
| A | Confirm focused card | Opens mode / page |
| B | Back | Previous screen |
| Q / E (LB / RB) on a mode card | Mode page | Quick card pages Beat Up / Training / Tutorial; hint "LT+RT Mode" joins the bar while focused |
| Q / E on an event card | Event | Hint "LT+RT Event" |
| Hold A on Simulate, or hold Y on career | Simulate Day | Rolls the day; blocked with a dialog while a match find runs |
| B+A while finding | Cancel match find | `modeCard.finding` |

**Simulate Day popups (`sim-events.js`)**

| Page | Key | Result |
|---|---|---|
| Offer (Manager / Sponsor) | Move | Pick a card; A Choose (Hold) and Y Flip show under it |
| | Hold A 1000 ms / hold mouse | Choose (no confirm dialog) |
| | Y / right click | Flip the card |
| | B / Esc / click "B Decline" | Decline dialog; declining advances the day |
| | Hold X 1000 ms (Sponsor page, only with Talungtung Sahua hired) | Reroll the selected card; hint "Reroll (Hold) 1/1" goes to 0/1 (greyed) and resets next encounter. Moving to another card cancels the hold |
| | B on the empty page | Continue |
| Random Event / Interview / Social post | Left / Right | Pick a card or answer |
| | Hold A | "Answer (Hold)" (`event.interview`, `event.random`, `event.socialPost` in `hints.js`) |
| | Y / right click | Flip the card (Random Event) |
| | B | Nothing: these pages are forced |
| Result | A or B | Skip while counting, then Continue; Up / Down scrolls rows |

**Management and Collection**

| Key | Result |
|---|---|
| Move | Focus card; "Y Flip" shows under it |
| Y / right click | Flip |
| A on social card | View Social |
| Collection A | Flip; Y Compare (manager / sponsor) |

**Loadout overlay (`MTX_LOADOUT`), Loadout tab (page 2)**
Top tabs: Profile (0), Inventory (1), Loadout (2), Customize (3). Q / E (LB / RB) switch tabs.
Pad and keyboard work in levels: first the group (Special, Decisive, Signature or Perk), then a slot in it, then the grid. A goes one level in, B one level out.
The mouse skips the group step (15 Dec, uncommitted).

| Level | Key | Result |
|---|---|---|
| Group | Move | Pick Special / Decisive / Signature / Perk |
| | A | Open the group's slots at its entry slot (locked style: rumble) |
| | Z / C (LT / RT) | Previous / next style, every style, locked included |
| | Y | Open the Preset dropdown (locked style: rumble) |
| | R (RS), pad View | Save, only when changed (hint dimmed otherwise) |
| | B | Close (asks if unsaved) |
| Slots | Move, 1-4 | Pick a slot |
| | A | Enter the grid |
| | X | Remove the slot's skill |
| | B | Back to groups |
| Grid, no card | Move | Browse skills |
| | A | Open the skill card |
| | B | Back to slots |
| Grid, card open | A | Equip (or Swap), returns to slots |
| | Q / E, R | Lv / Tier tab |
| | Y | Skill video (moves), side panel by default |
| | Move | Blocked (rumble) |
| | B | Close the card (closes the video first) |
| Preset dropdown | Up / Down | Move between Preset 1-3 |
| | A | Select (asks if unsaved) |
| | B | Cancel |
| Locked style | B, Z / C, Q / E | Only these work; slots empty and dimmed, no unlock text |
| Mouse (any level) | Hover a slot | Picks that slot straight away, in any group (no group step); ignored on a locked style or while the preset dropdown is open |
| | Click a slot | Opens its skill grid at once |
| | Hover a group (group level, no slot under the pointer) | Moves the group focus |

Grid cells show the owned level against the max: Decisive "Tier n/3", Perk "Lv n/3" (`tierChip`).

Pad only: View = Save, and View never opens Friends in this overlay. Keyboard: F = Friends, R = Save.

**Inventory tab (page 1)**

| Key | Result |
|---|---|
| Z / C (LT / RT) | Previous / next sub category (rail shows its own Z / C keys) |
| Move, left from first column | Into the rail; Up / Down, A picks |
| A or double click | Use (only Customize Ticket is wired: opens Customize Character; Save there uses one ticket) |
| X | Sort |
| B | Close |

**Skill tree (`skilltree`) and Equip overlay**

| Key | Result |
|---|---|
| Move | Focus node |
| A / click | Open the node card (no hint for it) |
| Hold A (Dev "Mastery unlock" = Hold) | Unlock / level up; short of points = red flash |
| Q / E | Level |
| Card CTA Equip on an owned skill | Equip overlay opens over the tree |
| Overlay: Move | Pick one of the 4 slots (D-pad hint on pad only) |
| Overlay: A | Equip, "Skill Equipped" shows the replaced skill, closes |
| Overlay: Y | Compare (two cards); in compare, Y = Video |
| Overlay: R (RS) | Switch the front compare panel |
| Overlay: B | Close video, then compare, then overlay |
| B on the card | Close card ("B Close" on the card is clickable) |

**Quests (`quests`)**

| Key | Result |
|---|---|
| Q / E (LB / RB) | Level tab 01-05 |
| Move | Focus quest |
| A | Track (max 4); hidden on PC keyboard / mouse |
| B | Back |

Wording (15 Dec, uncommitted; checked in `screen-quests.js` and `index.html`): locked tab panel title "Locked", note "Rank up from Style Level NN to unlock." (NN = tab level - 1); cleared stamp "Cleared", on max level "Mastered";
tab 05 Maxed card locked = title "Locked", kicker "<Style> Tactical Style", note "Rank up from Style Level 04 to unlock.";
unlocked = kicker "You have completed all <Style> Tactical Style trials.", title "Mastered", note "You have mastered the <Style> Style.".

**Style Hub (`mastery`), Rewards, Store Rewards tab**

| Key | Result |
|---|---|
| Move | Focus skips locked items while Dev "Skip locked rewards and tabs" is on (default on) |
| A | Confirm / Unlock / Buy |
| Click on a locked card | No focus, no action while skip is on |

With skip on, the Style Hub Reward card and the Store Rewards tab are marked locked. Reward tiles lock per "Style Level n" group until the picked style reaches level n; "Show locked reward items" off hides them (`body.hide-locked`).

**Customize Character (`MTX_CUSTOMIZE.openCharacter`)**

| Key | Result |
|---|---|
| Q / E (LB / RB) | Top tab |
| Z / C (LT / RT) | Sub section (works, not shown in the bar) |
| Move, Left / Right on a row | Change option or slider (integers) |
| A | Select |
| X | Reset (works, not shown) |
| R (R3) | Rotate 45 degrees; pad right stick and mouse drag rotate freely |
| B | Back; leaving asks "Create this fighter?" (Create / Discard) |

Bar: B Back + RS Rotate (Rotate hidden on PC keyboard / mouse).

**Profile Customize (page 3)**

| Key | Result |
|---|---|
| Z / C (LT / RT) | Sub category |
| Move | Zone row / grid |
| A | Equip |
| X | Reset category |
| Y | Nothing (no Randomize) |
| B | Close |

Bar: B Close, A Equip, X Reset, RS Rotate (Rotate hidden on PC keyboard / mouse). See section 12.3: RS in this tab is swallowed by `tabHandle`, so rotation here was not verified.

**Profile tab (page 0), Edit Layout, Manage content**

| State | Key | Result |
|---|---|---|
| Profile | X | Edit Profile menu (Layout or Manage content) |
| | Y | Match History; its Back returns to Profile |
| Edit Layout | Move / A / X / Y / RS | Move focus, Select (opens picker), Remove, Reset (dialog), Save (pad Save = View) |
| | B | Cancel (dialog when changed) |
| Slot picker | Left / Right, wheel | Browse cards |
| | A | Place, or Swap when the content is already shown elsewhere |
| Manage content | Q / E or Z / C | Tab |
| | A | Pin / Place / Use / Edit per tab; Walkout Y = Play / Stop |
| Sticker place mode | Move | Move 40 px |
| | Z / C (pad LT / RT) | Size 50-200 % in 10 % steps |
| | Q / E (pad LB / RB) | Rotate 15 degrees, range -180 to 165 |
| | Mouse wheel / Shift + wheel | Size / rotate |
| | A / B | Stick / cancel. Saved in `placed[id].s` and `.r` |

**Custom Lobby (`MTX_CLOBBY`)**

| State | Key | Result |
|---|---|---|
| List | A Join, Y Create, Q Refresh, E Find, B Back | |
| Room | A on your own card | Ready (was X) |
| | A on another card / slot | Player actions menu |
| | Left / Right, Up / Down | Zone, spectator list |
| | Y | Style preset |
| | E (host) | Edit lobby |
| | F / View | Friends |
| | B | Leave dialog |

**Others**

| Screen | Keys |
|---|---|
| Attributes | Left / Right adjust (row click = +1); A/D hint hidden on PC keyboard / mouse |
| Tactical (Change Style) | A Choose; zoomed in: hold to enter / hold to select |
| Store / Pack | Hold A to buy; hover selects |
| Leaderboard | Q / E tabs, A Profile, wheel scrolls |
| Match History | A Select (opens Match Detail), Q / E Filter |
| Match Detail | Q / E Page, Z / C Round |
| Character Select | X / I Remove (dialog), Q / E Character |
| Settings | A / Left Right per row, Y Restore, Tab Save |
| Tournament | see `tournament.*` sets in `data/hints.js` |

---

## 5. Platform and device presets

### 5.1 Two separate switches
| Attribute | Values | Set by | Meaning |
|---|---|---|---|
| `body[data-platform]` | `pc`, `console` | `MTX_PLATFORM.set()`, Dev > Inspect > Input > Platform, localStorage `mtx.platform` | Which features exist |
| `body[data-device]` | `kb`, `xbox`, `ps` (+ `body[data-pad]` = `ps5` / `ps4`) | `app.js setDevice` from the last input, or Dev "Glyphs" lock (localStorage `mtx.device`, default `auto`) | Which glyphs to draw |

- On Console, keyboard input still draws the last pad's glyphs (Xbox until a pad is used). Console never shows keyboard glyphs.
- `MTX_PLATFORM` API: `get()`, `is(p)`, `set(p)`, `has(x)`, `filter(list, f)`, `text(key)`, `onChange(fn)`, `pcHidden(set, key, label)`, plus `FEATURES`, `WORDING`, `PC_HIDE`. Event `mtx:platform` fires on change.
- Markup: `data-platform-only="pc"` or `"console"` hides an element on the other platform (`base.css`); `[data-nav]` skips hidden items.
- Hint value `{ label, only: "pc" | "console" | featureId }` is left out on the other platform.

### 5.2 Features and wording (`data/platform.js`)

| Platform | Feature ids |
|---|---|
| PC only | `exitGame` (Options Exit game), `introQuit` (Intro / Login B Quit), `loginStoreSso` (Steam / Epic buttons), `inputDevice`, `keyBindings`, `mouseSens`, `iconStyle` (Settings Controls), `displayMode`, `resolution`, `vsync`, `frameLimit`, `renderScale`, `qualityGroup` (Settings Graphics) |
| Console only | `dynamicRes` (Graphics), `platformProfile` (Friends: View platform profile), `platformInvite` (Friends: X Invite platform friends) |

| Wording key | PC | Console |
|---|---|---|
| `introPress` | Press any key to start | Press any button to start |
| `pointsPay` | Pay with Steam | Pay with platform store |
| `pointsBuyMsg` | Paid through Steam (prototype: no real payment) | Paid through your platform store (prototype: no real payment) |

### 5.3 `PC_HIDE`: hints hidden on PC keyboard / mouse
Mechanism: `hintItem` marks a match with `data-pc-hide`; `base.css` hides
`body[data-platform="pc"]:not([data-device="xbox"]):not([data-device="ps"]) .hint[data-pc-hide]`.
So: PC + keyboard / mouse = hidden; PC + controller = shown; Console = shown. Value `true` = always, `[labels]` = only while the hint reads one of them.

| Set id | Hidden on PC kb | Screen |
|---|---|---|
| `customize.character` | RS Rotate | Customize Character |
| `loadout.customize` | RS Rotate | Profile Customize |
| `main` | A Confirm | Main menu |
| `career` | A Confirm | Ultimate Fight |
| `mastery` | A Confirm | Style Hub |
| `attributes` | A/D Adjust (`dl+dr`) | Attributes |
| `rewards` | A Unlock | Rewards |
| `store` | A Buy / Unlock / Purchase | Store |
| `quests` | A Track | Quests |
| `tactical` | A only while "Choose" / "Choose style" | Change Style |
| `collection` | A Flip | Collection |
| `leaderboard.personal` | A Profile | Leaderboard Personal tab |
| `loadout.inventory` | A (Use) | Inventory tab |
| `loadout.profile.edit` | A Select | Profile Edit Layout |
| `loadout.profile.picker` | A Place | Profile slot picker |

To undo one: delete its line in `PC_HIDE` and bump `platform.js?v=`. Full history: `docs/pc-hintbar-hide.md`.

### 5.4 Other device differences (not in `PC_HIDE`)

| Place | PC keyboard / mouse | Controller (PC or Console) |
|---|---|---|
| Social bar Friends / Options | Buttons shown without key glyphs (`screens.css`) | Glyphs shown |
| Loadout bars | F = Friends hint possible, R Save, "1-4 Slot" hint | No Friends hint, Save on View |
| Loadout in mouse mode | Q / E (`lt+rt`) hints removed; hover / click on a slot skips the group step (15 Dec) | shown; group first, then slot (A in, B out) |
| Inventory / Profile Customize bars | View kept | View removed |
| Equip overlay | No D-pad "Select slot" hint | "D-pad Select slot" |
| Dialog in mouse mode | Key hints hidden until a key press | Always shown |
| Hint hover ring | PC + `input-mouse` only | none |
| Glyph text | Space, Esc, Q, E, Z, C, R, Tab, F | pad icons |

Concrete examples: on PC keyboard the Main menu bar shows only B Back; with an Xbox pad it shows B Back and A Confirm. Customize Character shows B Back on PC keyboard and B Back + RS Rotate on a pad. Profile Customize shows Close, Equip, Reset on PC keyboard and adds RS Rotate on a pad.

---

## 6. Static data and IDs

Manager, sponsor, item, skill, quest and random event data are static tables generated from the design sheets. Screens look
records up by id and compare by id; they never copy or hand-edit the data. Files marked "generated" must be rebuilt with their tool, not edited.

| Data | Path | Global | Id format | Built by |
|---|---|---|---|---|
| Managers / sponsors | `mtx/js/data/mgmt-cards.js` (generated) | `MTX_MGMT_DATA` | `MGR_1`-`MGR_112`, `SPN_1`-`SPN_16` | `tools/build-mgmt-cards.mjs` |
| Random events | `mtx/js/data/random-events.js` (generated) | `MTX_RANDOM_EVENTS` | `EVN_1`-`EVN_280` | `tools/build_random_events.mjs` |
| Skills | `mtx/js/data/skills-data.js` (generated, same data as `mtx/data/skills.json`, checked equal) | `MTX_SKILLS` | node ids like `pn4_crit`, `pn_trip`, `pn28_spe1`; families like `monyanlak` | `tools/skilltree/build-v6.mjs` from `tools/skilltree/source/SkillTree_PhraNakorn-2026-12-15.csv` (Phra Nakorn) + wiki tables (other 4 styles) |
| Quests | `mtx/js/data/quests-phranakorn.js` (generated) | `MTX_QUEST_DATA.phranakorn` | `QST_PNK_001`... | from mtxworkingstation `25-Phranakorn-Quest.md` |
| Items | `mtx/js/data/items.js` | `MTX_ITEMS` | `r0_3`, `glove_black`, `ticket_customize`, `rw_south_2_1`... (142 records) | hand-kept |
| Hints | `mtx/js/data/hints.js` | `MTX_HINTS` | `screen.state` like `loadout.grid` | hand-kept |
| Platform | `mtx/js/data/platform.js` | `MTX_PLATFORM` | feature ids | hand-kept |

### 6.1 Record shapes

**Manager** (`MTX_MGMT_DATA.managers[]`, 112):
`{ id, name, quote, picture, role, tier 1-5, special, buffs: [[stat, value, unit]], drawbacks: [[stat, value, unit]], req: ["ELevel >= 68", ...], challenge }`.
Role = track: Match Analyst (EXP, E), Fight Tactician (SXP, S), Media Expert (RXP, R), Business Planner (Money).
Art: `mtx/assets/img/managers/MGR_xxx.webp` (3 digits, 112 files), path built by `mgmt-card.js` `photoOf(id)`.

**Sponsor** (`MTX_MGMT_DATA.sponsors[]`, 16): `{ id, name, quote, focus EXP | SXP | RXP | Money, tiers: [{ tier 1-5, req, levels }] }`.
Each level tuple = `[level, challengeLevel, questCount, durationDays, deadlineDays, benefits[[stat, value, unit]]]`.
Focus: SPN_1-4 EXP, SPN_5-8 SXP, SPN_9-12 RXP, SPN_13-16 Money. Every sponsor has Tier 1-5.
**Challenges** (`MTX_MGMT_DATA.challenges[]`, 28): `[name, [target per challenge level]]`.
Card key for a contract: `"SPN_13|3|0"` = id, tier, level index.

**Random event** (`MTX_RANDOM_EVENTS[]`, 280):
`{ id, name, type, description, gymLevel, rollWeight, conditions, variants: [{ id, variantWeight, instant: [effect], continuous: [effect], quote }] }`.
Effect = `{ kind, label, value, unit, text, days, good }`. Types: Manager Special Event, All Positive, All Negative, Trade Off, Appear Random.
Generator: `MTX_RANDOM_EVENT_GEN.generateDailyEvent(state, rng)` returns `{ kind, hand: [ids], daysSinceLastFanMeeting, rolls }`; `buildPools(events, ctx)` filters by Gym Level and conditions. Defaults (placeholder): hand 4, weights AP 30 / AN 20 / TO 35 / AR 15. Raul = MGR_7.

**Skills** (`MTX_SKILLS`, built 2026-12-15): `{ version 6, built, layout, styleOrder: [phranakhon, south, isan, north, west], styles: { id: { id, name, th, color, dark, prefix, shape, source, status, rev, nodes, edges, families } } }`.
Phra Nakorn is rebuilt from the 15 Dec sheet (Downloads "[MTX] - Player Stats - SkillTree_PhraNakorn (1).csv", copied to
`tools/skilltree/source/SkillTree_PhraNakorn-2026-12-15.csv`; the 18 Nov export stays as `SkillTree_PhraNakorn.csv`). 52 nodes: core, granted DSM
Bata Loob Pak, 12 Attribute (Mini-Perk), 18 Perk, 9 DSM (Naka Bid Hang, Salab Fan Pla, Pak Look Toi, Tier 1-3), 4 Signature, 7 Special; 72 links.
Names TH / EN, types, perk Lv 1-3 text (EN in-game), cooldowns and links all come from the sheet. "→ X" in Next Node = an unlock link, and the
level row it sits on is the parent level needed (`needLv`); "↔ X" = a linked perk pair, one link with `pair: true` (5 pairs).
Spots: `PN_POS` by sheet code (chapters 1-2 keep the v4 spots; 3 has four branches; 4 has three chunks and five perks; 5 has five perks over three ends).
The other 4 styles keep the v4 graph (`layout-v4.json`). Ids: a skill already in the tree keeps its id (by name; Signature / Special by move art),
new ones get new ids (`PN_ID` in build-v6). `rev` (`csv-2026-12-15`) resets that style once: Skill Tree unlocks (`skill-state.js`) and Loadout
presets (`screen-loadout.js`, slots hold list indexes) are cleared when the saved rev differs.
Node = `{ id, ref, code, chapter, kind core | attribute | perk | special | decisive | signature, type, tag, x, y, icon, name, desc, bonus, ... }`.
Slot nodes (decisive, special, signature, perk) also carry `frameType` and `icon`, perks with art also `icons [lv1, lv2, lv3]`; see section 3.1.
`families`: `{ <familyId>: { id, name, th, tiers: [nodeId x 3] } }`. The old `skillIcons` map is gone; read art through `MTX_SKILL_FRAME.slot` or `skillIcon(styleId, node)`.
Style names: phranakhon Phra Nakorn, south Chaiya, isan Korat, north Tha Sao, west Lopburi.

**Quests** (`MTX_QUEST_DATA.phranakorn`): `{ name, tiers: [{ tier 2-5, quests: [[id, title, objective, target]] }] }` (10 / 15 / 20 / 25 quests).
Tab N lists Tier N + 1. Only Phranakorn has a table; other styles reuse it.

**Item** (`MTX_ITEMS.get(id)`, `.all()`, `.price(item, type)`, `.RARITY`):
`{ id, name, type, desc, rarity normal | standard | rare | epic | legendary, img, hero, ratio "1:1" | "1:2" | "2:1", prices: [{ type cash | r | credit, val }], qty, grantsCash, stack, timer, contents, owned, mock }`.

### 6.2 How screens read them
- Cards: `MTX_MGMT.card("MGR_93")`, `MTX_MGMT.card("SPN_13|3|0", { state: "active" })`, `MTX_EVENT_CARD.html(ev, variant)` with `ev` from `MTX_RANDOM_EVENTS.find(e => e.id === id)`.
- Offer: `MTX_OFFER.calculate("mgr", { pool, exclude, player })` checks `req` strings against player stats.
- Result: `MTX_SIM_RESULT.show({ type: "manager", id: "MGR_93" })`.
- Items: `MTX_UI.itemCard("ticket_customize")`.
- Loadout and Skill tree read `MTX_SKILLS` plus unlock state `MTX_SKILLSTATE`; Loadout stores slot indexes per style.
- Mock data still in code: inventory owned counts (`screen-loadout-inventory.js`), Customize items without art (`noArt`), profile content data in `screen-profile-layout.js` / `screen-profile-content.js`.

---

## 7. Dev panel toggles and defaults

Open with the backtick key. Values are saved in localStorage (`mtx.<key>` through `MTX.api.store`). Danger zone "Reset all storage" clears them.

### 7.1 Defaults changed on 2026-12-15

| Toggle | Default | Storage | Where read |
|---|---|---|---|
| Currency icons | Original (Legacy) | `mtx.currencyIcons` (`new` / `original`) | `hud-style.js` |
| Skill video | Side panel (Figma V3) | `mtx.skillVideo` (`side` / `popup`) | `app.js`, `node-detail.js` |
| Tree glow (nodes, frames, links) | Off | `mtx.treeGlow` | `app.js` (`.no-glow` on Mastery) |

### 7.2 Other toggles (Inspect tab unless noted)

| Toggle | Default | Storage |
|---|---|---|
| Header: Style | current Tactical style | `mtx.style` |
| Header: Unlock all Tactical styles | off | `screen-tactical.js` |
| Player HUD style | Current | `mtx.hudStyle` |
| Wallet (every page) | New (Minimal Blocks) | `mtx.walletStyle` |
| Platform | PC | `mtx.platform` |
| Glyphs | Auto (last input) | `mtx.device` |
| Show Figma map / Edit text on screen | off | |
| Transitions | per wipe, Dev > Transitions | `mtx.wipe.<id>.*` |
| Skip locked rewards and tabs | on | `mtx.navSkipLocked` |
| Show locked reward items | on | `mtx.showLocked` |
| Mastery unlock | Hold | `mtx.unlockInput` |
| Equipped tag | Flag | `mtx.equipTag` |
| VFX: ornament, shimmer, noise fade, unlock ripple, node forge | on | `mtx.treeVfx_<name>` |
| Skill tree look | Old (yantra ornament) | `mtx.treeLook` |
| New look: Ribbon VFX panel | on | `mtx.treeSilkPanel` |
| Controller rumble | on | `mtx.rumble` |
| Unlock rule | Any parent | `mtx.unlockRule` |
| Lobby videos | off | `mtx.sbVideo` |
| Random standby values | on | `mtx.sbRandom` |
| Ratio (Design tab) | 16:9 | `mtx.ratio` |
| Leaderboard season ends in | D / H / Min / S fields | |
| Career: Reset Career (Day 1) | button | |
| Manager / Sponsor cards | Card, Tier, Level, Hire, Unlock, Unlock all, Remove, Offer page, Offer page (null), Sponsor set Active | |
| Random encounter | Random roll, Random offer, Manager / Sponsor offer, Interview, Social mention, Random event (generator), cases Nothing / Raul / Normal / Bad Day / Shortage / Burned Out, Raul Auto, Days since fan meeting, Hand size 4, Gym level 5, weights AP 30 AN 20 TO 35 AR 15, Normal training day | |
| Top bar | Action log, Dev, Now Playing, Hide UI, Fullscreen | |

---

## 8. UI rules from the user

Exact wording lives in `C:\Users\Pc\.claude\projects\C--Personal-Figma-FlowUX-Prototype-Figma-FlowUX-Prototype\memory\`. Read those files before writing UI text.

| Rule | Detail | Memory file |
|---|---|---|
| No middle dot | Never use the middle dot character in UI text or Figma layer names. Separate with a plain space only; the file (updated 2026-12-03) also bans " \| " and " - " as separators. A minus sign on a value is fine ("-12 RP"). | `no-middle-dot.md` |
| No brackets in labels | Never "( )" in UI labels; join with a space: "Fitness Gain 3 Days". Only approved exception: "Answer (Hold)". | `no-brackets-in-labels.md` |
| No progress bars in new designs | Show values as clear numbers. | `ui-style-dislikes.md` |
| No graffiti or brush decor | No marker tags, stickers, tape, stencil text, brush or splatter, sci-fi ornaments. Exception: hand-drawn marks on the Career calendar (brush X on past days, scribbled circle on today). | `ui-style-dislikes.md` |
| No currency symbols | Real money = amount + code: "4.99 USD" (`screen-store.js` `fmtUsd`). In-game currencies keep their icons (MTX Credit, Money, R Point). | `no-currency-symbols.md` |
| Chip text on the axis | Text in labels, tags, badges and chips is centred on the box axis: inner `<b>` with `display:block; line-height:1; text-box: trim-both cap alphabetic`, chip `display:inline-flex; align-items:center`. | `chip-text-axis-centre.md` |
| Backgrounds copy Figma | Same layer order, opacity, blend, blur as Figma `screen__bg`. | `background-detail-rules.md`, `docs/BACKGROUND-RULES.md` |
| HUD styles | Check chip changes in HUD style Current and style 6; scope CSS per style. | `prototype-hud-style-6.md` |
| Edit in place | Change only what was asked; keep ids; shared parts as components. | `figma-edit-in-place.md`, `figma-keep-user-tweaks.md` |
| Wording | "Fans", not "Followers". Currency "MTX Credit". | code |

---

## 9. Colour palette library

**Rule: use the tokens in `mtx/css/tokens.css` (`var(--name)`). Do not invent new colours. If Figma shows a colour that is
not a token, reuse one of the recurring hex values below; only add a token when the same value repeats and say so in the change.**
Many screens still hardcode hex values (for example `#f6f1eb` about 128 times, `#16181f` about 119, `#acacbb` about 112);
match the hex to its token name when you touch that code.

### 9.1 Tokens (`mtx/css/tokens.css` `:root`)

| Group | Token | Value | Used for |
|---|---|---|---|
| Fonts | `--font-display` | "Modi Thorson" (fallback Russo One, Arial Black) | Display headers, titles, big numbers; gets the scratch mask (`.tex-scratched`) |
| | `--font-ui` | "Industry" 400 / 500 / 600 Demi / 700 Bold / 900 Black (bundled .otf) | Every UI text |
| Surfaces | `--surface-void` | `#050505` | Deepest black |
| | `--surface-frame` | `#1a1a1a` | `.screen` frame fill |
| | `--surface-card` | `#0b1018` | Tiles, panels, quest rows, `.bg-texture` base |
| | `--surface-chip` | `#16181f` | Level chip body, glyph body, pills, CTA secondary body, dark panels |
| | `--surface-raised` | `#272727` | Disabled card, rank mode |
| | `--surface-card-dark` | `#020202` | Mode card default |
| | `--surface-scrim` | `rgb(0 0 0 / .5)` | Scrims |
| Lines | `--line-1` / `--line-2` / `--line-3` / `--line-bright` | `#373737` / `#4e4e4e` / `#454545` / `#c1c1c1` | Dividers (event card rows use `#454545`, compare table `#4e4e4e`) |
| Text | `--text-1` | `#f6f1eb` | Main light text |
| | `--text-2` | `#e0deda` | Secondary light text |
| | `--text-muted` | `#acacbb` | Muted labels, draw result, waiting |
| | `--text-subtle` | `#9da4a5` | Subtle text |
| | `--text-dim` / `--text-off` | `#6c6c6c` / `#4e4e4e` | Dim / disabled text |
| | `--text-ink` / `--text-ink-2` / `--text-cta` | `#16181f` / `#27282d` / `#1e1e1d` | Dark text on light or gold fills |
| Brand | `--yellow` | `#f6df2f` | Selected, In use chip, Win stat |
| | `--yellow-2` | `#f2df57` | Accent yellow, gold gradient start, "shown" profile icons |
| | `--yellow-3` | `#f4dd2f` | Loadout gold, Reroll hold line, quest gold |
| | `--amber` / `--amber-2` | `#f3ad3b` / `#f7bb2b` | Gold gradient end, Legendary |
| | `--red` / `--red-2` / `--red-3` / `--red-dark` | `#ff0027` / `#c8133f` / `#ed153f` / `#680920` | E track, loss, alerts |
| | `--green` | `#00fd86` | Win result |
| | `--mint` | `#4dffd9` | Accent |
| | `--cream` | `#f5e5b5` | R track |
| | `--bar` | `#fff7e1` | Cream "Not Yellow But White": light chips, wallet, icon fill |
| | `--link` | `#2568ef` | Links |
| Status | `--status-buff` (on) | `#3fd28b` | Positive numbers, BUFF, Gain rows |
| | `--status-flaw` (on, unused) | `#ff8a9b` | Flaw text |
| | `--status-flaw-tag` | `#ff4060` | FLAW tag fill, Decisive red |
| | `--status-ok` / `--status-active` / `--status-cond` | `#0de673` / `#f6df2f` / `#f4dd2f` | Owned or Completed / selected or Win / condition values (switched off in skill text) |
| | `--status-warn` / `--status-urgent` | `#ff8a8a` / `#ff594d` | Kick or leave / countdown (off) |
| | `--status-locked` / `--status-disabled` / `--status-wait` | `#9a9ea8` / `#6c6c6c` / `#acacbb` | Locked / disabled / waiting (off) |
| | `--status-on-accent` | `#16181f` | Text on yellow or gold (off) |
| Style | `--style-color` / `--style-fg` | `#e6003f` / `#ffffff` | Selected Tactical style colour, set by `app.js` (Phranakhon red default; Chaiya `#5fc8e6`, Korat `#c9ff00`, Tha Sao `#4b00d6`, Lopburi `#f96000` in `screen-loadout.js`) |
| Tracks | `--track-e` / `--track-s` / `--track-r` | `#ff0027` / `#6100ff` / `#f5e5b5` | E / S / R levels, Match Analyst / Fight Tactician / Media Expert |
| | `--track-e-dark` / `--track-s-dark` / `--track-r-dark` | `#680920` / `#3e0d8f` / `#6b603e` | Dark variants |
| Glyphs | `--glyph-a` / `-b` / `-x` / `-y` / `-stick` | `#35d900` / `#e00000` / `#223bd6` / `#f5e414` / `#acacbb` | Pad button colours |
| Gradients | `--grad-gold` | `linear-gradient(100deg, #f2df57 0%, #f3ad3b 82%, #f2df57 98%)` | Primary CTA, gold chips ("Golden Card"), Completed text |
| | `--grad-focus` / `--grad-focus-flow` | pearl to violet to teal (`#f3eed0 #e4b996 #766ab2 #5a8dc2 #8bcab2`) | The focus ring and hold fill; flow version loops every `--focus-flow-s` 3s |
| | `--grad-quest-gold` / `--grad-quest-red` | `#f4dd2f #ff5900 #f4dd2f` / `#630a18 #ff0027 #f23451` | Quest bands |
| Textures | `--tex-scratch` | `assets/img/tex-scratch.webp` | Game surface texture (`.bg-texture`, choose pages) |
| | `--tex-white` | `assets/img/tex-scratch-white.webp` | Scratch mask on display headers |
| | `--tex-band` / `--tex-tile` | `tex-quest-band.webp` / `tex-tile.webp` | Quest band, tile texture |
| Radii | `--r-xs 1px`, `--r-sm 2px`, `--r-md 3px`, `--r-tag 4px`, `--r-pill 999px` | | Corners (cards 3 px) |
| Focus | `--focus-w 4px`, `--focus-gap 4px` | | Every focus ring sits 4 px outside its element |

Other `:root` vars: `key-glyphs.css` `--key-tone: #fff`. Stage vars on `#stage`: `--sw` (stage width) and `--ox` (21:9 offset).
Other textures not in tokens: CTA scratch `assets/img/cta-scratch.webp` (screen blend, prototype opacity .5 / .2 / .1), item card `item-card-tex.webp`, `scratch-texture-black-on-white-2k.png` and `tex-scratch-bow.webp` (profile icons, multiply .85).

### 9.2 Recurring hardcoded colours

| Colour | Meaning | Where |
|---|---|---|
| `#fff7e1` (cream) | Light chips, wallet, MTX Credit chip, event card title, profile icons (80 %) | store, profile, event card, CTA |
| `#f2df57` (accent yellow) | Selected / shown state, gold gradient start | everywhere (about 88 uses) |
| `#f2df57` to `#f3ad3b` | Gold gradient (`--grad-gold`) | CTA primary, Golden Card chips, Overall number, Completed |
| `#dac79c` | Muted gold for lock and Maxed titles | Quests Lock overlay, Maxed card title |
| `#16181f` | Dark panel / chip / CTA secondary body | everywhere |
| `#0c0d0d` | Calendar day cell (85 %) | Simulate Day calendar |
| `#0b1018` | Card / panel fill | tiles, quest rows, Profile cards |
| `#29292e` | Empty skill slot ring | Skill frame empty state |
| `#878787` | Grey slot border, Quests panel sub text | Customize slots, Quests |
| `#acacbb` | Muted text, STAT header, draw | many |
| `#9aa3ad` | Sub text | Profile Competitive rank |
| `#a6acb7` | Event card quote | event card |
| `#3fd28b` / `#ff6078` | Gain / Lose rows | event card front, buffs |

| Status | Colour |
|---|---|
| Win / Loss / Draw (Match History `--res`, Match Detail) | `#00fd86` / `#ff0027` / `#acacbb` |
| Leaderboard win stat | `#f6df2f` |
| Rarity corner light / dark (`item-card.js` `RARITY_CORNER`) | Normal `#9a9ea8` / `#5c5f65`, Standard `#c3fd0b` / `#76980a`, Rare `#8b5cff` / `#533799`, Epic `#e5413c` / `#892724`, Legendary `#f3ad3b` / `#926823` |
| Rarity labels (`items.js` `RARITY`) | Normal `#9a9ea8`, Standard `#c3fd0b`, Rare `#6100ff`, Epic `#d9302e`, Legendary `#f3ad3b` (differs from the corner colours for Rare and Epic) |
| Manager / Sponsor tier | Tier 1-5 follow rarity: Tier 2 `#c3fd0b`, Tier 3 `#8b5cff`, Tier 4 `#e5413c`, Tier 5 `#f3ad3b` |
| Locked | `#9a9ea8` text, skill art at opacity .4, locked style slots 35 %, Quests lock black 50 % |
| Move types | Special `#c7f029`, Decisive `#ff4060`, gold `#f4dd2f` (`screen-loadout.js`) |
| Personality tones | Professional `#03d0a4`, Boastful `#c509ff`, Controversy `#ff0027`, Cold `#4190e3` |

---

## 10. Element positions and layout

### 10.1 How positioning works
- Everything is laid out in absolute px on the 1920 x 1080 stage, using the Figma frame x / y and sizes (code comments quote them, e.g. "label 174,176").
- `app.js fit()` scales `#stage` with a CSS transform to fit the window (`transform-origin: 0 0`). Never use viewport units for layout; use stage px.
- Screen skeleton: `.screen` (inset 0) > `.screen__bg` (full bleed art, texture, scrims) > `.screen__safe` (the centred 1920 frame, `left: var(--ox)`) and `.screen__chrome` (brand, HUD, hint bar, social bar hugging the stage edges). In 21:9 (`--sw` 2520) the chrome sticks to the edges and the safe frame stays centred.
- Overlays (Loadout, Customize, Lobby) draw their own 1920 frame with the same px rules.

### 10.2 Common anchors

| Element | Position (stage px) | Source |
|---|---|---|
| Brand logo | left 46, top 34, 249 x 95 | `components.css .brand` |
| Hint bar | left 59, bottom 23, height 44, gap 41 | `components.css .hint-bar` |
| Social bar (Friends, Options, music player) | right 61, bottom 31, height 46 | `components.css .social-bar` |
| Player HUD (E / S / R chips + wallet) | right 61, top 51 | `components.css .player-hud` |
| Wallet only (Loadout, Store) | top 48, wallet 330 wide, chips hidden | `.player-hud--wallet` |
| Wallet block | 250 x 62, content right aligned | `components.css .wallet` |
| Result Hub | right 77, top 76 | `.sr-hub` |
| Page title / top tabs | left 70, top 76 | `.col-tabs`, `.rw-tabs`, `.qs-tabs`, `.offer__title`, History / Leaderboard `.lb-tabs` |
| List content start | x 80, y 182 | Match History rows (1727 wide, 115 high, gap 15), Leaderboard Standing (447 wide) |
| Leaderboard list | x 580, y 182, 1219 wide | `.lb-table` |
| Row scrollbar (History) | x 1843 (Figma) | `docs/feedback-2026-12-11.md` |
| Loadout panels / Profile panels | x 77 and x 1253, y 140, 590 x 850 | `screen-profile-layout.js` header |
| Customize | left panel x 77, fighter 482 x 857 at 719,132, detail x 1277 y 140 | `screen-customize-redesign.js` header |
| Inventory | grid 174,202 (6 x 4 cells 156, pitch 168), scrollbar 1194,202, detail 1277,210 | `screen-loadout-inventory.js` header |
| Focus ring | 4 px outside the element | `--focus-gap` |

### 10.3 Profile Edit Layout grid
- Panels 590 wide; blocks snap to a 100 px grid. S blocks 90 tall (90 + 10 gap), L blocks 190 (2 x 90 + 10). Identity block 590 x 290 is fixed at the top of the left panel.
- Older saves with 200 px L blocks are snapped on load. Saved in `MTX_PLAYER.profileLayout` (localStorage `mtx.player`).

### 10.4 `data-figma`
- `data-figma="<node id> <name>"` on elements maps them to Figma nodes, e.g. `data-figma="360:50597 Player HUD (level chips + Currency 236:4940)"`, `data-figma="977:75799 lb-tabs"`. About 142 in `index.html` and 90 more written by JS. "new: ..." means no Figma node yet.
- Dev > Inspect "Show Figma map" overlays these ids on screen.

### 10.5 Finding a position
- Read the CSS rule (search the class or the screen id `#s-<screen>` in `screens.css` or the screen's own CSS file).
- In the page: `document.querySelector(sel).getBoundingClientRect()` returns window px; divide by the stage scale, or compare with `#stage`'s rect: `(r.left - s.left) / (s.width / 1920)`.

---

## 11. How to read and inspect the prototype

### 11.1 Finding things
- `index.html`: all screens as `section.screen[data-screen="<id>"]` with id `s-<id>`, templates `<template id="tpl-...">` stamped by `[data-use]`, modals (`#modalOffer`, `#modalSimResult`, ...), the `#tools` bar and `#dev` panel at the end, then script tags in load order.
- Hooks: `data-bind="name"` read with `api.bind("name")`; `data-nav` = focusable; `data-go`, `data-fn`, `data-focus` = actions; `data-hint-key` on each hint; `data-hint-set` on each bar; `data-figma` = Figma node.
- Files by name: screen `<id>` = `mtx/js/screens/screen-<id>.js` (exceptions: `management` and `collection` live in `screen-manager.js`, Lobby = `screen-lobby.js`, Profile tab = `screen-profile-layout.js`). CSS: `mtx/css/screens.css` blocks (search the screen id), plus dedicated files (`loadout.css`, `customize.css`, `profile-layout.css`, `profile-content.css`, `store-redesign.css`, `equip-overlay.css`, `node-detail.css`, `tournament.css`).
- Grep tips: `#s-quests` (screen CSS), `MTX_HINTS` key like `"loadout.grid"`, `data-bind="mqTabs"`, a Figma id like `977:75714`, "user 2026-12-" (dated user requests in comments), `window.MTX_` (globals).

### 11.2 Live inspection
- Open http://localhost:8765. Only one server exists; never start a second one. In the Claude browser pane: `preview_start {name: "mtx-attach"}`. Start `mtx` only when nothing listens on 8765.
- Read `../../.claude/commands-catalog.md` (in `C:\Personal\Figma FlowUX Prototype\.claude\`) once per session for the browser, Figma and image command forms.

### 11.3 Navigating in code (console or `javascript_tool`)

| Call | Does |
|---|---|
| `MTX.show("quests")` | Start the game if needed and show a screen |
| `MTX.screens` | List of screen ids |
| `MTX.api.getCur()`, `getFocused()`, `setFocus(el)`, `back()` | Navigation state |
| `MTX.api.getScreen("skilltree")` | The screen module (`MTX_SCREENS[id]`) |
| `MTX.api.store.get(k, d)` / `.set(k, v)` | localStorage with prefix `mtx.` |
| `MTX.api.getDevice()`, `setDevice("xbox")` | Glyph device |
| `MTX.api.toast(msg)`, `log(msg)` | Write to the action log |
| `MTX_UI.hintAudit()` | Bars on screen with their set id and keys |
| Deep link `#screen=skilltree&style=isan&open=<nodeId>` | Open on load |

### 11.4 Switching platform and device
- Dev > Inspect > Input: Platform (PC / Console) and Glyphs (Auto, Xbox, PS5, PS4, Keyboard).
- Script: `MTX_PLATFORM.set("console")`; `MTX.api.setDevice("xbox")` (a Glyphs lock other than Auto overrides it). Check with `document.body.dataset.platform` / `.device` and `document.body.classList.contains("input-mouse")`.

### 11.5 Dev panel (backtick key)

| Tab | What it can do |
|---|---|
| Header | Tactical Style select, Unlock all Tactical styles |
| Design | Ratio, Edit layout (drag and drop), Constraint pins, Safe area, Export / Reset layout |
| Prototype | Navigation graph, edit navigation on screen, wires; Lobby video and standby values |
| Inspect | Player HUD style, Wallet, Currency icons, Platform, Glyphs, Figma map, Edit text, Transitions, Skill tree rules and look, Leaderboard season time, Reset Career, Manager / Sponsor cards (hire, unlock, offer page), Random encounter generator, Reset all storage |
| Player | Per-style Progress (style levels), attribute Points, Skill points total, Wallet for all styles |
| Style Presets | Style preset editor |
| Key Map | Key bindings view |
| Pages | Every page by name; click opens it (screens and overlays) |
| 3D | Character display mode and camera per screen |

### 11.6 Tools bar (top of the window)
| Chip | Does |
|---|---|
| Log | Action log (inputs, toasts, state) |
| Dev | Dev panel |
| Play / Comment (Shift+C) | Comment mode locks the prototype; click an element to pin a comment (`dev-comments.js`, stored by the bake server) |
| Bake | Active screen to SVG for Figma (copy + download), with 1:1 and structure modes (`dev-bake.js`, `dev-bake-1to1.js`, `dev-bake-struct.js`) |
| Now Playing | Random song change in the social bar player |
| Hide UI (H) | Hide HUD and tools |
| Fullscreen | Browser fullscreen |
| Status | Controller chip and last input |

### 11.7 Check by script first
- Read text, classes, positions and computed colours with `read_page`, `get_page_text` or `javascript_tool` (`getBoundingClientRect`, `getComputedStyle`, `MTX_UI.hintAudit()`) before taking a screenshot.
- Combine reload, wait and check in one call. Look at an image only at the end of a stage or for a visual problem that text cannot show; capture the smallest area.

### 11.8 Figma
- Use TalkToFigma through the relay on `ws://localhost:3055`, channel `flowux`. For bulk reads or edits write one steps file and run `node scripts/figma-batch.mjs <steps.json> flowux` from `Figma FlowUX Prototype/cursor-talk-to-figma-mcp/`.
- Look up nodes by the `data-figma` ids and the node ids in code comments. Read the node right before acting; the user may have edited it after your last dump.
- Read before you change anything, edit in place, never delete or replace the user's nodes, back up before any delete (see `CLAUDE.md`).

---

## 12. Open items, placeholders and not-yet-tested items

### 12.1 Waiting for a decision
| Item | State |
|---|---|
| Event Alert Toast | 4 designs A-D in Figma group `1304:206642`, waiting for the user's pick. Yellow = needs an answer (includes Quest Complete), cream = info only. Not in the prototype. |
| Lobby own-card View profile | Removed as a side effect of Ready on A. Note: `playerActions()` in `screen-lobby.js` still lists "View profile" for `kind === "me"`, but A on your own card runs Ready first, so the menu is never reached. Decision pending. |
| Sticker rotation step | 15 degrees now (`ROT_STEP` in `screen-profile-content.js`); 15 vs 5 pending. |
| Gold gradient Overall number | Whether it becomes an exception of the design checker. |
| Interview layouts, Social Media card layouts, Last fight A / B / C | Figma options from the 12-08 handoff, not picked. |

Resolved 15 Dec: "Special Moves: 7 vs 4". The user chose the new sheet; the tree is rebuilt from it with all 7 Special and 4 Signature moves (section 6).

### 12.2 Placeholders
| Item | Where |
|---|---|
| Ankle icon | `mtx/assets/img/customize/sub-ankle.svg`; real icon prompt in `docs/feedback-2026-12-11.md`. Ankle items have no art (`noArt`). |
| Shorts, Prajied, Mongkol, Ankle items | No art: empty rarity slots with "Art for this item is not in the file yet." |
| Preset avatars 1 and 2 | Share one image |
| Perk art | Only `pn_trip` Triple Rhythm Press, `pn_cc` Counter-Catch Pivot, `pn_flaw` Flawless Execution have art (Lv 1-3 each); the other 15 Phra Nakorn perks and every perk of the other 4 styles show the missing-art placeholder |
| Attribute art | 9 of 12 Phra Nakorn Attributes have art (Figma group 1355:114475); Combo Timer Duration, Punch Power, Kick Power, Elbow Power have none. The old Combo Stamina Efficiency icon (`pn16_combosta.png`) is no longer on a node |
| Move texts and stats | Signature / Special descriptions, damage, target, stamina and DSM damage parts are placeholders (`PN_MOVE`, `PN_DECISIVE` in build-v6); the sheet has only names |
| Move art outside Phranakhon | Chaiya, Korat, Tha Sao, Lopburi slots have no art: they show the missing-art placeholder |
| Signature art | All 4 on nodes by sheet name: pn14_sgm1 Knee Leg Catch, pn19_sgm2 Amped Straight Punch, pn_sgm_elbowcatch Elbow Leg Catch, pn44_sgm3 Amped Body Kick. No Signature 144 icon frame in Figma yet: the ring colour `#9AA0AB` comes from the Move Slot swatch |
| Inventory owned counts | Mock |
| Random event weights and hand size | Spec gives no numbers; placeholders in `random-event-gen.js` `DEFAULTS` |
| Quests for styles other than Phranakorn | Reuse Phranakorn data |
| Sponsor logos | Only a few real logos (`LOGOS` in `mgmt-card.js`) |

### 12.3 Possibly unfinished
- Match History and Leaderboard: started toward Figma `960:140381`, `969:76389`, `969:76980` (layer analysis in `docs/feedback-2026-12-11.md`). Treat as in progress; compare with Figma before building on them.
- Profile Customize rotation: the bar shows RS Rotate on a pad, but `tabHandle` in `screen-customize-redesign.js` returns early for `rs` and the right-stick rotation (`rotStick`) runs only while Customize Character is open. Rotation in this tab is not confirmed.
- Now Playing toast: no game trigger; only the Dev chip calls it (Walkout Y Play does not).
- Hint set `loadout.preset` is set as `data-hint-set` by the Loadout dropdown but has no entry in `data/hints.js`.
- `loadout.inventory` in `hints.js` lists Y Info / X Filter / LB RB Category / RS Level, but the code bar is B Close, A Use, X Sort.
- Uncommitted 15 Dec work (Skill Slot component and skill data, Special Move icons, perk art, Loadout preset / tier chip / mouse step, Reroll perk, Quests wording, Dev defaults, focus ring layering) is in the working tree only.
- Granted DSM node under Core (`pn_dsm_granted`, Bata Loob Pak): its detail card should have no Q / E Tier tabs (it is never bought or upgraded). This was requested but not reported done, and this doc did not confirm it in code. Check the node card before closing it.
- Manager special effects: only Reroll (`MGR_10`) is built. The other 7 manager buff lines marked `*` in `MTX_MGMT_DATA` have no code: `MGR_1` double Match Fitness cost for double reward, `MGR_2` win streak EXP Gain, `MGR_4` 30 % Match Fitness refund, `MGR_5` win streak SXP Gain, `MGR_7` Raul exclusive fan meeting, `MGR_8` Social Media choices never lose fans, `MGR_11` a random sponsor criterion done on accept. Note: Raul's fan meeting events (EVN_1-3) do roll in `random-event-gen.js` when `hasRaul` is set, but the perk itself is not wired to `PERKS`. Add a new effect as a `PERKS` entry in `offer-page.js` (offer page) or in the system it changes.
- `docs/SKILL-FRAME-STANDARD.md` lower sections are older history (see Appendix A); trust its top section and `skill-frame.js`.

### 12.4 Not tested
- Most checks ran on 8765 through scripted input; little testing with a real controller.
- Lobby guest side and Public rooms.
- Loadout on Korat: the style name at the top may not match the highlighted slice.
- Old Customize screen (`screen-customize.js`, Style preset slots, move grid, Mastery panel) now uses `SF.slot` but was not checked live. Lobby Player Detail and Match Detail Skill Slots were also not opened in the UI (same call, per `.claude/handoff.md`).
- Loadout tier chips and the mouse group skip were read in code only for this doc, not tried live.

---

## Appendix A: doc and code disagreements (code wins)

| Doc | Doc says | Code says |
|---|---|---|
| `dev-handoff-2026-11-30_2026-12-14.md` 2.3 | Preset row "PRESET 1 2 3" under the style name, Y or click a number to switch | Y opens a "Preset N" dropdown; Up / Down, A select, B cancel; options are clickable (`screen-loadout.js` `preOpen`) |
| same, 2.3 | Locked style: only Z / C and B | Q / E tab keys also work on a locked style |
| same, 2.7 | Now Playing shows when the Profile walkout song plays | Only the Dev "Now Playing" chip triggers it |
| same, 3 | Shorts, Prajied, Mongkol use glove images | They have no art (`noArt`, empty slots) |
| `offer-page.js` header comment | A = Choose, then confirm dialog | Hold A 1000 ms is the confirm; no dialog (`offer-page.js` line about "the hold is the confirm") |
| `docs/HINTS.md` | Random event "A Hold Answer"; offer "B Back / X Decline"; offer card "A Hold Choose" | `hints.js`: "Answer (Hold)"; offer = B Decline only; offer card "Choose (Hold)". Rebuild with `node tools/build-hints-doc.mjs` |
| `docs/HINT-BAR-ORDER.md` rule 7 | Static bars get Options and Friends automatically | `hintItem` drops Options / Friends hints; they are social bar buttons |
| `docs/HINT-BAR-ORDER.md` | Points to `GLOBAL-COMPONENTS.md` | That file is at the repo root, not in `docs/` |
| User rule "only Answer (Hold) has brackets" | One approved exception | Code also has "Choose (Hold)", "Confirm (Hold)" (dialog default), "Ready (Hold)", "Start (Hold)", "Next round (Hold)", "Reroll (Hold) 1/1". Ask before adding more; flag these to the user |
| `MEMORY.md` index line for no-middle-dot | Use space, " \| " or " - " | `no-middle-dot.md` (newer): plain space only |
| `dev-handoff-2026-11-30_2026-12-08.md` 2.4 | Offer: X or B = decline, bar B Back / X Decline | X does nothing (except Reroll perk); bar is B Decline only |
| `docs/SKILL-FRAME-STANDARD.md` Decisive / Special focus note | Signature focus uses `move-shape.svg`, k 1.1905 | `focus()` gives every `mv` type, Signature included, `mv-base.svg` k 1.0582 (`skill-frame.css` comment agrees with the code) |
| same, "Where it is used (2026-12-04)" and "Usage" | Perk Base 131.4 / 76.8, Move 84 / 188, `html({ art })` examples, "every move shows the board mock figure" | Older history. Now `slot()` with one 144 box size per screen (tree 92, loadout hub 135.4, grid 78.7, node detail 200, equip 150); Phranakhon Decisive / Special have real art. The doc's own top section is current |
| `screen-skilltree.js` / old 2.3 row of this doc | `MTX_SKILLS.styles[id].skillIcons`, `MTX_SKILL_FRAME.perkArt` | Both removed; art is the node's `icon` / `icons` |

## Appendix B: where to look first

| Need | File |
|---|---|
| Input routing, `HINT_KEY`, right click, Dev toggles | `mtx/js/app.js` |
| Hint labels | `mtx/js/data/hints.js` |
| PC / Console | `mtx/js/data/platform.js` |
| Older handoffs (Thai) | `docs/dev-handoff-2026-11-30_2026-12-08.md`, `docs/dev-handoff-2026-11-30_2026-12-14.md` |
| PC hint hide history and reverts | `docs/pc-hintbar-hide.md` |
| Skill Slot spec, data shape, frameType table | `docs/SKILL-FRAME-STANDARD.md` (top section), `mtx/js/components/skill-frame.js` |
| Skill data and art mapping | `tools/skilltree/build-v6.mjs` (`PN_DECISIVE`, `GRANTED`, `PN_SPECIAL_ART`, `PERK_ART`), output `mtx/data/skills.json` |
| Manager perks on the offer page | `mtx/js/components/offer-page.js` `PERKS` |
| CTA spec | `docs/cta-rework.md` |
| Customize data counts | `docs/CUSTOMIZE-TABS.md` |
| Figma layer analysis for History / Leaderboard | `docs/feedback-2026-12-11.md` |
| Session notes | `../.claude/handoff.md` |
