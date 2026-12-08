---
name: MTX (Muay Thai Xtreme)
description: Controller-first fight game menus. Near-black panels, gold focus, red slash, numbers you read from the couch.
colors:
  surface-void: "#050505"
  surface-frame: "#1a1a1a"
  surface-card: "#0b1018"
  surface-chip: "#16181f"
  surface-raised: "#272727"
  surface-card-dark: "#020202"
  surface-scrim: "rgb(0 0 0 / .5)"
  line-1: "#373737"
  line-2: "#4e4e4e"
  line-3: "#454545"
  line-bright: "#c1c1c1"
  text-1: "#f6f1eb"
  text-2: "#e0deda"
  text-muted: "#acacbb"
  text-subtle: "#9da4a5"
  text-dim: "#6c6c6c"
  text-off: "#4e4e4e"
  text-ink: "#16181f"
  text-ink-2: "#27282d"
  text-cta: "#1e1e1d"
  gold: "#f6df2f"
  gold-2: "#f2df57"
  gold-3: "#f4dd2f"
  amber: "#f3ad3b"
  amber-2: "#f7bb2b"
  red: "#ff0027"
  red-slash: "#c8133f"
  red-3: "#ed153f"
  red-dark: "#680920"
  green: "#00fd86"
  mint: "#4dffd9"
  cream: "#f5e5b5"
  style-red: "#e6003f"
  track-r: "#f5e5b5"
  track-e: "#ff0027"
  track-s: "#6100ff"
  glyph-a: "#35d900"
  glyph-b: "#e00000"
  glyph-x: "#223bd6"
  glyph-y: "#f5e414"
typography:
  display:
    fontFamily: "Modi Thorson, Russo One, Arial Black, Impact, sans-serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 0.78
    letterSpacing: "0em"
  display-cta:
    fontFamily: "Modi Thorson, Russo One, Arial Black, Impact, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
  ui-hint:
    fontFamily: "Industry, Saira Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1
  ui-value:
    fontFamily: "Industry, Saira Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.019em"
  ui-label:
    fontFamily: "Industry, Saira Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.01em"
  ui-small:
    fontFamily: "Industry, Saira Semi Condensed, Arial Narrow, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.019em"
rounded:
  xs: "1px"
  sm: "2px"
  md: "3px"
  tag: "4px"
  pill: "999px"
spacing:
  hairline: "3px"
  tight: "7px"
  glyph-gap: "10px"
  row: "22px"
  hint-gap: "41px"
  edge-x: "59px"
  edge-hud: "61px"
components:
  button-cta:
    backgroundColor: "{colors.gold-2}"
    textColor: "{colors.text-cta}"
    typography: "{typography.display-cta}"
    rounded: "{rounded.sm}"
    padding: "0 24px 0 28px"
    height: "56px"
  button-cta-done:
    backgroundColor: "{colors.surface-chip}"
    textColor: "{colors.text-subtle}"
    rounded: "{rounded.sm}"
    height: "56px"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-1}"
    rounded: "{rounded.md}"
  mode-card:
    backgroundColor: "{colors.surface-card-dark}"
    textColor: "{colors.text-off}"
    typography: "{typography.display}"
    width: "441px"
    height: "175px"
  mode-card-focused:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.text-ink-2}"
  tag:
    backgroundColor: "{colors.gold-2}"
    textColor: "{colors.text-ink}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.tag}"
    padding: "0 12px"
    height: "28px"
  glyph:
    backgroundColor: "{colors.surface-chip}"
    textColor: "{colors.text-1}"
    rounded: "{rounded.pill}"
    size: "21px"
  hint:
    textColor: "{colors.text-1}"
    typography: "{typography.ui-hint}"
    height: "44px"
---

# Design System: MTX (Muay Thai Xtreme)

## Overview
A dark fight-night menu on a fixed 1920x1080 canvas, driven by a gamepad. Photographic gym and fighter art sits behind near-black translucent panels. One warm accent, gold, marks what is focused or what to press. A red slash band gives the brand its cut. Everything else is quiet grey so the gold and the numbers carry the screen.

Mode: Operate. Clarity at TV distance beats ornament. Brand lives in the display font, the gold CTA, the red slash and the scratch texture.

