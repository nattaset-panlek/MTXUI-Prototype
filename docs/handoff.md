# MTX Controller Flow prototype: work report

The work log for the team. It starts on 2026-12-14. Older entries are in `docs/handoff-history/handoff-until-2026-12-13.md`.

Every change to this prototype (Nattaset repo) or its copy in mtxworkingstation gets an entry here, newest first.

Each entry gives:
- date and title;
- what changed for the player or the team;
- files and Figma nodes;
- how to rebuild, if needed;
- status: not committed / committed `<hash>` / pushed Nattaset `<hash>` and mtxworkingstation `<hash>`.

Repos:
- Nattaset: https://github.com/nattaset-panlek/MTXUI-Prototype (branch `main`).
- mtxworkingstation: `prototypes/controller-flow/` holds a copy of `mtx/`, `index.html` and this file.

---

## 2026-12-18: Manager art vertical fit, no close-up crop (not committed)

What changed:
- Manager pictures re-exported full width, only the name label band cut: crop 1915 x 2340 at 0,0 -> 670 x 818 WebP q65 (folder 6.8 MB). Replaces the 1640 x 2330 crop of the earlier entry.
- Card front photo box = card size 383 x 544 at 0,0, object-fit cover, centred at the top: the picture height fills the card (vertical fit), the sides trim about 31 px each. The 425 x 569 at -20,-25 zoom is gone. Fade stays solid at y 294, clear at y 513 (Figma 1411:148420).
- Hover / focus zoom (1.06) unchanged.

Files: `mtx/assets/img/managers/MGR_001..112.webp`, `mtx/css/screens.css` (Card Front v2 block), `mtx/js/components/mgmt-card.js` (?v=v6 + note), `index.html` (`-mgr6`, `-cf4`).

Rebuild: ffmpeg -i MGR_n.png -vf "crop=1915:2340:0:0,scale=-2:818:flags=lanczos" -c:v libwebp -quality 65 -compression_level 6 MGR_00n.webp

Checked on 8765: 112 cards, photo box 0,0 383 x 544, picture 670 x 818, cover, 50% 0.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Card Front v2 layout + Compare hint without Y Close (not committed)

What changed:
- Manager / Sponsor card front follows Figma "Card Front" 1411:148413:
  - divider line and Track Badge removed from the front;
  - name Industry Bold 32/30 uppercase with a black glow (r15), last line at y 433, up to 3 lines growing upward (67 of 112 names take 2 lines, 3 take 3; none cut);
  - description Book 15/20 at 31,470, 2 lines;
  - Manager photo 425 x 569 at -20,-25, fade solid at y 294 and clear at y 513.
- Collection > Compare: the hint bar shows Back and Flip only (Y Close removed; Esc / B already goes back). Y itself is unchanged.

Files: `mtx/css/screens.css` (block "Card Front v2" at the end), `mtx/js/data/hints.js` (collection.compare), `index.html` (`-cf3`, `-cmp2`). Backup: `.work/backup/card-front-1411-2026-12-18/`.

Checked on 8765: name 21,433 341 wide, description 31,470, divider and badge hidden; Compare bar = Back, Flip.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Manager portraits replaced by the MTX_Manager_Cards set (112 of 112, not committed)

What changed:
- All 112 manager pictures in `mtx/assets/img/managers/MGR_001..112.webp` replaced by the new comic cards from "Manager-20261217T102750Z-1-001 / MTX_Manager_Cards" (MGR_1 -> MGR_001).
  - Name label band at the bottom cut off: crop 1640 x 2330 at 137,0 of the 1915 x 2720 PNG (same shape as the 383 x 544 photo box). The cream paper background and torn panel edge stay, heads that break out of the panel are kept.
  - Saved as 576 x 818 WebP, quality 65 (about 60 KB each). Old v4 files overwritten. Folder 4.5 MB before, 6.5 MB after (more detail in the comic art).
- `mtx/js/components/mgmt-card.js`: photo `?v=v5` + note; `index.html` mgmt-card.js `-mgr5`.

Rebuild: ffmpeg -i MGR_n.png -vf "crop=1640:2330:137:0,scale=576:818:flags=lanczos" -c:v libwebp -quality 65 -compression_level 6 MGR_00n.webp

Checked on 8765: Collection > Manager shows 112 cards with the new art at 576 x 818.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Random Event card art replaced by the MTX_Event_Cards set (168 of 347, not committed)

What changed:
- 168 event pictures in `mtx/assets/img/events/random-event/art/` replaced by the new portrait cards from "Random Event-20261217T123446Z-1-002 / MTX_Event_Cards" (EVN_1 to EVN_269, variants <id>-<n>).
  - Cut: cream frame, torn edge and the bottom label band ("EVN_x NAME") removed: crop 1720 x 2114 at 100,98 of the 1915 x 2720 PNG.
  - Saved as 600 x 738 WebP, quality 70 (about 70 KB each). The old files were overwritten, not kept.
  - Folder size 31.4 MB before, 30.5 MB after.
