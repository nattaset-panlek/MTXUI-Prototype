# Profile content icons: 3x3 sheet prompts (2026-12-08)

Used by the Edit Layout picker cards (Figma 1184:132995, card icon box 155 x 155).
One generation gives 9 icons. Cut the sheet into 9 equal squares.
Sheet A = the 9 contents a slot can take. Sheet B = the 2 fixed cards plus spares.

## Sheet A: picker contents

```
A 3x3 grid icon sheet of 9 game UI icons, pure white flat symbols on a solid pure black background, square 1:1 image, equal cells, each icon centred in its cell with wide even padding, no grid lines, no borders, no text, no letters, no numbers.
Style: bold minimal glyph icons for a Muay Thai fighting game menu, thick clean strokes and solid fills, sharp geometric edges, consistent stroke weight and visual size across all 9, readable at 64 px, single colour white only, no gradient, no shading, no glow, no texture, no brush or spray marks.
Row 1, left to right:
1 Competitive rank: a pointed shield badge with three stacked chevrons inside.
2 Achievements: a hexagon medal with a star in the centre and two short ribbon tails below.
3 Walkout song: a music note in front of a small round speaker with two sound arcs.
Row 2:
4 Championship belt: a front view fight belt, large oval centre plate with a small crown on top, short straps on both sides.
5 Last fight: two boxing gloves crossed in an X.
6 Career best: a trophy cup with a small upward arrow on its body.
Row 3:
7 Tactical style: three small rhombus tiles in a row, the middle one raised, like a style selector.
8 Style mastery: a Muay Thai mongkhon headband loop seen from the front with a small star above.
9 Empty slot: a dashed square outline with rounded corners and nothing inside.
```

Negative prompt (if the tool has one):

```
colour, gradient, 3D, shading, glow, texture, brush strokes, splatter, graffiti, grunge, sci-fi, neon, text, letters, numbers, watermark, frame, grid lines, photo, realistic
```

## Sheet B: fixed cards and spares

```
A 3x3 grid icon sheet of 9 game UI icons, pure white flat symbols on a solid pure black background, square 1:1 image, equal cells, each icon centred in its cell with wide even padding, no grid lines, no borders, no text, no letters, no numbers.
Style: bold minimal glyph icons for a Muay Thai fighting game menu, thick clean strokes and solid fills, sharp geometric edges, consistent stroke weight and visual size across all 9, readable at 64 px, single colour white only, no gradient, no shading, no glow, no texture, no brush or spray marks.
Row 1, left to right:
1 Name card: an ID card with a simple head and shoulders silhouette on the left half.
2 Fight record: a scoreboard panel split into three blocks.
3 Style levels: three vertical bars of different heights side by side.
Row 2:
4 Overall rating: a circle badge with one bold upward chevron.
5 K.O. rate: a single boxing glove hitting a burst star.
6 Win streak: three chevrons pointing right in a row.
Row 3:
7 Ranked mode: a crossed pair of Muay Thai arm bands, the prajiad.
8 Fight date: a calendar page with a small glove mark.
9 Locked: a padlock.
```

## Use

- Export each cell as PNG on transparent: remove black with luminance-to-alpha, keep pure white.
- Place in the card icon box (155 x 155) with about 24 px padding, fill #fff7e1 like the current glove placeholder.
- File names: `profile-icon-<content>.png`, e.g. `profile-icon-rank.png`.
