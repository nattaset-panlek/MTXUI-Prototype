# VFX Hit Family: Stagger / Block Break / Knock Out

One system with three intensity levels. Each level ADDS 1-2 layers on top of the one below; it never replaces anything.

## Shared rules (all three)
- Layer stack, bottom to top: Mock video -> Gamma Fix -> Screen grade (adjustment layer) -> Main VFX nest (Linear Dodge Add) -> UI (always on top)
- Never touch or move the mockup camera. No camera shake, no lens distortion on the mock.
- Hit at 0.8s. Attack fast (2-4 frames). Decay with lerp-like easing (continuousBezier).
- Exit: blur up + fade out together. Never a hard cut.
- No mono / black-and-white footage, no screen shake or wobble of any kind.
- Feel must read DANGEROUS, not magical: avoid sparkly prism, chroma ring, bokeh, gold glints; prefer hard short flash, thin hard streak, dark red edge pulse, exposure drop.
- Palette: warm gold light + blood red for danger. No new colours.
- No effect bigger than half the screen. Live blur never below 20 on flare/ring elements.
- No static elements: everything keeps moving until the end.
- 1920x1080, 60fps. Elements come from one shared kit folder (assets/).

## Intensity ladder

| | Stagger | Block Break | Knock Out |
|---|---|---|---|
| Length | ~1.5-2s | ~3-5s | ~5s + hold |
| Main VFX | hit glow (stagger kit) | + flare line, SunFlare, ChromaRing, dust | + full flare, streak, all dust, stronger |
| RGB split | none | none | none (no jitter) |
| Saturation | dip to ~90 | dip to ~88 | dip to ~85 (never mono) |
| Vignette | light, -15 | medium, -30 | heavy red pulse, -60 |
| Exposure dip | -0.1 | -0.3 | -0.5 then hold |
| Feel | "staggered" | "guard broken, danger" | "it's over" |

## Sources
- Stagger: transitions/vfx-stagger-hit-screen/filmcraft/vfx-stagger-hit-screen-packed.fcproj
- Block Break: transitions/vfx-block-break/filmcraft/vfx-block-break.fcproj (Main Break nest seq 93; Option A/C grades on adjustment clips 184/192)
