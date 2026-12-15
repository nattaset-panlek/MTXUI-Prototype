# Skill Frame standard

One frame standard for skill art (Perk, Special, Decisive, Signature) across the prototype.
Source of truth: Figma file `eKm2meOcqHG0cFBt4eoWQr`, page Prototype `387:41901`, frame **"Perk Frame" `1007:83007`**.
Code: `mtx/js/components/skill-frame.js` (`window.MTX_SKILL_FRAME`) + `mtx/css/skill-frame.css`, assets `mtx/assets/svg/skill-frame/`.

## Skill Slot = one data-driven component (2026-12-15)
Every skill slot on every screen is `MTX_SKILL_FRAME.slot(props)`; screens pass data, never paths, frame markup or per-type sizes.

### Data shape (mtx/data/skills.json = js/data/skills-data.js, built by tools/skilltree/build-v6.mjs)
Each Decisive / Special / Signature / Perk node of `styles.<styleId>.nodes` carries:
| Field | Meaning |
|---|---|
| `id` | node id (slot key); `family` (decisive tiers) and `name` also resolve |
| `frameType` | `decisive` \| `special` \| `signature` \| `perk` = the frame |
| `icon` | art path (svg / png / webp). None = mock figure (moves) or mock perk figure |
| `icons` | perk only, optional: `[lv1, lv2, lv3]` art per level (`mtx/assets/img/perk/<id>-lvN.webp`) |
Build sources: PN_DECISIVE (family art), GRANTED, PN_SPECIAL_ART, PERK_ART (pn_trip, pn_cc, pn_flaw); other perks get `loadout/pf2-icon-N.svg` by perk order (tree order, same on every screen).

### Props
`slot({ styleId, id | node, frameType (fallback when the id is not in the data), tier 1-3, artTier, state filled | empty | locked, size, equip, equipLabel, cls, style, attrs, selected })`.
`size` = the 144 icon box for every frameType (Base 128 at 8,8 = .889 of it), so one size gives equal slots. `html(props)` renders the same from plain `{ type, icon }`; `record(styleId, key)`, `iconOf(record, tier)`, `focus(type, tier)` (focus ring vars).

### frameType table (`FRAMES` in skill-frame.js: a new type = one entry)
| frameType | Shape | Variants | Ring / frame | Node Detail colour | Figma |
|---|---|---|---|---|---|
| decisive | mv (Base + Ring + shade + Mask Clip art) | - | #FF4060 | #FF4060 | 1329:151736-151754 |
| special | mv | - | #C3FD0B | #C7F029 | 1343:109245 |
| signature | mv | - | #9AA0AB | #4DA3FF | Move Slot swatch 1174:121405 (no Signature 144 icon frame in Figma yet) |
| perk | perk (Base 128 + tier frame + icon 116 at 6,6) | tier 1 Bronze / 2 Silver / 3 Gold (`perk-t1..3.svg`), empty `perk-t0` + plus, locked = Lv 2 frame at .4 | gradients per tier | - | Perk Icons 1333:108989, Perk Frame 1007:83007 |

### Sizes per screen (one size for every type)
Skill Tree 92 (focus ring 92 x k), Node Detail 200, Loadout hub 135.4 (188 in the .72 cluster), Loadout grid 78.7, Equip 150, Customize preset 72 / grid 104 / panel 150 (legacy overlay, now opened as Loadout), Lobby Player Detail 52, Match Detail 32.
Focus ring: `focus(type, tier)` -> `--fm` mask + `--fk` (moves mv-base.svg 1.0582, perk perk-base.svg 1.0582, perk Lv 3 1.1313).

