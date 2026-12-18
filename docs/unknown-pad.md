# Unknown pad support (R36H and other generic HID pads), 2026-12-15

User: "เพิ่มการรองรับ Key จากเครื่อง R36H หน่อย แบบไม่รู้ว่ามันเป็น key map ของเครื่อง console อะไร"

## How it works
- A pad whose `Gamepad.mapping` is not `"standard"` counts as unknown. Xbox, PlayStation and other standard pads are untouched.
- **Dev > Inspect tab > Input > Unknown pad** (under Glyphs):
  - It shows `Gamepad.id`, the mapping, and live raw input (pressed button indices plus every axis value).
  - **Learn mode** asks in turn for: A/Confirm, B/Back, X, Y, LB, RB, LT, RT, Select, Start, then D-pad Up/Down/Left/Right, then the left stick (Right, Down) and the right stick (Right, Down).
  - Each step records a raw button, an axis direction, or a hat value. **Skip** moves on and **Cancel** stops.
  - **Reset map** deletes the map for that pad.
  - **Pad glyphs**: Xbox (default), PlayStation, Switch, Generic.
- Saved per `Gamepad.id` in localStorage `mtx.padmap`.
- Once learned, app.js reads the pad through `MTX_PADMAP.wrap()`, which returns the standard layout, so the pad drives every screen like a normal controller.
- Without a map, the pad is read raw as before, and a toast points to Learn mode.
- The HUD chip shows "Unknown pad" or "Unknown pad (learned)".
- Default glyphs are Xbox: the Learn steps are named by A/B/X/Y, so Xbox letters match the buttons the user pressed. Switch uses Nintendo letters by role (Confirm A, Back B, left Y, top X).

## Files
| File | Change |
|---|---|
| mtx/js/components/pad-learn.js | new: `MTX_PADMAP`, Learn mode, Dev UI |
| mtx/js/app.js | `GLYPHS.switch` / `GLYPHS.generic`; `detect()` unknown branch; the loop reads `MTX_PADMAP.wrap()` and ignores the pad while learning; `MTX_PADMAP_onChange` |
| mtx/css/base.css | the PC hint hide rule is now `body[data-platform="pc"][data-device="kb"]` (same result, also covers the new glyph sets); `#padLearn` styles |
| index.html | pad-learn.js script tag (`?v=2`) before app.js; app.js `-pl1`; base.css `-pl1` |

## Revert
Remove the pad-learn.js script tag. app.js then works as before, because every `MTX_PADMAP` use is guarded. Optionally delete the app.js lines listed above.
