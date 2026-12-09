# PC preset: hidden hints in the hint bar (2026-12-04)

**Request (user voice memo, 2026-12-04):** the user asked for these hints to be hidden on the **PC preset only**; the **Console preset shows every hint**, as before. This is a big change that may be undone, so every hide sits in one list.

Base commit before this change: `377c193` (the working tree already held other uncommitted work from other sessions).

## Where it lives
- The list: `mtx/js/data/platform.js`, `PC_HIDE` (one line per screen, with a comment). Key: `true` = always hidden on PC; `[labels]` = hidden only while the hint shows one of those labels.
- How it works: `components/hint-bar.js` marks a matching hint with `data-pc-hide`; `css/base.css` hides `body[data-platform="pc"] .hint[data-pc-hide]`. The screens are not changed (except the 2 wiring lines below).

## The list (PC preset only)
| Screen | Hidden on PC | Hint set id |
|---|---|---|
| Character Select | nothing (correct as it is) | - |
| Main menu (after a character is picked) | Space Confirm | `main` |
| Ultimate Fight | Space Confirm | `career` |
| Mode / Style hub (Attributes, Mastery, Reward, Quest cards) | Space Confirm | `mastery` |
| Attributes | A/D Adjust | `attributes` |
| Mastery (skill tree) | nothing | - |
| Rewards | Space Unlock | `rewards` |
| Store (Store tab, Rewards tab, MTX Points tab) | Space Buy / Unlock / Purchase | `store` |
| Quests | Space Track | `quests` |
| Change Style window | Space Choose style (the zoomed-in Hold to enter / Hold to select stays) | `tactical` |
| Collection | Space Flip (the Compare / Scenario overlays keep their hints) | `collection` |
| Leaderboard, Personal tab | Profile (Top Rank / Friends tabs keep it) | `leaderboard.personal` |
| Management | Flip key under the card: back to "Y Flip" without the right-click mouse icon (both presets). Right click still flips and still works as B. | css only |

## Files and versions changed
| File | ?v= before | ?v= after |
|---|---|---|
| mtx/js/data/platform.js | 1 | 1-pch1 |
| mtx/js/components/hint-bar.js | pin3-pf1-hs3 | pin3-pf1-hs3-pch1 |
| mtx/js/data/hints.js | 4-grp1-qs3-st1 | 4-grp1-qs3-st1-pch1 (new set `leaderboard.personal`) |
| mtx/js/screens/screen-tactical.js | 403-r35 | 403-r35-pch1 (setHint re-checks the list after a label change) |
| mtx/js/screens/screen-leaderboard.js | 404-r35 | 404-r35-pch1 (setBoard switches the bar between `leaderboard.personal` and `leaderboard`) |
| mtx/css/base.css | ...-mc1-pf1 | ...-mc1-pf1-pch1 (one rule at the end) |
| mtx/css/screens.css | ...-flip12-rcf2 | ...-flip12-rcf2-pch1 (right-click icon rule: `.mgmt-keys` removed, `.offer__keys` keeps it) |
| index.html | | versions above; static Leaderboard bar `data-hints="leaderboard.personal"` |

## Revert
- **Undo one screen:** delete its line in `PC_HIDE` (`mtx/js/data/platform.js`), bump `platform.js?v=` in index.html.
- **Undo all hides:** empty `PC_HIDE` (`const PC_HIDE = {};`). The mechanism can stay; with an empty list nothing is hidden.
- **Remove the mechanism too (optional):** delete the `pcHide` lines in hint-bar.js (`set` option of hintItem, `data-pc-hide`, `UI.markPcHide`), the `markPcHide` line in screen-tactical.js `setHint`, the last rule of base.css. The Leaderboard set split is harmless and can stay.
- **Management right-click icon back:** in screens.css change `body.input-mouse .offer__keys .glyph[data-btn="y"]` back to `body.input-mouse :is(.mgmt-keys, .offer__keys) .glyph[data-btn="y"]`, bump `screens.css?v=`.