### Sprite sheets (2026-12-15): `mtx/assets/img/skills/<Style>/<Type>/sheet.png + sheet.json`
| Folder | Grid | Cells |
|---|---|---|
| `Phranakhon/DecisiveMove/` | 2 x 2 (512 x 512) | bata-loob-pak, naka-bid-hang, salab-fan-pla, pak-look-toi |
| `Phranakhon/Special/` | 3 x 3 (768 x 768, 7 used) | flying-knee-l, spin-elbow-r, superman-punch, tornado-kick, question-mark-kick-r, spin-punch-r, axe-kick-r (last 3: no tree node yet) |
| `Phranakhon/Signature/` | empty | no Signature art yet: sheet.json only (`image: null`), slots show the mock figure |
| `Phranakhon/Perk/` | 3 x 3 (768 x 768) | row = perk (pn_trip, pn_cc, pn_flaw), column = Lv 1 / 2 / 3; cell id `<perk>-lv<N>` |
- Cell 256 x 256, no padding, transparent, ART ONLY: the frame comes from frameType (skill-frame.js), so one cell serves every state and size. Moves: the 144 icon space of the white art scaled to 256. Perk: the 116 perk-icon box scaled to 256 (art from `mtx/assets/img/perk/<id>-lvN.webp`, the PSD export with the green frame hidden).
- `sheet.json`: `{ style, folder, type, frameType, image: "sheet.png" | null, cell: 256, cols, rows, width, height, cells: [{ id, name, col, row, x, y, w: 256, h: 256, src, perk?, level? }] }`.
- Skill record: `icon: { sheet: "mtx/assets/img/skills/Phranakhon/DecisiveMove/sheet.png?v=sp1", cell: "naka-bid-hang" }` (perk `icons[0..2]` the same per level). `MTX_SKILLS.sheets[sheet]` = the sheet.json lookup `{ cell, cols, rows, width, height, cells: { id: [col, row] } }`, inlined by build-v6 so slots render without a fetch. A plain path still works (mock icons).
- Render: moves = nested `<svg viewBox="x y 256 256"><image href=sheet/></svg>` under the Mask Clip; perk = `background` of the 116 art box (position col / (cols - 1), size cols x 100 %).
- Build: `node tools/skilltree/build-sprites.mjs` (headless Chrome / Edge screenshot of a grid page, no npm) then `node tools/skilltree/build-v6.mjs`.
- New style: add `STYLES.<styleId> = { folder, types: { DecisiveMove, Special, Signature, Perk: { frameType, cells: [{ id, name, src }] } } }` in build-sprites.mjs, map its nodes to cell ids in build-v6.mjs (as PN_DECISIVE / PN_SPECIAL_ART / PERK_ART), run both scripts, bump `?v=sp`.

The sections below are the earlier per-type specs (kept for geometry history).

## Spec (board sizes; everything scales with `--sf`, so thickness ratios stay the same)

### Perk: size = Base box (board 128)
| State | Art | Ring | Colour | Figma |
|---|---|---|---|---|
| Base | `perk-base.svg` 128 | - | #000000 fill | Base 1007:83043 |
| Lv 1 Bronze | `perk-t1.svg` 128 at 0,0 | 110 path, w5 inside (5 / 128) | linear #F7CEAA > #D98A5C > #A0522D > #6F341A > #BE7044 > #EEB48A | Usage 1007:83010, Frame Art 1007:83011 |
| Lv 2 Silver | `perk-t2.svg` 128 at 0,0 | 110 w5 + outer 128 w15 under a 123.2 black base (about 2.4 px visible edge) | linear #F2F2F2 > #5D5F66 | Usage 1007:83017, Frame Art 1007:83018 |
| Lv 3 Gold | `perk-t3.svg` 151 x 154 at -11, -12.8 | 110 w5 + ring-outer 150.3 x 153.7 + ring-band-2 118.7 x 121.3 | linear #F2DF57 > #F3AD3B > #F2DF57 | Usage 1007:83025, Frame Art 1007:83026 |
| Empty | `perk-t0.svg` 128 + plus | Bronze geometry, flat ring | #29292E (w5.7 at Base 146 = 5 at 128) | Loadout Perk empty 1174:121289 / 121290 |
| Locked | Silver art at opacity .4 | as Silver | - | grid cells 1174:122215 |
| Icon | masked figure (`loadout/pf2-icon-N.svg`) at -0.479, -0.1186, 1.889 x 0.992 Base units | - | - | Mask Clip 1007:83045, mask 1174:122212 |