Source: `mtx/css/tokens.css`, `mtx/css/components.css`, `mtx/css/screens.css`, `mtx/css/base.css`. Values were taken from raw Figma layers; keep both in step.

## Colors

### Primary: Gold (focus, action, reward)
- `gold #f6df2f`, `gold-2 #f2df57`, `gold-3 #f4dd2f`, `amber #f3ad3b`.
- `--grad-gold` (100deg, gold-2 > amber > gold-2) fills the CTA and the focused mode card, with the white scratch texture multiplied on top.
- Gold means: you are here, press this, you earned this. Wallet credit, tags, today on the calendar, scrollbar thumb, reward counts.

### Secondary: Red (brand cut, danger, loss)
- `red #ff0027`, `red-slash #c8133f`, `red-3 #ed153f`, `red-dark #680920`.
- The slash band (`.slash`) on screen edges, the default Tactical style colour `--style-color #e6003f`, negative deltas, the B button.

### Tertiary: Green (gain)
- `green #00fd86`, `mint #4dffd9`.
- Positive deltas only: stat up, pending points, new good perk. Never a fill colour for panels.

### Track colours (R / E / S)
- R `#f5e5b5` cream, E `#ff0027` red, S `#6100ff` violet. Used on level chips and Track Badge; the letter on the badge is always ink black.

### Neutral (surfaces and text)
- Surfaces dark to light: `void #050505`, `card-dark #020202`, `card #0b1018`, `chip #16181f`, `frame #1a1a1a`, `raised #272727`, `scrim rgb(0 0 0 / .5)`.
- Lines: `#373737`, `#454545`, `#4e4e4e`; `#c1c1c1` for the rare bright keyline.
- Text: `text-1 #f6f1eb` warm white (never pure white for body), `text-muted #acacbb`, `text-subtle #9da4a5`, `text-dim #6c6c6c`, `text-off #4e4e4e`. Ink `#16181f` / `#27282d` on gold.

### Named Rules
**The One Gold Rule.** Only one thing per area wears gold at a time: the focus, or the primary action. Gold is never decoration.
**The Delta Rule.** Green up, red down, white neutral. No other colours for change.

## Typography
- **Display: Modi Thorson** (one weight). Screen titles, mode card titles (40px, line-height .78), CTA labels (30px, 24px small), level badges, tab labels. Always uppercase.
- **UI: Industry** 400 / 500 / 600 / 700 / 900, bundled files only (no `local()`). Everything else. Uppercase for labels, hints, values.

### Hierarchy
- Display title 40px / CTA 30px Modi Thorson.
- Stat big 32px Industry 700, gold.
- Card head 24px Industry 700.
- Value 20px Industry 600, -0.019em.
- Hint 18px Industry 700.
- Label 15-16px Industry 600.
- Small / XP 14px Industry 500, `text-muted`.

### Named Rules
**The Cap-Centre Rule.** Text inside a chip, tag, badge, pill or button is centred on the box axis by its cap height, not its line box: `text-box: trim-both cap alphabetic` with `line-height:1` and flex centring. Never fix it with padding-top nudges.

## Layout
- Fixed 1920x1080 canvas, absolute placement copied from Figma, scaled as a whole.
- Edges: brand top-left (46, 34); player HUD top-right (right 61, top 51); hint bar bottom-left (left 59, bottom 23, height 44); social bar bottom-right (right 61, bottom 31).
- Rhythm: 3px between stacked chips, 7px tight groups, 10-11px glyph to label, 22px CTA inner gaps, 41px between hints.
- Lists scroll vertically with the shared `.scrollbar` (7px, gold thumb); the native bar is hidden.

## Elevation & Depth
- Flat by default. Depth comes from layers: background art, scrim panels (`rgb(0 0 0 / .5)`), then cards.
- Scratch texture (`.tex::before`, opacity .1-.5, normal or screen blend) gives surfaces grit. Background stacks follow `docs/BACKGROUND-RULES.md` (order, opacity, blend, blur copied from Figma).
- Glow only on state: focused tab glows in the style colour, equipped reward glows gold, CTA ready glows gold on hover.

## Shapes
- Square-cut. Radii are tiny: 1px chips, 2px CTA, 3px cards and panels, 4px tags. Pills only for glyphs, avatars and pager dots.
- Cards use an inset 1px `line-1` keyline instead of a border.
- The slash: band with a 112px angled cut and a wedge, mirrored for the top edge.