## Update 2026-12-04: controller shows them again
User (voice memo): with a controller, show A Confirm (Main menu, Ultimate Fight, Style hub), A Choose style (Tactical), D-pad Adjust (Attributes), A on Rewards / Store / MTX Points, A Track (Quests), A Profile (Leaderboard). Management: nothing special. Only once a controller is in use (detected).
- `css/base.css`: the hide rule now reads `body[data-platform="pc"]:not([data-device="xbox"]):not([data-device="ps"]) .hint[data-pc-hide]` (was `body[data-platform="pc"] .hint[data-pc-hide]`). So: PC + keyboard / mouse = hidden; PC + controller = shown; Console = shown. `base.css?v=...-pch1-pad1`.
- Loadout, controller only (`screen-loadout.js?v=...-pad1`): Select (View) saves the loadout (hub, when changed) instead of RS, and never opens Friends in Loadout or the Profile pages. Hint bar: "Select Save" replaces "RS Save", no Friends hint. Keyboard: F still opens Friends, R still saves. RS still saves on the pad too.
- Revert: put the old selector back in base.css; in screen-loadout.js remove the `device() !== "kb"` line in hintsHtml and the controller branch of `a === "view"` in handle (back to `if (a === "view") { window.MTX_FRIENDS?.open?.(); return; }`).

## Modal hints (2026-12-04)
User: modal on mouse / keyboard = click Cancel / Confirm, no hint; A/D or Space brings the hints; controller always shows them.
- One rule for every confirm (`MTX_UI.dialog` and `modal.confirm`, which routes to it; also `MTX_UI.modal` button modals). List menus (`modal.list`) unchanged.
- `css/dialog.css?v=...-mh1`: `body.input-mouse .dlg:not(.is-hold) .dlg__keys` and `body.input-mouse .mm--confirm .mm__foot` get `visibility:hidden`. A real key press or pad input drops `input-mouse` (pointer-input.js), so the hints show; moving the mouse hides them again. Hold-to-confirm dialogs keep their hints (holding needs a key).
- `components/dialog.js?v=...-mh1`, `components/modal.js?v=...-mh1`: opened in mouse mode = no button picked (focus -1). The first A/D picks that side, the first Space picks the Primary (does not press it). Click works as before.
- Revert: delete the 2 rules at the end of dialog.css; in dialog.js set `focus: 1` in open() and remove the "mouse-opened: the first key only picks" line; in modal.js set `focus: 0` in open() and remove the `m.focus === -1` branches. Bump the versions.
- Hover (mh2): a real mouse move over a dialog / modal button puts the focus ring on it (`MTX_POINTER.hoverPick` in dialog.js and modal.js). Revert: delete those hoverPick lines.
- Black modal removed (nomm1, user: "one modal only"): `MTX_UI.modal` (components/modal.js, the dark panel) is gone; every popup is `MTX_UI.dialog`. Tournament "Buy create ticket?" now opens the dialog directly. Removed: the modal.js script tag (file kept as `mtx/js/components/.modal.removed.bak`), its CSS block in screens.css (kept as `mtx/css/.screens-mm-block.removed.bak`), the `.mm` line in dialog.css, hint sets `modal.list` / `modal.confirm`. app.js and screens still check `MTX_UI?.modal?.isOpen?.()`, which is harmless (undefined). Revert: rename the .bak file back, add `<script src="mtx/js/components/modal.js">` after dialog.js, paste the CSS block back before the Options section of screens.css.

## Personal Manager Y Flip (2026-12-08)
User: "แก้ที่ personal manager แสดง hint คลิกขวา flip เป็น กด Y". The last right-click icon rule (`body.input-mouse .offer__keys .glyph[data-btn="y"]`, Offer page Manager / Sponsor cards) is removed from screens.css, so every card hint now shows Y Flip in mouse mode, like Management. Right-click still flips. No other rule draws the mouse icon. `screens.css?v=...-ry1`.
- Revert: put the line back from `mtx/css/.screens-offer-rclick.removed.bak` under the `.mgmt-keys` mouse rule in screens.css, bump `screens.css?v=`.
