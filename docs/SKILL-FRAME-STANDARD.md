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
| `icon` | path of the skill's own 256 PNG, `mtx/assets/img/skills/<Style>/<Type>/<id>.png`. None = missing-art placeholder |
| `icons` | perk only: `[lv1, lv2, lv3]` = `<Type>/<perk id>-lv1.png`, `-lv2.png`, `-lv3.png` |
Build sources: PN_DECISIVE (family art), GRANTED and PN_SPECIAL_ART map nodes to icon ids. Without a map, a node uses `<Type>/<node id>.png` when that file exists. Perks use `<perk id>-lv1..3.png`. Nodes with no file get no icon and show the placeholder.

### Props
`slot({ styleId, id | node, frameType (fallback when the id is not in the data), tier 1-3, artTier, state filled | empty | locked, size, equip, equipLabel, cls, style, attrs, selected })`.
`size` = the 144 icon box for every frameType (Base 128 at 8,8 = .889 of it), so one size gives equal slots. `html(props)` renders the same from plain `{ type, icon }`; `record(styleId, key)`, `iconOf(record, tier)`, `focus(type, tier)` (focus ring vars).

### frameType table (`FRAMES` in skill-frame.js: a new type = one entry)
| frameType | Shape | Variants | Ring / frame | Node Detail colour | Figma |
|---|---|---|---|---|---|
| decisive | mv (Base + Ring + shade + Mask Clip art) | - | #FF4060 | #FF4060 | 1329:151736-151754 |
| special | mv | - | #C3FD0B | #C7F029 | 1343:109245 |
| signature | mv | - | #9AA0AB | #4DA3FF | Move Slot swatch 1174:121405; 144 icon frames: group 1380:143606 "Signature Move Icons - Phranakhon" (2026-12-16, two fighters) |
| attribute | mv, drawn at scale .8 | - | #3FD28B | #3FD28B | Skill Tree Attribute green (`.tnode--stat` glow). Added 2026-12-15; no Attribute frame in Figma yet. Art drawn full-frame (144 space) under the open-top Mask Clip like other moves (user 2026-12-15, Figma reference 1329:151635); each icon size and place comes from the Figma Attribute Slot (SVG source = 144 viewBox). Focus ring k x .8. Has the Mask group shade like other moves (user 2026-12-15; `shade: false` / `#sf-mv-flat` stays available but unused). Figma reference slots: group 1355:114475 (Base, Ring, Shade, Mask Clip > Mask group > Clip Shape + Icon). Used by owned Attribute nodes in Skill Tree and the Node Detail panel (node-detail.js SF_KINDS) (stat -> attribute in MV_TYPE). Icons: `<Style>/Attribute/<node id>.png`. Phranakhon has 9 (from Figma group 1355:114370, SVG sources in `mtx/assets/svg/skill/phranakhon/attribute/<node id>.svg`, square-fitted); Punch, Kick and Elbow Power have none yet (placeholder). Prompts: docs/ATTRIBUTE-ICON-PROMPTS.md |
| perk | perk (Base 128 + tier frame + icon 116 at 6,6) | tier 1 Bronze / 2 Silver / 3 Gold (`perk-t1..3.svg`), empty `perk-t0` + plus, locked = Lv 2 frame at .4 | gradients per tier | - | Perk Icons 1333:108989, Perk Frame 1007:83007 |

### Sizes per screen (one size for every type)
Skill Tree 92 (focus ring 92 x k), Node Detail 200, Loadout hub 135.4 (188 in the .72 cluster), Loadout grid 78.7, Equip 150, Customize preset 72 / grid 104 / panel 150 (legacy overlay, now opened as Loadout), Lobby Player Detail 52, Match Detail 32.
Focus ring: `focus(type, tier)` -> `--fm` mask + `--fk` (moves mv-base.svg 1.0582, perk perk-base.svg 1.0582, perk Lv 3 1.1313).

### Skill icons: one PNG per skill (2026-12-15)

The prototype loads one file per skill. There are no sprite sheets any more.

| Folder (`mtx/assets/img/skills/`) | Files |
|---|---|
| `Phranakhon/DecisiveMove/` | `bata-loob-pak.png`, `naka-bid-hang.png`, `salab-fan-pla.png`, `pak-look-toi.png` |
| `Phranakhon/Special/` | `flying-knee-l.png`, `spin-elbow-r.png`, `superman-punch.png`, `tornado-kick.png`, plus `question-mark-kick-r.png`, `spin-punch-r.png`, `axe-kick-r.png` (no tree node yet) |
| `Phranakhon/Signature/` | `knee-leg-catch.png`, `amped-straight-punch.png`, `amped-body-kick.png`, plus `elbow-leg-catch.png` (no tree node yet) |
| `Phranakhon/Perk/` | `pn_trip-lv1.png` to `-lv3.png`, `pn_cc-lv1..3`, `pn_flaw-lv1..3` |

- Each file is 256 x 256, 1:1, transparent, art only. The frame comes from frameType (skill-frame.js), so one file serves every state and size.
  - Moves: the 144 icon space of the white art scaled to 256.
  - Perk: the 116 perk-icon box scaled to 256 (art from `mtx/assets/img/perk/<id>-lvN.webp`).