Size 64 rows (1007:83051) are the same art at half size: use `size: 64`.

### Decisive / Special: size = icon box (Figma 144), the one standard (2026-12-15)
Figma (reference only): Decisive 1329:151736 / 151742 / 151748 / 151754, Special board 1343:109245 (7 icons). Same geometry in all 11; only the ring colour changes.
Code draws every layer; art SVGs carry the art only.

| # | Layer (Figma) | Spec (144 space) | Code |
|---|---|---|---|
| 1 | Base Shape | black, 128 x 128 at 8, 8 | `MV.base` in symbol `#sf-mv` |
| 2 | Decisive Ring / Special Ring | 114.6 x 114.6 at 14.7, 14.7; Decisive #FF4060, Special #C3FD0B (`--sf-ring`) | `MV.ring` in `#sf-mv` |
| 3 | Mask group: Union (MASK) + Clip Shape | Union = ring silhouette 114.6 (alpha mask); Clip Shape 276 x 134.4 at -68.2, -11.8 filled linear black, opacity 0 at y 45.5 to 1 at y 80.5 | mask `#sf-mv-union`, gradient `#sf-mv-shade`, in `#sf-mv` |
| 4 | Mask Clip (frame 144): Clip Shape (MASK) + art | Clip Shape 276 x 134.4 at -68.2, -11.8, white (open above the frame, V under the ring bottom); art vector about 100 x 89, feet on y 128, white | mask `#sf-mv-clip` on `<image class="sf__art">` |

- Empty: ring #29292E + plus (21.9 cross at 72, 72, white 55 %, 2.74). Locked: whole frame at opacity .4. No art: board mock figure (white) in the art slot; `icon: false` leaves the slot empty.
- Art files (white, art only, 144 viewBox): `mtx/assets/svg/skill/phranakhon/{bata-loob-pak,naka-bid-hang,salab-fan-pla,pak-look-toi}.svg` and `.../phranakhon/special/{axe-kick-r,flying-knee-l,question-mark-kick-r,spin-elbow-r,spin-punch-r,superman-punch,tornado-kick}.svg`, exported from the Figma Mask Clip frames (mask stripped). Old full icons: `.work-bak-sfstd-20261215/svg/`.
- Art paths per node: `tools/skilltree/build-v6.mjs` (PN_DECISIVE, GRANTED, PN_SPECIAL_ART) -> `styles.<id>.skillIcons`; `MTX_SKILL_FRAME.skillIcon(styleId, node)` returns it; pass it as `art`.
- Focus ring (Skill Tree `.tnode__focus`, Equip `.eqo__ring`): `MTX_SKILL_FRAME.focus(type)` gives `--fm` (outline mask) and `--fk` (ring box / frame size) from `skill-frame.css` `:root`. Decisive / Special: `skill-frame/mv-base.svg` (Base Shape, tight 128 box), k 1.0582 (= old ring gap 1.19 x 128 / 144): tree 84 face -> 88.9 ring, Equip 150 -> 158.7. Signature: `move-shape.svg`, k 1.1905. Perk unchanged (`perk-base.svg`).
- Change the frame in `skill-frame.js` (`MV`, sprite) and every screen follows: Skill Tree, Node Detail, Loadout, Equip overlay, Customize, Lobby Player Detail, Match Detail.

### Signature move slot: size = slot frame (board 135)
| Type | Ring band (Filled) | Node Detail label colour | Empty | Figma |
|---|---|---|---|---|
| Special | #C3FD0B | #C7F029 | ring #29292E + plus | Filled 1174:121373, Empty 1174:121379 |
| Decisive | #FF4060 | #FF4060 | ring #29292E + plus | Filled 1174:121391, Empty 1174:121397 |
| Signature | #9AA0AB | #4DA3FF | ring #29292E + plus | Filled 1174:121409, Empty 1174:121415 |

