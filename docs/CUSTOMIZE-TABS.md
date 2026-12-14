# Character Customize: tabs and options (data set)

Source: Figma `eKm2meOcqHG0cFBt4eoWQr`, page Prototype `387:41901`, read 2026-12-11.
These counts are what the current frames show, not final game data. Items marked "(scroll)" continue below the visible area.

## Groups (Figma sections)
| Section | Id | Tabs |
|---|---|---|
| Customize | `1296:157486` | Preset, Head, Body |
| Cosmetic | `1296:157487` | Gloves, Shorts, Prajied, Mongkol, Tattoos |

In the current frames all 5 cosmetic types sit under the top tab "Kit". Tattoos has its own top tab.

## Controls (every screen)
| Input | Action |
|---|---|
| LB / RB | top tab: Preset / Head / Body / Kit / Tattoos |
| LT / RT | sub tab (Head, Kit, Tattoos) |
| A | select |
| B | back |
| RS | rotate the character |
| X | reset (only on Head - Head/Face) |

Control types:
- **Grid:** cards in 4 columns (180-190 px), with a focus ring and a small "equipped" icon at the top right.
- **Slider:** a row with a 0-100 value. The default is 50.
- **Row:** a field or an expandable row.

---

## 1. Customize

### 1.1 Preset
Frames: Preset `1296:151280`, Preset - Country `1296:154617`

| Group | Option | Control | Values in frame |
|---|---|---|---|
| Info | Name | text row | SX.MTX |
| Info | Aka (nickname) | text row | THE MIGHTY |
| Info | Country | row, opens Country page | THAILAND + flag |
| Gender | Male / Female | 2 cards | Male selected, Female locked |
| Preset | Face / body preset | 3 avatar cards | card 2 selected (all 3 use the same image) |

Country page: a 4-column grid of flags with 16 countries:
- Thailand, Japan, China, Australia
- United Kingdom, Ukraine, Lithuania, Italy
- Spain, Brazil, Wales, Mexico
- South Africa, USA, Albania, Serbia

Hints: Back, Select, Rotate.

### 1.2 Head
Sub tabs (LT/RT): **Skin**, **Head & Face**, **Eyes**, **Hair & Facial Hair**.

#### Skin
Frame `1296:151561`

| Option | Control | Count |
|---|---|---|
| Skin tone | swatch grid | 4: FFEDD6, D2B6A1, 4D331E, 331F0F |
| Color (skin tint) | swatch grid | 8 visible (2 rows), more if you scroll |

#### Head & Face
Frame `1296:151754`. All of these are sliders with values from 0 to 100.

| Option | Value in frame |
|---|---|
| Head Size | 52 |
| Head Height | 50 |
| Head Protrusion | 0 |
| Brow Shape | 50 |
| Brow Height | 50 |
| Brow Width | 50 |
| Brow Protrusion | 50 |
| Nose Width | 50 |
| Nose Bridge | 50 |

9 sliders, plus a scrollbar that suggests more. Hints: Back, Rotate, Reset.

#### Eyes
Frames: Eyes_1 `1296:152247` (scroll top), Eyes_2 `1296:152032` (Eye Colors open)

| Option | Control | Count |
|---|---|---|
| Eye Colors | expandable row, opens a grid | 8 |
| Eye Shape | slider | 50 |
| Eyes Height | slider | 50 |
| Eyes Depth | slider | 50 (only in Eyes_1) |
| Eyebrows | grid | 4 visible (scroll) |
| Eyebrow Color | grid | 4 visible (scroll) |

#### Hair & Facial Hair
Frames: Hair_1 `1296:152473` (all rows closed), Hair_2 `1296:152655` (Hairstyles open)

| Option | Control | Count |
|---|---|---|
| Hairstyles | expandable row, opens a grid | 8 |
| Hair Colors | expandable row | color dot (grid not drawn) |
| Facial Hair | expandable row | thumbnail (grid not drawn) |
| Facial Hair Colors | expandable row | disabled (grey) in Hair_1, hidden in Hair_2 |

Loose asset: `Head - Hair - hair swatches` `1296:157484`

### 1.3 Body
Frame `1296:152918`

| Option | Control | Count / value |
|---|---|---|
| Body Type | grid of body renders | 4 |
| Body Mass | slider | 50 |
| Muscle Definition | slider | 50 |

---

## 2. Cosmetic
All cosmetic tabs use the same item grid: 4 columns x 3 rows = 12 cards of 180 px.

Each card has:
- the item art
- a rarity strip at the bottom with a corner mark
- a lock overlay when the item is locked

Rarity colours in the frames:

| Rarity | Colour |
|---|---|
| Normal | #9DA4A5 |
| Standard | #C3FD0B |
| Rare | #6100FF |
| Legendary | #F3AD3B |

### 2.1 Gloves
Frame `1296:153103`. Sub tab 1 of 4 under Kit.

| Slot | Rarity | State |
|---|---|---|
| 1 | Standard | selected |
| 2 | Standard | |
| 3 | Legendary | |
| 4 | Legendary | |
| 5 | Rare | |
| 6, 7, 8 | Normal | |
| 9-12 | Normal | locked |

8 unlocked and 4 locked.

### 2.2 Shorts
Frame `1296:153395`. Sub tab 2 under Kit.

This is a copy of Gloves and still shows glove art. Real data is missing.

### 2.3 Prajied (arm band)
Frame `1296:153687`. Sub tab 3 under Kit.

This is a copy of Gloves and still shows glove art. Real data is missing.

### 2.4 Mongkol (head band)
Frame `1296:153979`. Sub tab 4 under Kit.

This is a copy of Gloves and still shows glove art. Real data is missing. The camera is framed on the head.

### 2.5 Tattoos
Frame `1296:154271`. Own top tab.

| Sub tab (zone) | Visible in frame |
|---|---|
| Chest | 12 cards: 1 unlocked (skull), the rest locked |
| Back | not drawn |
| Arm Left | not drawn |
| Arm Right | not drawn |

Loose asset: `Tattoos - zone labels` `1296:157485`

---

## Open data questions
- **Slider range:** is it 0-100 for every slider, and what step size?
- **Eyes:** is Eyes Depth in or out?
- **Facial hair colors:** what is the rule for disabling it (for example, no facial hair selected)?
- **Shorts, Prajied and Mongkol:** what are the real item lists and how many of each?
- **Tattoos:**
  - Can one zone hold more than 1 tattoo?
  - Do tattoos have a colour or size option?
- **Locked items:** what is the unlock source (level, store price, quest)? The screens don't show it.
- **Preset vs Head and Body:** does choosing a preset overwrite every value in Head and Body?
- **Female:** when does it unlock?