- The other 179 pictures (EVN_270 and up, plus ids missing from this download) keep the old 1536 x 768 art: this download is part 002 only, its _index.csv lists 347 cards.
- Card and pack cover already use object-fit cover, so no CSS change. Note added in `mtx/js/components/event-card.js`.

Rebuild: ffmpeg -i EVN_x.png -vf "crop=1720:2114:100:98,scale=600:-2:flags=lanczos" -c:v libwebp -quality 70 -compression_level 6 EVN_x.webp

Checked on 8765: EVN_1 / 100 / 269 load at 600 x 738; Collection > Random Event covers show the new art without the label; empty packs still grey.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: 4 Attribute sub-stats renamed to the stat table names (not committed)

What changed:
- Attributes screen sub-stat names now match the user's stat table:
  - DSM Charge -> Decisive Move Charge (Striking Arts);
  - Armor Penetration -> Armor Shred (Striking Arts);
  - Combo Stamina Efficiency -> Combo Timer Duration (Agility);
  - Stamina Recovery Cooldown -> HP Recovery Cooldown (Endurance).
- Every sub-stat now has its tip from the table (23 / 23); the aliases and the old Combo Stamina Efficiency draft text are removed from attr-tips.js.
- Not changed: the skill tree data (skill text such as "+10% DSM Charge" and the node "Combo Stamina Efficiency" in skilltree-data.js / skills-data.js); that comes from the skill tree CSV.
- `attr-data.js` is generated (tools/build_attr_data.py) from sheets that are not in the repo: the rename was done in the file, with a header note to keep it on a rebuild.

Files: `mtx/js/attr-data.js`, `mtx/js/data/attr-tips.js`, `index.html` (attr-data.js `-ren1`, attr-tips.js `?v=3`). Backup: `.work/backup/attr-rename-2026-12-17/`.

Checked on 8765: all 5 tabs show the table names, every row has a tip, every name fits its column.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Attribute Detail Tip text from the stat table (not committed)

What changed:
- Tip text now comes from the user's stat table "ค่าสถานะทั้งหมด / ตาราง Upgradable Stat", Stat Description (EN), one line each (e.g. Knee Power: "Damage dealt by knees."). Replaces the draft wiki text.
- Name differences, prototype (attr-data.js) vs table; the tip uses the table entry:
  - DSM Charge = Decisive Move Charge;
  - Armor Penetration = Armor Shred;
  - Stamina Recovery Cooldown = HP Recovery Cooldown;
  - Combo Stamina Efficiency is not in the table (the table has Combo Timer Duration): its old draft text is kept.
- The stat names on the screen are not changed.

Files: `mtx/js/data/attr-tips.js` (rewritten, 23 table entries + 3 aliases + 1 kept), `index.html` attr-tips.js `?v=2`. Backup: `.work/backup/attr-tip2-2026-12-17/attr-tips.js`.

Checked on 8765: all 23 sub-stats on the screen have a tip; Knee Power shows "Damage dealt by knees."

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Attribute Detail Tip moved left of the row, Y + mouse hover (not committed)

What changed:
- The sub-stat Detail Tip on the Attributes screen follows Figma `1395:127616` "Attribute Detail Tip" in frame `1395:127298`:
  - a 679 x 136 panel to the LEFT of the focused row: right edge 11 px before the row, top 2 px above it (row 1 = 415,456, same as Figma);
  - panel #0e1016, 3 px inside stroke #3d3d3d at 20 %, panel scratch texture at 10 % (screen);
  - name Bold 32 uppercase green #00fd86, text Demi 17/25 #f6f1eb; the thin line under the name is gone.
- Opening:
  - controller Y and keyboard Y: open on the focused row, follow the focus, Y again or B closes (as before);
  - mouse: hovering a row shows its tip, leaving the rows hides it.

Files:
- `mtx/js/screens/screen-attributes.js`: `showTip` places the tip from the row's box, tip lives in `.screen__safe`; `bindHover` (pointerover / pointerleave, mouse only); `?v=433-tip2`.
- `mtx/css/screens.css`: `.attr-tip` block replaced; `?v=` `-tip2`.
- Backup (outside the repo): `.work/backup/attr-tip2-2026-12-17/`.

Checked on 8765: Y opens Knee Power at 415,456 679 x 136, Y closes; hover on Punch Power shows its tip 2 px above the row; leaving hides it.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Sponsor cards, track icon watermark replaces the Track Badge (not committed)