- Folder names are case sensitive: always `Phranakhon` with a capital P.
- Skill record: `icon: "mtx/assets/img/skills/Phranakhon/Special/superman-punch.png?v=ic1"`. Perks also carry `icons: [lv1, lv2, lv3]`.
- Render: moves = one `<image href>` (144 x 144) under the Mask Clip. Perk = one `<img>` in the 116 art box.
- Build: `node tools/skilltree/build-sprites.mjs` renders the PNGs from the art sources with headless Chrome or Edge (no npm). Then run `node tools/skilltree/build-v6.mjs`, which points the records at the files, and bump `?v=ic` in build-v6 (ICON_V) and the `skills-data.js` `?v=`.
  - `--sheets` also writes grid sheets (`sheet.png` + `sheet.json`) for export only. The prototype does not read them, and a normal run deletes them.

**Add a new skill icon:**
1. Put a 256 PNG named `<id>.png` in the type folder (`DecisiveMove`, `Special`, `Signature` or `Perk`). Either add its art source to `STYLES` in build-sprites.mjs, or drop the PNG in by hand.
2. In build-v6.mjs, map the node to that id (PN_DECISIVE, PN_SPECIAL_ART). If the file is named after the node id itself, for example `Signature/pn14_sgm1.png`, no mapping is needed.
3. Run build-v6 and bump `?v=`.

**New style:** add `STYLES.<styleId> = { folder, types: { ... } }` in build-sprites.mjs, then follow the same steps.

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

## Missing art (placeholder)

When a slot's art can't be resolved, the art slot shows `mtx/assets/img/skills/_placeholder/missing-image.png` (the user's file, 256, white on transparent) inside the normal frame of its frameType and tier. The board mock figure and the pf2 mock perk icon are no longer used as fallbacks.

Triggers:
- no `icon` / `icons` in the record. build-v6 writes an icon only when the PNG file exists,, so a missing file gives no icon (11 Phranakhon perks today).
- the icon is not a path;
- the file fails to load (`onerror` on the img / image swaps in the placeholder).

Behaviour:
- Moves: the placeholder sits at 24,24 96x96 in the 144 space, not under the Mask Clip. Perks: it uses the 116 art box.
- `icon: false` still means no art at all, and empty slots still show the plus.
- The slot gets `data-skill="<id>"` and `data-missing-art="<id>"`. A slot with no record (mock data) uses `no-id`. `console.warn("[skill-frame] missing art: <id> (<frameType>)")` logs once per id.
- List them with `MTX_SKILL_FRAME.missing()` → `[{id, type}]`.

## PNG layers (for engine / frontend)

Every file is 256 x 256 with a transparent background. `tools/skilltree/build-sprites.mjs` writes all of them in one run: the icon files and the frame layers. The frame layers are rendered from `skill-frame.js` and `skill-frame.css` themselves, so they match the prototype.

**Icons, one file per icon** (the files the prototype loads):
- `mtx/assets/img/skills/Phranakhon/DecisiveMove/<id>.png` (4)
- `.../Special/<id>.png` (7)
- `.../Perk/<perk>-lv1.png`, `-lv2.png`, `-lv3.png` (9)
- `.../Signature/<id>.png` (4). Source: Figma Prototype 387:41901 white Vector layers, fill set to #FFF, fitted into the 144 space: height up to 92, width up to 132, centred on x 72, feet on y 128 (the Decisive / Special set: about 98-134 wide, feet on y 123-128). SVG sources: `mtx/assets/svg/skill/phranakhon/signature/`.

Moves are white art only. Perks are the coloured perk art from `mtx/assets/img/perk/*.webp`.

**Frame layers** live in `mtx/assets/img/skills/_frame/`. Stack them bottom to top.

| frameType | Layer order, bottom to top | Masked | Icon box in the 256 |
|---|---|---|---|
| decisive, special, signature (`<type>/`) | `base.png` (Base Shape, black) > `ring.png` (FRAMES ring colour) > `shade.png` (Clip Shape gradient, transparent to black, y 45.5 to 80.5 of 144; already masked by the Union) > icon PNG | The icon is masked by `art-mask.png`, white = keep. The mask is open above the frame, so the art can rise out of the top. | The full 256 at 0,0. Scale: 144 slot space to 256, x 1.7778. |
| perk (`perk/`) | `frame-empty.png` (t0), or `frame-lv1.png` (Bronze), `-lv2` (Silver) or `-lv3` (Gold), each with its Base included > icon PNG | None | 192 x 192 at 32,32 (the 116 perk art box). |

Perk scale: the Gold frame reaches past the 144 box, so the perk layers use x 1.6552 per slot unit (192 / 116). That is .931 of the move scale, 6.9% smaller.
- In the 256 canvas, the slot box is 238.3 at 8.83 and the Base 128 is 211.9 at 22.1.
- Gold spans y 0.9 to 255.8.

**Check:** `_frame/stack-preview.png` shows the PNG stack in the top row and the live slot in the bottom row. Columns: Decisive, Special, Signature (Knee Leg Catch), Perk Lv 1, Lv 2, Lv 3.

Pixel diff, top row against bottom row:
- Moves: no more than 11 px over 8/255.
- Perk Lv 3: 43 px at the antialiased edge from the sub-pixel offset.