- Outer black shape 134.5 x 131.5 at 0, 1.7; ring band outer 115 x 114 at 10, 10.7, about 6.7 px wide (6.7 / 135).
- Plus: 23 px cross centred at 67.7, stroke white 55 %, 2.88 px.
- Figure (mock Mon Yan Lak) #E0DEDA, 43.2 x 72 at 45.7, 34.6. Same geometry for all three types; only the ring colour changes.
- Focus mask shape: `move-shape.svg` (outer only).

### Equipment Chip (equipped mark)
| Part | Spec | Figma |
|---|---|---|
| Flag | pennant 36 x 128.7 at 49, 38.5 of the 135 slot (left 36.3 %, top 28.5 %, w 26.7 %, h 95.35 % of `--sf`), drawn behind the frame so only the tip shows under it | Equipment Chip 1201:126755 in Special - Filled 1174:121373 |
| Fill | #0B090D (board adds bg-texture 10 % lighten, not drawn) | Union 1201:126750 |
| Stroke | 2 inside. Lv 1-2 and E: #FFF7E1. Lv 3: linear #F2DF57 > #F3AD3B (.82) > #F2DF57 (.98) | 1201:126772 (cream), 1201:126780 (gold) |
| Text | the equipped level 1-3, or "Equip" when the skill has no level (Special / Signature / Decisive; user 2026-12-09, was "E"), at 25cqw so it fits the pennant. Industry Bold 20, same colour as the stroke, centred at 18, 61 of the chip | 1201:126778, 1201:126786 |
Same ratios on perks (Base box). Option `equip: 1-3 | "E" | true` (true = equipped with no level, shows "E" like `"E"`), `equipLabel` for the aria label.
Long flag (user 2026-12-09, Figma 1201:126772): pennant 36 x 128.7, lengthened 44.5 upward behind the frame (top 28.5 % of the Base), so the tip under the frame looks the same as before and no gap shows when it slides down on hover. Lv 3 perk: the Gold ring point would cover the text, so the flag drops to top 40 %. The Lv 3 number is SVG text filled with `#sf-flag-gold-t` (CSS background-clip text broke up under the hover scale and drop-shadow).

Edge Label (user 2026-12-09, Figma 1214:167292 Option G): "LV 01" to "LV 03" or "Equip", Modi Thorson 11 of the 135 slot, rotated 45 deg along the top right edge, 8.5 outside it (centre 78.9 %, 21.4 %; perks 82 %, 18.3 %; Lv 3 perk 86 %, 14.3 %). Same colours as the flag (Lv 3 gold as SVG text). Every `equip` render outputs both `.sf__flag` and `.sf__elab`; Dev tools > Skill tree > Equipped tag picks Flag (default), Edge label or None, stored as `equipTag`, applied as `body.tag-edge` / `body.tag-none` (None hides every equipped mark).

## Usage
```js
MTX_SKILL_FRAME.html({ type: "perk", tier: 2, size: 128, icon: "mtx/assets/svg/loadout/pf2-icon-3.svg" })
MTX_SKILL_FRAME.html({ type: "perk", state: "empty", size: 131.4 })
MTX_SKILL_FRAME.html({ type: "decisive", size: 144, art: MTX_SKILL_FRAME.skillIcon("phranakhon", node) })  // base > ring > shade > art
MTX_SKILL_FRAME.html({ type: "decisive", size: 135 })              // no art yet: mock figure in the art slot
MTX_SKILL_FRAME.html({ type: "special", state: "empty", size: 84 })
MTX_SKILL_FRAME.html({ type: "signature", size: 200, icon: false }) // ring only (own icon on top)
```
Options: `type` perk | special | decisive | signature, `state` filled | empty | locked, `tier` 1-3 (perk), `size` px, `equip` level or "E" + `equipLabel` (Equipment Chip),
`art` (Decisive / Special white art src, drawn in the Mask Clip slot), `icon` (perk figure src; Signature: an image src replaces the mock figure; `false` hides the mock), `cls`, `style`, `attrs`, `selected` (adds `is-selected`, the screen draws its own focus ring).
Output: `span.sf.sf--perk|sf--move.sf--<type>.is-<state>` with `--sf` (and `--sf-ring` for moves). Position it from the screen's CSS.
Don't add frames by hand: new screens call the component. If the board changes, re-export the Usage Frame Art nodes into `assets/svg/skill-frame/` and the move paths into `skill-frame.js`.

