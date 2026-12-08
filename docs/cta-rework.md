# CTA rework (2026-12-04)

Source of truth: Figma "Accept Button / 06 Pill", component set 225:145953 (all 12 variants, final after the texture step).

## What changed

Every `.btn-cta` in the prototype now follows the final Figma component. One block in one file holds the change.

| Style | Body | Edge | Texture (screen blend) | Label |
|---|---|---|---|---|
| Primary | gold gradient (unchanged) | 1 px #000 inside | 100 % | #141415 |
| Secondary | #16181f | 1 px #8a8d99 inside, 3 px #0f0f0f ring outside | 40 % | #f6f1eb |
| Ghost | #16181f | 2 px #787878 @ 60 % outside | 40 % | #f6f1eb |
| Done / Locked | #16181f | 1 px #3a3d4f; icon circle #2a2c33 with 1 px #4b4f63 | 40 % | #acacbb |
| Disabled | #16181f | 1 px #2e3039, 4 px black @ 30 % inner ring | 20 % | #5b5e69, key 40 % |

- Texture: new asset `mtx/assets/img/cta-scratch.webp`. It is the Figma Texture layer 1178:122920, exported at 840 x 180.
- Primary: the old 4 px inner rings were dropped, because they are hidden in Figma.
- Disabled: works with `.is-disabled`, `[disabled]` or `aria-disabled="true"`. It has no hover, press or hold ring.
- Hover: mouse only (`body.input-mouse`), brightness 1.08, on the live styles only.
- Pressed: `:active` / `.is-pressed`, scale .98, on the live styles only.
- Focus and Hold Fill: not changed. The prismatic ring (`.btn-cta::after`, the `--grad-focus` colours) already matches the Figma Hold Fill.
- Hint-bar glyphs and non-CTA buttons: not touched.

## Files and versions

| File | Change |
|---|---|
| `mtx/css/components.css` | new block "CTA rework 2026-12-04", right after `.btn-cta::after{inset:-4px -5px}` |
| `mtx/assets/img/cta-scratch.webp` | new |
| `index.html` | `components.css?v=fs11-uw12-hv1-hv2` changed to `...-hv2-cta1` |

## One-off CTAs the shared style does not fully cover (left as they were)

| Where | What it does |
|---|---|
| `node-detail.css` `.nd__cta` (skill node detail) | hides the texture and uses its own gradient |
| `screens.css` `.cl .btn-cta--secondary` (Custom Lobby) | hides the texture and uses its own fill and hold ring |
| `dialog.css` `.dlg__foot .btn-cta` | 64 px tall, own focus ring, no press or hold motion |
| `login.css` `.login__actions .btn-cta` | 52 px tall, own focus ring |
| `loadout.css` `.tl-info .btn-cta.is-off` and `tournament.css` `.tr-next__cta.is-off` | "disabled" by opacity (.4 / .35), not by `.is-disabled` |
| `screens.css` `.style-panel .btn-cta` (Tactical), `.btn-cta--detail` | own sizes and focus ring |

`components.css` still holds older CTA blocks above the new one, from earlier Figma versions. The new block overrides them; cleaning them up is a separate job.

## How to revert

1. Delete the "CTA rework 2026-12-04" block in `mtx/css/components.css`. It runs from its comment header to the `:is(:active,.is-pressed)` line.
2. Delete `mtx/assets/img/cta-scratch.webp`.
3. Set the `components.css` `?v=` in `index.html` back to `fs11-uw12-hv1-hv2`.

## Update 2026-12-04: lighter texture

The user found the texture too heavy, so its opacity is halved in the prototype only. Figma still uses 100 / 40 / 20.

| State | Before | Now |
|---|---|---|
| Primary | 1 | .5 |
| Secondary, Ghost, Done, Locked | .4 | .2 |
| Disabled | .2 | .1 |

The blend mode stays screen. Hover and focus don't change the texture. `components.css?v=` is now `-cta2`.