## Components

### Focus ring
The signature state. `.focus-ring::after` paints `--grad-focus` (cream > peach > violet > blue > mint) as a 4px masked frame (`--focus-w`, 3px and 2px variants, `--out` to sit outside). It fades in with `.is-focused`. Every focusable thing uses it or an equal gradient edge (tree nodes, tab cards). Mouse hover and controller focus show the same state.

### CTA button
Gold gradient + multiplied scratch + A glyph + Modi Thorson label, 255x56 (small 285x46). States: ready (hover brightens, gold glow), holding (scale .97, hold fill), unlocked (flash), done (dark chip, grey label, check icon, no glyph), locked.

### Hint bar
Bottom-left row of `glyph + LABEL` pairs, 18px Industry 700 uppercase, 41px apart. Labels come from data (`mtx/js/data/hints.js`, by screen and state); never hard-code. Every visible action has a hint; disabled hints get `.is-off`. Glyphs swap per device: Xbox colours, PlayStation shapes and colours, keyboard keycaps in plain white.

### Glyph
21px pill on `surface-chip` with a 1px `line-1` ring; letter in the button colour. md 28px, lg 37px, sticks 31px with direction ticks, triggers as bumper shapes.

### Cards
- **Tile / card:** `surface-card`, 3px radius, inset keyline, scratch texture .3.
- **Mode card:** 441x175, near-black at rest with `text-off` title; focused = gold gradient, ink text, fist art at .45 multiply, pager dots appear. Locked = lock icon over a 70% chip scrim, never turns gold.
- **Management card:** one shared renderer for Manager / Sponsor, tier 1-5 by rarity colour (Tier Tag), Track Badge R/E/S, front/back flip.

### Chips, tags, level chip, wallet
- **Tag:** gold-2 fill, ink text, 28px, 4px radius. News tag amber, timer tag with icon.
- **Level chip:** track-colour badge with Modi Thorson letter + dark body with label and value. Mini variant in the profile card.
- **Wallet:** rank badge + rows of icon chip and value; credit value gold.

### States (shared classes)
- `.is-focused` - focus ring or gradient edge, slight scale (1.06-1.08) on icons/nodes.
- `.is-selected` / `.is-active` - style colour or gold fill.
- `.is-locked` - grayscale art at .15-.35 opacity, dark scrim, lock icon, `text-off`.
- `.is-done` / `.is-claimed` - dimmed, check mark, `text-dim`.
- `.is-new` - gold small text.
- `.is-equipped` - 2px gold inset + soft gold glow.
- `.is-today` - gold fill on day number with gold glow.

### Dialog and result card
Modal over a black .55 scrim; result rows slide in from the right, values count up to fixed deadlines (1.8s total). Delta tag only on rows whose value changes.

## Do's and Don'ts
- **Do** show progress as numbers: "12 / 20", "80%", "LV 23". **Don't** use progress bars or meters. (Debt: the default HUD hides the level-chip fill; bars still exist in the HUD style experiments in `hud-style.css`, in `.stat-card__bar` on the Social reputation card, in the CTA hold fill and in some Figma track bars. Replace them with numbers when you touch them.)
- **Don't** use graffiti decoration, brush strokes or paint splatter. Grit comes only from the scratch texture. (Exception: hand-drawn marks on the Career calendar.)
- **Don't** use "·" in any label or layer name; use a plain space only. No " | " or " - " as separators either; they read as generated text. A minus sign on a value is fine: "-999", "-12 RP". (Fixed 2026-12-03: rank tooltip now "Regional Tournament III 612 RP". About 400 more "·" remain in other screens and dev panels.)
- **Don't** put "( )" in labels; join with a space.
- **Do** centre chip, tag and badge text on the cap height (Cap-Centre Rule).
- **Do** keep gold for focus and the primary action only (One Gold Rule).
- **Do** give every focusable element the gradient focus ring, and make hover equal focus.
- **Do** pair every on-screen action with a hint, from the hint data.
- **Don't** use pure white body text; use `text-1 #f6f1eb`.
- **Don't** round corners past 4px on panels and buttons.