What changed:
- Every Sponsor card (all screens that use the shared card renderer: Management, Collection, offers, Simulate) follows Figma `1411:149470` "Sponsor Card - Track Icon mock":
  - no Track Badge on the front;
  - the track icon (Match Analyst / Fight Tactician / Media Expert / Business Planner, by the sponsor's focus) sits low left as a watermark, front and back: rotated 18.5 deg, opacity 10 %, stroke 5, same box as the Figma vector (front e.g. 33.3,315 222.7 x 209.2; back 30 px left and 12 px up).
- Manager cards are unchanged (they keep the Track Badge).

Files:
- `mtx/assets/img/sponsor-wm/{e,s,r,m}.webp` (new, 22 to 29 KB): the icon at 2x with its stroke, from temporary upright copies of the Figma vectors (deleted after export). The vector SVG export was 1.1 to 1.6 MB each, too heavy.
- `mtx/js/components/mgmt-card.js`: `wm()`; front skips `badge()` for sponsors and adds the watermark; back adds it under the content.
- `mtx/css/screens.css`: `.mc-wm` + per-track box variables on `.mc--spon[data-track]`.
- `index.html`: screens.css `-spwm1`, mgmt-card.js `-spwm1`.
- Backup (outside the repo): `.work/backup/sponsor-wm-2026-12-17/`.

Checked on 8765 (Collection, Sponsor tab): 16 sponsor cards, 0 Track Badges, watermark on 16 fronts and 16 backs, all 4 tracks; box 33.3,315 rotate 18.5 opacity .1.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Figma mock, Sponsor cards with the track icon watermark

What changed (Figma only, prototype untouched):
- New Group "Sponsor Card - Track Icon mock" on page Prototype at x 103920, y 61600: 4 pairs of copies of the user's Sponsor Active Tier 5 Front `1411:148628` and Back `1411:148690`, one pair per track (Match Analyst, Fight Tactician, Media Expert, Business Planner).
- In each copy the Track Badge and the placeholder watermark vector are deleted; the track icon from group `1411:148596` takes the watermark's place: same spot, rotation -18.5, opacity 10 %, stroke 5, scaled to fit the old 222.7 x 239.4 box (centred).
- The user's frames and the icon group are not edited.

Status: Figma only, nothing in the repo.

## 2026-12-17: Figma mock, Manager cards with comic-style portraits

What changed (Figma only, prototype untouched):
- New Group `1411:147425` "Manager Portrait - Comic style mock" on page Prototype at x 105400, y 60200: 5 copies of Manager Front Tier 3 (`1047:83591`), each with a portrait cut from the user's sheet (5 panels, name band removed) as the Photo Image fill and the name from the sheet:
  - Thaksin "The Conqueror" Chaiyut (cyan), Suchart "Black Rooster" Gaidam (red), Manop "The Immortal" Rakmuay (red), @hackerman6967 (purple), Tung "The Announcer" Sahasura (yellow).
- Long names wrap to 2 lines in the 281 px Name box and touch the divider; not changed (the Name box is the card design).
- Crops and source: `.work/manager-comic-mock/` (outside the repo).

Status: Figma only, nothing in the repo.

## 2026-12-17: Figma mock, Track Badge v2 on Manager / Sponsor cards

What changed (Figma only, prototype untouched):
- New Group `1409:146144` "Track Badge v2 - Mock" on page Prototype at x 105400, y 57225 (right of the icon sheet `1409:145494`).
- One column per track, each with a copy of Manager Front Tier 3 (`1047:83591`) and Sponsor Inactive Front Tier 3 (`1047:83744`). In each copy the old Track Badge instance is hidden (not deleted) and the new sticker icon sits on top, 64 x 64 at 8,6:
  - Match Analyst = film reel (`1409:145713`, `1409:145754`);
  - Fight Tactician = ring with tactic arrow (`1409:145821`, `1409:145862`);
  - Media Expert = microphone (`1409:145929`, `1409:145970`);
  - Business Planner = briefcase with chart (`1409:146037`, `1409:146078`).
- Icons are vectors cut per cell from the sheet `1409:145494`. The original "Management Cards - Mockups" group `1047:84542` is unchanged (same bounds).

Status: Figma only, nothing in the repo.

Update, same day (user: no background, icon path in the track colour, plus a set with no colour):
- Every icon: the dark fill layer (now named "Background") is hidden, only the path layer ("Icon") shows.
- Group `1409:146144` renamed "Track Badge v2 - Mock - Track color": Icon fill = E #ff0027, S #6100ff, R #f5e5b5, Money #3fd28b (prototype track colours; R is cream, so it looks close to the no-colour set).
- New Group `1409:146145` "Track Badge v2 - Mock - No color" at x 105400, y 58700: a copy of the mock with the Icon left cream #faf1d5. Old Track Badge instances hidden in it too.

Update 2, same day (user: delete the badge background, make the icon its own component, leave the old component alone):
- New component set `1409:146603` "Track Badge Icon" at x 107300, y 57225, 8 variants 64 x 64, path only (no background): Track = E / S / R / Money x Color = Track (#ff0027 / #6100ff / #f5e5b5 / #3fd28b) or None (cream #faf1d5). Variant ids 1409:146595 to 1409:146602.
- The dark background vectors are deleted. Every mock card now uses an instance "Track Badge v2" of this set (8,6) in place of the imported icon frames.
- The old "Track Badge" component (1047:83487 / 1047:83488 and the rest) is not edited; its instances in the mock copies stay hidden.
- Backup before the deletes: `.work/backup/track-badge-figma-2026-12-17/` (describe dumps of both mock groups).

## 2026-12-17: Revert, Track Badge v2 mock taken out of the prototype (not committed)

What changed:
- User: do it in Figma first, not in the prototype. `track-badge-mock.html` and `mtx/assets/svg/track-badge-v2/` are removed from the repo (moved to `.work/backup/track-badge-mock-2026-12-17/`, outside the repo). The prototype is back to how it was before the mock; the cards were never changed.
- The mock is being built in Figma instead (see the Figma note in the next entry once done).

Status: not committed (nothing of the mock was committed).

## 2026-12-17: Mock, Track Badge v2 on Manager / Sponsor cards (reverted the same day, see above)

What changed:
- New mock page `track-badge-mock.html` (repo root, not linked from the prototype): one column per track, a Manager card and a Sponsor card (tier 3) each, rendered with the real card renderer. The new badge replaces the coloured square with a sticker icon (dark fill, cream outline) 64 x 64 at 8,6. Buttons switch New badge / Current badge.
- Icons from Figma `1409:145494` (3 x 3 sheet, two compound vectors), split per cell into `mtx/assets/svg/track-badge-v2/`:
  - `e.svg` Match Analyst = film reel with fighters;
  - `s.svg` Fight Tactician = ring with tactic arrow;
  - `r.svg` Media Expert = microphone;
  - `m.svg` Business Planner = briefcase with chart.
- The prototype cards are unchanged.

Files:
- `track-badge-mock.html` (new), `mtx/assets/svg/track-badge-v2/{e,s,r,m}.svg` (new, 29 to 50 KB).
- Work files (outside git use): `.work/track-badge/` (full sheet + 9 cells).

Open: http://localhost:8765/track-badge-mock.html

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Collection tabs Manager / Sponsor / Random Event, no Y on Random Event (not committed)

What changed:
- Collection tabs read Manager / Sponsor / Random Event (first tab was "Personal"). The Compare subtitle says "Manager" too.
- Random Event tab: the hint bar shows only B Back and A Open (no Y Compare), and Y does nothing there (it used to show a toast). Manager and Sponsor keep A Flip and Y Compare.

Files:
- `index.html`: tab label; Collection hint bar gets `id="colHints"`; hints.js and screen-manager.js `?v=` get `-coltab1` / `-coltab2`.
- `mtx/js/data/hints.js`: new set `collection.evt` { b Back, ls Move }; A Open comes from the pack focus hint.
- `mtx/js/screens/screen-manager.js`: `COL_TABS` label, `renderCollection` switches the bar between `collection` and `collection.evt`, Y returns on the Random Event tab.
- Backup (outside the repo): `.work/backup/col-tabs-2026-12-17/`.

Checked on 8765: tabs read Manager / Sponsor / Random Event; Random Event bar = Back, Open; Manager bar = Back, Flip, Compare.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Toast transition replaced, old wipe removed (not committed)

What changed:
- The cream-bar wipe transition is removed from the toasts (user: not right for the game). Its CSS, the wipe element and the Dev switch "Toast wipe" are gone.
- New transition, short and punchy:
  - mini toast: comes up 14 px from 94 % size, overshoots a little, settles in 0.26 s; out = drops 8 px and fades in 0.18 s. Always on.
  - card toasts (Reward, Item, Invite): same punch from 28 px to the right; out = pushes 16 px right and fades. On only with the Dev switch, now named "Toast transition in / out, cards; mini always on" (stored as `mtx.toastAnim`, off by default), same as the old switch.
  - reduced motion: a 0.15 s fade only.
- The 1 s on screen still starts after the in animation.

Files:
- `mtx/js/components/toast.js`: `wipeOn/setWipe` become `animOn/setAnim`, lane class `is-anim`, IN_MS 260, OUT_MS 180, wipe element removed.
- `mtx/css/toast.css`: wipe block replaced by the `toast-in-mini / toast-out-mini / toast-in-card / toast-out-card` keyframes.
- `index.html`: Dev switch `#toastAnimOn`; toast.css `?v=8`, toast.js `?v=7`.
- Backup (outside the repo): `.work/backup/toast-anim-2026-12-17/`.

Checked on 8765: mini in at 0.3 s, out from 1.3 s, gone by 1.5 s; card slides in with the switch on; no wipe element left.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Mini toast wipe transition + Management flip intro removed (not committed; the wipe was replaced later the same day, see above)

What changed:
- Mini toast (the one-line message bottom centre, invalid actions, `MTX_TOAST.mini`) now always plays the wipe transition: cream bar wipes in from the right, the toast follows 0.2 s later; on exit the bar wipes over it and pulls back to the left. Card toasts (Reward, Item, Invite) are unchanged and keep the Dev > Transitions > Toast wipe switch.
- The mini toast's 1 s on screen now starts after the wipe-in (0.65 s), so the text stays readable.
- Revert: the Management flip intro from earlier today is removed (cards no longer open on their back and turn over after 1 s). See the entry "Management cards flip intro" below.

Files:
- `mtx/js/components/toast.js`: mini lane gets `is-wipe` (ALWAYS_WIPE), hold adds IN_MS 650 for a wiped toast, out delay checks the lane; `index.html` toast.js `?v=6`.
- `mtx/js/screens/screen-manager.js`: `playFlipIntro`, `introTimer`, `setFlip` removed.
- `mtx/css/screens.css`: `.mgmt-noanim` rule removed; screens.css and screen-manager.js `?v=` get `-nofi1`.
- Backup (outside the repo): `.work/backup/flip-intro-remove-2026-12-17/`.

Checked on 8765: mini toast wipes in, is shown at 1.6 s, gone by 2.8 s; Management opens with all 3 cards on the front.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Collection pack card = cover (not committed)

What changed:
- The Random Event pack card in the Collection follows Figma `1407:145426`: a cover with only the event's art, the Event Name and the collected count.
  - card face like the event card (dark gradient + texture, 3 px inside stroke, 20 % rim line), type watermark at the bottom right;
  - art 390 x 569 at 20,18 (the event's own picture, first variant), faded in at the top and out at the bottom with the Figma gradient stops;
  - count top right as "1/3", Bold 36, right edge at 397;
  - Event Name bottom left at 44, Bold 36/45 uppercase, up to 3 lines, bottom at 573;
  - the Event Name shows even when no card is collected;
  - a pack with no card collected yet has its art disabled: black and white at 35 % opacity (class `is-zero`).
- Removed from the pack card: stacked card edges, type icon and type label, card count line.

Files:
- `mtx/js/screens/screen-manager.js`: `packCollectionCard` rewritten.
- `mtx/css/screens.css`: the `.evp` block replaced (Collection, Random Event tab).
- `index.html`: screens.css `?v=` gets `-pkcov1`, screen-manager.js gets `-pkcov1`; both then `-pkz1`.
- Backup (outside the repo): `.work/backup/pack-cover-2026-12-17/`.

Checked on 8765: 279 pack covers; art, count and name boxes measure the same as the Figma frame.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event cards use their own art + flip inside a pack (not committed)

What changed:
- Every Random Event card now shows its own picture instead of the type picture: the 347 MTX_Random_Events PNGs (Downloads, Random Event-20261215), label band cut off, centred, 1536 x 768 WebP, 29.9 MB in total, 88 KB each.
- Events with several variants (28 events, 3 or 4 variants) show the picture of the variant on the card: `<id>-<n>.webp`. The Random Event page background follows the same picture. If a file is missing the card falls back to the type picture.
- Collection, inside a pack: the cards can flip now. Y or A flips the focused card, a mouse click on a card flips it, right click as before. A card not collected yet does not flip. Hint bar: Back, Y Flip, Cards.
- Pack view sits where the Random Event hand page does (title 70,76, cards centred at y 250) and its title is the Event Name, always (was "???" for a pack with no card collected). The title gets the full row, 1780 px, so long names are no longer cut (longest: "Offer From a Stranger at the Weigh-In", 1751 px at 60 px).
- Fix: the stage no longer scrolls. Focusing a pack deep in the list scrolled the whole stage (overflow hidden, but other screens are taller than 1080), which pushed the screen and the pack view up off centre.

Files:
- `mtx/assets/img/events/random-event/art/`: new, 347 WebP (`EVN_1.webp` .. `EVN_280.webp`, plus `EVN_8-1.webp` etc. for variants). Made with `node tools/event-art/batch-crop.mjs <MTX_Random_Events> <art dir> --size 1536x768 --format webp --q 78` (script in the Figma FlowUX Prototype folder).
- `mtx/js/components/event-card.js`: `art(ev, v)` picks the event or variant picture; `typeArt` fallback on image error.
- `mtx/js/sim-events.js`: page background uses `art(h.ev, h.variant)`.
- `mtx/js/screens/screen-manager.js`: `flipGroupCard`; A / Y / click in the pack view flip the focused card.
- `mtx/js/data/hints.js`: `collection.group` gets Y Flip.
- `mtx/css/screens.css`: `#colGroup .ev-modal__title` width 1780 px; screens.css `?v=` gets `-pkttl1`.
- `mtx/js/app.js`: scroll listener on `#stage` puts scrollTop / scrollLeft back to 0.
- `index.html`: `?v=` of event-card.js, screen-manager.js, sim-events.js, hints.js get `-evart1`; screen-manager.js also `-ttl1`; app.js gets `-stg0`.
- Backup (outside the repo): `.work/backup/event-pack-flip-art-2026-12-17/`.

Checked on 8765: all 347 art links load; Solo Concert Event pack opens, Y flips the card, a click flips it back, the card shows EVN_3.webp.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event card front, new design + new type icons (not committed)

What changed:
- Card front follows the new Figma design `1371:142883` "Mockup - Random Event - Front - Negative" (back `1164:113016` unchanged):
  - art in a 390 x 500 box at 20,18, image 390 x 569 cover, fading out from 50 % to 88 % of the box;
  - title Industry Bold 36 uppercase at y 400, no type icon and no divider under it;
  - long names wrap to 2 lines and grow upward over the faded art, so the body keeps its place. 184 of 279 names need 2 lines; 4 names that would need 3 lines drop to 30 px (auto check when a card shows);
  - body Demi 18/25 at y 443, 3 lines; summary unchanged at y 523.
- Type icons are the new hand-drawn set from Figma group `1403:144831` instead of the old round badges: Positive glove, Negative warning, Trade Off arrows, Appear Random dice, Manager Special crown. They show on the locked card in the Collection (the front no longer has a type icon, as in the design).
- Type watermark on both faces (Figma "Union" `1403:145071` front / `1403:145073` back in the updated frames `1403:145005` / `1403:144907`): the card's type icon, 149 x 173 at 345,416, rotated 31.3 deg, white 50 % in overlay, cut off by the card edge.
- Card faces built from the visible Figma layers only (Metal rim, Rim texture, Track Background and Sheen are hidden in `1403:145005` / `1403:144907`): the old baked `event-card-silver-face-track.webp` (rim + track glow + MTX logo) is no longer used on these cards. New `mtx/assets/img/event-card-face.webp` (15 KB) = Card face gradient #131922 > #090c11 with the Figma Texture image screened at 10 %; 3 px #0d0d0d inside stroke + inner shadow in CSS; Rectangle 11848 frame kept; title gets the Title row drop shadow 0,2 r6.
- No Pack card on these cards.

Files:
- `mtx/js/components/event-card.js`: type icon removed from the front title row (type name kept in aria-label); `<i class="evc__wm">` watermark added to both faces; new `fitTitles` adds `evc__title--fit` to titles that overflow 2 lines.
- `mtx/css/screens.css`: new block at the end, "Random Event card front, new design"; the 5 `.evc__lock-icon--*` mask urls get `?v=2`.
- `mtx/assets/svg/event-type/ap.svg`, `an.svg`, `to.svg`, `ar.svg`, `ms.svg`: replaced, exported from Figma `1403:145070` / `145069` / `145068` / `145067` / `145066`, coordinates rounded to 2 decimals.
- `index.html`: screens.css `?v=` gets `-etype2-evfront5`, event-card.js gets `-front3`.
- `mtx/assets/img/event-card-face.webp`: new.
- Backups (outside the repo): `.work/backup/event-type-icons-2026-12-17/`, `.work/backup/event-card-front-2026-12-17/`.

Art for the team (outside the repo, not in the prototype yet):
- All 347 Random Event arts with the label band cut off, centred, 2048 x 1024 JPG (power of two, works in Unreal Engine and HTML), 55 MB in total, 163 KB each: `C:\Personal\Figma FlowUX Prototype\.work\random-event-art-2048-jpg\`.
- Script `tools/event-art/batch-crop.mjs` and art grid tool `tools/event-art/art-manager.html` in the Figma FlowUX Prototype folder.

Checked on 8765: art box, title, body and summary positions match the Figma frame; 2-line titles and the 30 px fit work; the 5 icons render on the locked card; the watermark sits at the bottom right of both faces.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event card redesign handoff for Codex (not committed)

- New doc `docs/RANDOM-EVENT-CARD-REDESIGN-HANDOFF.md` for task 1.3. It covers where the card is used, the data source (`card-prototype/data/random-events.json` -> `mtx/js/data/random-events.js`), what the front, back and locked card show, field by field, the states, a hip-hop art direction without graffiti / brush / splatter (team rule), the list of transparent assets with sizes and paths, the code steps, and the checks on 8765.
- Doc only. No code, assets or Figma changed.
- Update, same day: the user opened the style for this card only, so graffiti, spray and brush are allowed on it. Added a reference folder for the user's Art Direction refs (`docs/ref/random-event-card/`) and section 7, "How to work in Figma": the local TalkToFigma relay on 3055, plugin channel `flowux`, the Codex MCP config, the batch runner, the bake to `build_tree` path, and the Figma safety rules.

## 2026-12-17: Collection Pack card, Random Event tab (not committed)

- Random Event tab: the grid now shows packs. One pack = one Event Name (279 packs). Inside a pack = every variant of that event (1, 3 or 4 cards). A 1-card pack also opens.
- Pack card = Figma option B "Stacked deck": the Random Event card frame, with card edges behind it (one per extra card, up to 3), the collected count top left ("2 / 4"), the type icon, the Event Name, the type, and "N cards in pack". A pack with no card collected shows "???", with grey art. The user will redesign this card later with 1.3.
- A opens the pack (#colGroup hand layout). Title = Event Name ("???" when none collected). Sub line: "2 / 4 cards collected | Gym level 5 | Card 1 / 4". Left / Right move between cards. B goes back to the same pack. Not-collected variants show the locked "???" card.
- Header count: "X / 279 packs complete".
- Personal and Sponsor tabs: no change (user). Compare still works there (checked). Y on a pack shows the old toast "Compare works on Personal and Sponsor cards".
- Data: the collection now also stores picked variants (`collection.evv`, variant ids). `host.seenEvent(id, variantId)` is called from sim-events.js when a Random Event card is picked. Older saves with only `collection.evt` count the event's first variant.
- Files:
  - `mtx/js/screens/screen-manager.js`: `eventPacks`, `cardMet`, `metCards`, `groupDesc`, `packCollectionCard`; `openGroup`, `renderCollection`, `seenEvent`, `evv`. Removed the old type groups (`eventGroups`, `eventCollectionCard`, `groupCollectionCard`);
  - `mtx/js/sim-events.js`: passes `v?.id` to `seenEvent`;
  - `mtx/css/screens.css`: `.col-slot--pk`, `.evp*`, before `.col-slot--grp`;
  - `index.html`: `?v=` `-pack1` on screens.css, sim-events.js and screen-manager.js.
- Figma (page Prototype): new group "Collection Pack card - options 2026-12-17" `1397:143622` at x 100000 y 80600, with 3 options (A Sealed foil pack, B Stacked deck, C Wide pack tile): each has 3 pack states (complete, part, zero) and a 1920 x 1080 grid screen. There is also one "Inside pack" screen `1397:143488`. They were baked from a scratch mock (`.work-pack/pack-options.js`, git-ignored). Known bake limits: the type icons (CSS mask) are not baked, and long titles are clipped without "…". No existing frame was changed.
- Checked on 8765: 279 packs, open / move / back with keys and mouse, a 2 / 4 pack, Compare on Personal.
- Side effect of the test: the dev "Unlock all" button was used, so all managers and sponsors are unlocked in this browser's save (`mtx.mtx_collection`). Event test data was removed.

## 2026-12-17: Attribute Detail Tip (Y) + Collection background (not committed)

**Attribute Detail Tip:**
- On the Attributes screen, Y on a sub-stat row opens a tip under the row: the name, a thin line, then 1-2 lines on what the sub-stat does (ref: a "Stats Details" tip).
- Moving to another row moves the tip. Y again or B closes it.
- Hint bar: B Back / Y Details / Adjust.
- Tip text: `mtx/js/data/attr-tips.js`, 23 sub-stats. It is a draft written from the wiki (GDD v0.3 "ตาราง Sub-Stat" and player-stats-formulas). Design / balance should check the wording.
- The prototype names "Stamina Recovery Cooldown" and "Armor Penetration" are "HP Recovery Cooldown" and "Armor Shred Rate" in the wiki.
- Files:
  - `mtx/js/screens/screen-attributes.js`: `statTip`, `focus`, `onBack`;
  - `mtx/js/data/hints.js`;
  - `index.html`: `data-y="fn:statTip"`, the new script, and `?v=`;
  - `mtx/css/screens.css`: `.attr-tip`.
- Figma: new frame "Attributes - Detail Tip Y 2026-12-17" `1395:127298` at x 57500 y 13021 (copy of 874:123388). Tip group "Attribute Detail Tip" `1395:127616`. The original frame was not changed.

**Collection background:** now the same as Management (management-bg.jpg + texture + blue tint + scrims). The old gym photo is hidden. File: `mtx/css/screens.css`, end of file, `?v=` `-colbg1`.

**Collection Pack card:** done, see the entry above.

**Backup:** `.work/backup/attr-tip-2026-12-17/`.

**Status:** not committed.

## 2026-12-17: Management cards flip intro (removed later the same day, see above)

**What changed:**
- On entering Management, the Manager and Sponsor cards open on their back (buffs and conditions).
- After 1 second they flip to the front, Sponsor 150 ms after Manager. This shows the player that the cards can flip.
- No new UI. If the player flips a card during the wait, the intro stops.
- Reduced motion: the cards open on the front, with no intro.
- This replaces the buff tray idea (Option B, reverted 2026-12-16).

**Files:**
- `mtx/js/screens/screen-manager.js`: `enter()` calls `playFlipIntro()`, and `flipCard` cancels the intro.
- `mtx/css/screens.css`: `.mgmt-noanim` at the end of the file.
- `index.html`: `?v=` changed to `-fintro1` on screens.css and screen-manager.js.

**Backup:** `.work/backup/flip-intro-2026-12-17/`.

**Status:** not committed.

## 2026-12-16: Skill icons, Signature frames, icon pack (not committed)

**Attribute icons (Phranakhon):**
- 4 new icons, so 13 in all: Combo Timer, Punch Power, Kick Power, Elbow Power.
- Source: Figma group `1355:114475`.
- Files: `mtx/assets/svg/skill/phranakhon/attribute/` and `mtx/assets/img/skills/Phranakhon/Attribute/`.

**Special Move icons:**
- Now show one fighter (the one doing the move).
- Source: Figma group `1378:143541`.
- Files: `mtx/assets/svg/skill/phranakhon/special/`.

**Decisive Move icons:**
- Re-exported from Figma, two fighters.
- New icon Dab Chawala, Figma `1382:143615`.
- Chorakhe Fad Hang and Dab Chawala have images only. They are not Skill Tree nodes yet because they are not in the tree sheet.

**Signature Move icons:**
- Stay two fighters.
- New 144 frames in Figma, group `1380:143606`, grey ring `#9AA0AB`.
- Icons re-exported from it. Amped Body Kick there now shows one fighter, as drawn in Figma.

**Rebuild:**
1. `node tools/skilltree/build-sprites.mjs`
2. `node tools/skilltree/build-v6.mjs`
3. Bump `?v=`. Now: ICON_V `ic9`, skills-data `...-dsm5-sgm1`.

**Icon pack:** `mtx/assets/img/skills/Phranakhon.zip` holds Signature 4, Decisive 6, Special 8 and Perk 9.

**Still missing:** 15 of 18 Phranakhon Perk icons.

**Management buff display:** Figma options A to D (`1368:137549`...), v2 (`1369:141040`) and Option B Flip (`1371:142879`). Option B was put into the prototype and then taken back out the same day, so Management is unchanged.

**Rewards:** a separate screen again (`#s-rewards`, `screen-rewards.js`), opened from Ultimate Fight > Tactical > Style Hub > Reward card. Store tabs are now Store and MTX Credit only.

**Character Select:** the B hint reads Exit, with an "Exit Character Select?" modal.

**Status:** not committed. Everything since `5374e4f` is local.

## 2026-12-15: Skill Slot component, single skill PNGs, Loadout (pushed Nattaset `5374e4f`, mtxworkingstation `8f00fc8`)

**Skill Slot:**
- One data-driven frame for Decisive, Special, Signature, Perk and Attribute, in a 144 box with white art.
- Used on 7 screens: Skill Tree, Node Detail, Loadout, Equip, Customize, Lobby and Match Detail.
- Spec: `docs/SKILL-FRAME-STANDARD.md`.

**Skill icons:**
- One PNG per skill: `mtx/assets/img/skills/<Style>/<Type>/<id>.png`. There are no sprite sheets.
- A skill with no image shows a placeholder (`_placeholder/missing-image.png`).

**Phra Nakorn Skill Tree:** rebuilt from the 2026-12-15 sheet: 52 nodes and 72 links. This resets Phra Nakorn unlocks and presets.

**Attribute nodes:**
- Use the Skill Slot frame with a green ring `#3FD28B`.
- Shown in the Skill Tree and the Node Detail panel.

**Loadout:**
- The preset box fits its label.
- Tier chips.
- With the mouse, the group step is skipped.

**Other changes:**
- Reroll perk (Talungtung Sahua).
- Quests wording: Locked / Mastered.
- Answer (Hold) hint.

**Docs:** `docs/frontend-ai-handoff-2026-11-30_2026-12-15.md`.

## 2026-12-11 to 2026-12-14: Customize redesign, Loadout presets, feedback 11/12 (pushed Nattaset `6053b3d`, mtxworkingstation `bc1b8a1`)

**Customize Character and Profile Customize** (from Figma `1296:157488`):
- slots, sliders and transitions;
- Tattoo Area and Facial Hair slots;
- no Randomize button and no locked slots.

**Loadout:**
- A opens the skill panel.
- Z / C browses all styles.
- A locked style shows a ghost layout.
- 3 presets per style.

**Style Hub and Quests:**
- Locked rewards and tabs are skipped; Dev Tools toggles control this.
- Style Level locks.
- Completed shows in gold.
- Level tabs 01 to 05, with a Maxed card.

**Lobby:** Ready on A, and the hints follow focus.

**Offer page:** B means Decline only.

**Other changes:**
- Manager card art MGR_001 to 112.
- The currency wallet is right-aligned.
- Scrollbars hide on their own.

**Match History and Leaderboard:** moved toward Figma `960:140381`, `969:76389` and `969:76980`. A full redesign is still open.

**Docs:** `docs/dev-handoff-2026-11-30_2026-12-14.md`, `docs/feedback-2026-12-11.md`, `docs/CUSTOMIZE-TABS.md`.
