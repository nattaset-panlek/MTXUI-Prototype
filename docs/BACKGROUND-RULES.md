# Background detail rules (page backgrounds)

Read Figma's `screen__bg` stack before building or changing a page background, and copy it layer for layer:
order, opacity, blend mode and blur. Read the values with TalkToFigma `describe` (fields box, fill, fx): it shows
`op0.2`, `screen`, `blur(20)`. Never guess them, and never reuse another page's values.

## Rules
1. **Order is part of the design.** A texture under the picture and the same texture over the picture look different. Keep the Figma order.
2. **Texture = image only, unless Figma shows a colour.** `bg-texture` with `fill img` = no background colour. With `fill #0b1018+img` = colour + image (the old Mastery style, class `.bg-texture` in base.css).
3. **Opacity and blend come from Figma.** Don't keep the base.css default (.3, Normal) when the page says otherwise; add a modifier class.
4. **Check a baked background image before assuming it holds the texture.** The page pictures in `assets/img` (bg-interview-press, bg-social-phone, bg-random-event) are photos only: the texture is NOT inside them, so the page still needs its own `bg-texture` layer. Turn the layer off and compare: if the grain disappears, the layer is needed. The texture image in Figma = `assets/img/tex-scratch.webp` (same file). It is dark (mean ~45/255), so at .2 Screen it is subtle but must stay visible.
5. **Hidden layers (HIDDEN in describe) are not built.**
6. **A result or overlay that reuses the page under it** (Simulate Day Result `.sr-under`) gets the page's own background, texture included. It adds nothing.

## Values per page (Figma, 2026-12-03)
| Page | Figma | Stack, bottom to top | Prototype |
|---|---|---|---|
| Simulate Day Result | 1128:140320 + type frames | store-bg blur 20 > gradient scrim #000 0>100 % op .8 > **bg-texture img, op .2, Screen** > scrim #000 .35 (blue tint #1c4ebe .15 hidden) | `#modalSimResult` own bg: `.bg-texture--surface` |
| Offer, Manager / Sponsor | 1025:86991 | (screen__bg blur 25: bg-texture #0b1018+img op .3 > bg-gym) > **bg-texture img, op .1, Normal** > gradient scrim | `.bg-texture` under `.bg-gym`, `.bg-texture--soft` over it |
| Interview | 1088:87807 | store-bg blur 20 > **bg-texture img, op .2, Screen** > scrim #000 .35 > photo (mask: fades in from the top) > gradient scrim op .8 | `bg-interview-press.webp` (photo only) + `.bg-texture--surface` over it |
| Social media | 1092:90098 | same as Interview (photo image 123) | `bg-social-phone.webp` (photo only) + `.bg-texture--surface` over it |
| Random Event | 1109:108285 | page picture + texture | `bg-random-event.webp` + focused card art `.rh-art` + `.bg-texture--surface` over them |

## CSS
- `.bg-texture` (base.css): colour + texture, op .3, Normal. Old Mastery style.
- `.bg-texture--surface` (screens.css): texture only, op .2, Screen.
- `.bg-texture--soft` (screens.css): texture only, op .1, Normal.
- New value in Figma: add a new modifier with the exact numbers, and a row in the table above.

## User override (2026-12-03): choose pages
The user asked for the same texture on all 5 choose pages (Sponsor, Manager, Random Event, Social Media, Interview), visible, above the page picture, at a lower opacity: .125 (tried .5 then .25, user said too strong both times).
This wins over the Figma values above for those pages: class `.bg-texture--choose` (tex-scratch, op .125, Screen on every page), placed as the top layer of screen__bg (Offer: above bg-gym and the scrim).
Simulate Day Result keeps its own `.bg-texture--surface` (.2 Screen) only when it has no page under it.
**Same order on every choose page (user, 2026-12-03):** the choose texture is always the LAST (top) layer of `screen__bg`, above the picture AND above every scrim, blend Screen. On Offer (Sponsor / Manager) it used to sit under the .55 scrim with Normal blend, so it looked far weaker than on Interview / Social / Random Event. Never put it under a scrim, or opacity tuning will never match between pages.