## Where it is used (2026-12-04)
| Place | Before | Now |
|---|---|---|
| Loadout hub perk slots (`screen-loadout.js` pfArt) | pf2-base + pf2-tier-N + plus, from the Loadout Perk instance | Perk, Base 131.4 |
| Loadout grid perk cells | same, Base 76.8 | Perk, Base 76.8, locked = Silver .4 |
| Loadout move slots (clusterHtml) | `sp/dc/sg-slot-a/b.svg`, `sp-slot-empty.svg` 188 | Move, 188 in the .72 cluster = 135 on screen |
| Loadout grid move cells | `sp/dc/sg-tile-a/b.svg` 78.7 | Move, 78.7 |
| Loadout grid equipped mark | slot key glyph top left (D-pad / 1-4, `.tl-tag`) | Equipment Chip flag: perk = equipped level, moves = E; Swap logic unchanged |
| Skill tree equipped mark (perk / moves) | 7 px gold diamond / perk nested diamond top right | Equipment Chip flag under the face: perk = equipped level (`MTX_LOADOUT.equippedLevel`), moves = E; other node types keep the diamond; on focus / hover the face scales 1.18 but the flag keeps its size and slides down 27 % of its height so the text clears the focus ring |
| Skill tree owned perk | `perk-frame-1/2/3.svg` (old MTX / Perk Frame 719:80514, Lv 1 copper / 2 silver / 3 gold, x .74) + `perk-icon-N` | Perk, Base 88, tier = level, pf2 icons; focus mask `perk-base.svg` |
| Skill tree owned moves | `dc/sp/sg-slot-a/b.svg` 84 | Move, 84; focus mask `move-shape.svg` |
| Node Detail card | `node-detail/frame-<kind>.svg` 200; perk `perk-frame-N` x 194/124 | Move 200 (icon: false, card icon on top); Perk Base 160 centred 227,137, tier = Lv tab |

| Customize Style preset slots (`screen-customize.js`) | `move-hex-N` / `move-decisive-N` 66 / 74 | Move 66, Decisive 74, Active perk = Perk Base 56 Lv 1 |
| Customize move grid tiles | `move-hex-N` / `move-tile-N` 104, locked .06 | Move 104, Active perk = Perk Base 88.4; locked keeps the .06 veil |
| Customize Mastery skill panel | copied the tile img src | copies the tile Skill Frame at 150 (perk Base 127.5) |
| Lobby Player Detail slots (`screen-lobby.js` sbCard) | `standby/dec1-4.png`, `hex1-4.png` on `slot.png` | Move 52, Active perk = Perk Base 44 (tier = slot, mock); `slot.png` box kept |
| Match Detail cards (`screen-matchdetail.js`) | 32 px `move-hex-N`, decisive = style art `dec-korat-N` / `dec-phranakhon-N` | Move 32, perks = Perk Base 28 (tier by slot, mock) |

Note: every move now shows the board mock figure; the per-move icons (move-hex, move-tile, standby PNG, Match Detail style decisive art) are no longer drawn. A real icon can be passed with `icon: src` once per-move art exists.
Old assets kept for those and for rollback: `loadout/pf2-*`, `loadout/*-slot-*`, `loadout/*-tile-*`, `loadout/perk-frame-*`.
