# Random Event card redesign: handoff for Codex (task 1.3, 2026-12-17)

Goal: give the Random Event card a more fun look, with a hip-hop feel, and generate the parts it needs as transparent assets.
The card frame is shared with the Collection Pack card (task 1.2). Both must use the same new frame.

Read this whole file before you start. The rules in "Do not" come from the design team. They apply even when a style reference shows something else.

---

## 1. Where the card is used

One renderer draws every Random Event card: `mtx/js/components/event-card.js` (`window.MTX_EVENT_CARD`).

| Place | Code | Notes |
|---|---|---|
| Random Event hand on a Simulate day (pick 1 of 2-4) | `mtx/js/sim-events.js` line ~370, `setHandArt` | The focused card's art is also the blurred page background. Cards that are not focused are at 60 % opacity. |
| Day result screen | `mtx/js/components/sim-result.js` line ~91 | The picked card is on the left and the result list is on the right. |
| Collection, inside a pack | `mtx/js/screens/screen-manager.js` `openGroup` | Shows every variant of one event. Cards that are not collected use `MTX_EVENT_CARD.locked`. |
| Collection, Pack card front | `screen-manager.js` `packCollectionCard`, CSS `.evp*` | This is the same frame with card edges stacked behind it. The user picked option B and will redesign it with this card. |

CSS: `mtx/css/screens.css`, blocks "Event Card" `.evc`, `.evc--flip`, `.evc--silver` (around lines 9320-9430), plus `.col-slot--grp` and `.evp*`.
The card size is **430 x 601 px**. The Collection scales it by 0.6233, so it is drawn at 268 x 375.

---

## 2. Data source

- Master data: `card-prototype/data/random-events.json` holds 280 events, 279 Event Names and 347 variants.
- Generated file used by the game: `mtx/js/data/random-events.js` (`window.MTX_RANDOM_EVENTS`). After a JSON edit, rebuild it with `node tools/build_random_events.mjs`, run from `mtx-controller-flow/`. Never edit the generated file by hand.
- Type table (chip name, colour, art pool): `TYPE` at the top of `event-card.js`.

### Event fields

| Field | Example | Shown on the card? |
|---|---|---|
| `id` | `EVN_8` | No. It is the key for art files: `EVN_8.webp`. |
| `name` | `Click a Random URL From a Stranger` (max 37 chars) | **Front: title**, on one line with "…" |
| `type` | `All Positive` / `All Negative` / `Trade Off` / `Appear Random` / `Manager Special Event` | **Front: type icon + colour**. Also used to pick the art for now. |
| `description` | max 124 chars | Front body text, only when the variant has no `quote` |
| `gymLevel` | 1-5 or `Any` | Not shown now. It is optional to show: ask the designer first. |
| `rollWeight` | 2 | No: it is the chance in the daily roll. |
| `conditions` | `[{kind:"text", text:"Has Manager : Raul Thanaporn"}]` | Not shown now. It is optional for Manager Special: ask first. |
| `variants[]` | 1, 3 or 4 per event | One card = one variant. |

### Variant fields

| Field | Example | Shown on the card? |
|---|---|---|
| `id` | `EVN_8-1` | No. It is the Collection key (`collection.evv`). |
| `variantWeight` | 25 | No |
| `quote` | max 147 chars | **Front: body text**, 3 lines max. Straight quotes are turned into curly quotes. |
| `instant[]` | effects applied once | **Back: "Instant" group**. The front summary also uses them. |
| `continuous[]` | effects over N days | **Back: "Over N days" groups**. The front summary also uses them. |

### Effect item (in `instant` / `continuous`)

`{ kind: "stat" | "text", label, value, unit: null | "%" | "Days", text, days, good }`

- Labels in use: Money, Fanbase, SXP, EXP, RXP, Current SXP / EXP / RXP (%), Match Fitness, Money Gain / RXP Gain / SXP Gain / EXP Gain / Fanbase Gain (%), Match Fitness Recovery (%), Match Fitness Cost, Extend Contract Deadline (Days), Extend Sponsor Duration (Days), Sponsor Contract Level.
- `kind: "text"` happens 2 times. It has no number, only `text`.
- `good`: when it is set, use it. Otherwise value >= 0 counts as good. Good = green, bad = red. The colours come from the current CSS `.evc__lv--pos` / `--neg`.
- Value format (`fmt` in event-card.js): a sign, then thousands separators, then the unit: `+20,000`, `-61,500`, `+3%`, `+2 days`. No currency symbols.
- A card has 7 effect rows at most. Design the back for 7 rows.

---

## 3. What each side shows (keep all of it)

### Front

1. **Art**: the picture at the top, about 390 x 360 now.
   - Now: one picture per type: `mtx/assets/img/events/random-event/type/<pool>.webp` (an, ap, to, ar, ms).
   - Later: one picture per event, `EVN_<n>.webp`. Prompts for all 280 are ready in `card-prototype/image-prompts/event-prompts-part1..3.md`. Code: `art(ev)` in event-card.js. Use the per-event file when it exists, and fall back to the type picture.
2. **Type icon** (`mtx/assets/svg/event-type/<pool>.svg`, white) and the **type colour** (`--evc-acc`): Negative `#ff6078`, Positive `#3fd28b`, Trade Off `#ffc94a`, Appear Random `#b583ff`, Manager Special `#4fb3ff`.
3. **Title** = `ev.name`.
4. **Body** = `variant.quote`, or `ev.description` when there is no quote.
5. **Summary**: one line of the gained stat names (green) and one line of the lost stat names (red). Names only, with no numbers and no repeats.
6. **Flip hint** under the focused card: "Y Flip" (`MTX_UI.hintItems("management.flip")`). A right click also flips the card.

### Back

- Groups in this order: "Instant", then one group per day count: "Over 2 days", "Over 4 days" and so on.
- Each row shows the label on the left and the value on the right in the good / bad colour. The label is shortened: "EXP Gain" becomes "EXP" and "Match Fitness …" becomes "Fitness …".
- `kind: "text"` rows show the text on the left with no value.
- The back must have no art that makes the numbers hard to read. The numbers must stay big and clear.

### Locked card (not collected)

- A dark face, the type icon in the middle and "???". No art and no name.
- It is used in the Collection pack view.

### States to design

- Normal.
- Focused: the rim animates (`evc-rim`) and the other cards drop to 60 %.
- Flipped, with an animated turn.
- Locked.
- Pack front, which is the same frame with stacked edges.
- Reduced motion: no looping animation.

---

## 4. Art direction: "fun, hip-hop"

### Art Direction reference (from the user)

- The user attaches Art Direction reference images with this handoff. Read them first. They win over the suggestions below.
- Put them in `docs/ref/random-event-card/` and list each file in your work report.
- Style is open for this card (user 2026-12-17: "ทำอะไรก็ได้"). Graffiti, spray paint, tags, brush strokes and splatter are **allowed on this card only**. The older ban still applies everywhere else in the prototype.

### Do not (team rules that still apply)

- No progress bars or meters. Show clear numbers only.
- No "·" in any text. Use a space, " | " or " - ".
- No brackets "( )" in labels.
- No currency symbols: write "4.99 USD", never "$".
- Text in tags and chips sits on the box's centre axis, trimmed to cap height.

### Hip-hop ideas (suggested, mix freely)

- **Graffiti / street art**: a tag-style title or type badge, spray outline or drips on the frame edge, and a wall texture on the back. Keep it behind or around the text, never over the numbers.

- **Sticker look**: parts with a thick white die-cut outline and a hard offset shadow, slightly rotated, between -4° and 4°.
- **Bold type plate** for the title, like a cassette or vinyl label, a heavy condensed font, all caps.
- **Halftone dots and print grain** as a texture, as a light overlay only.
- **Gold chain or bling** details: a chain-link divider and metal corner caps. These tie in with MTX gold.
- **Pop-out art**: the main subject is a transparent cut-out that breaks out over the top edge of the frame by about 20-40 px.
- **Boom-box or speaker grille** pattern on the back as a quiet background behind the rows.
- Type colours stay as they are, so players still read the type by colour.

Make 2-3 variations in Figma first: page Prototype `387:41901` of file `eKm2meOcqHG0cFBt4eoWQr`, in a new named group in empty space below y 86000. Do not touch existing frames. The user picks one before any code changes. Section 7 explains how to reach Figma.

Figma references:
- Current fronts: `1171:115356` Negative, `1171:115388` Positive, `1171:115420` Trade Off, `1171:115452` Appear Random, `1171:115484` Special.
- Back: `1164:113016`. Track Background: `1173:116713`. Type icons: `1170:115355`.
- Pack card options: group `1397:143622`, option B `1397:141574`.
- Art guide: `art-handoff/STYLE-GUIDE.md`, `art-handoff/PROMPTS.md`.

---

## 5. Transparent assets to generate

Export at 2x (the card at 860 x 1202), as PNG with alpha. Then convert to WebP with alpha for the game. Put them in `mtx/assets/img/events/random-event/card/`.

| File | Size at 1x | Content | Notes |
|---|---|---|---|
| `frame-front.png` | 430 x 601 | Front frame: rim, title plate, corner caps. The art window and the text area are transparent. | Neutral colours. CSS adds the type colour (`--evc-acc`), so one file covers all 5 types. |
| `frame-back.png` | 430 x 601 | Back frame with the grille pattern. The row area stays plain. | Rows must read at 15-18 px. |
| `frame-locked.png` | 430 x 601 | Face of a card that is not collected. | It is OK for this to be darker or desaturated. |
| `plate-title.png` | ~400 x 64 | Title plate in sticker or cassette-label style. | Text is live HTML. Do not bake text into images. |
| `chip-<pool>.png` x5 | 64 x 64 | Type badge sticker for an / ap / to / ar / ms. | Keep the shapes of the current icons in `assets/svg/event-type/`. |
| `divider-chain.png` | ~374 x 12 | Chain divider under the title. | |
| `tex-halftone.png` | 256 x 256, tileable | Halftone and grain overlay. | Used at low opacity. |
| `pack-edge.png` | 398 x 569 | Edge of a card stacked behind the pack front (task 1.2). | It should match `frame-front`. |
| `art/EVN_<n>-cut.png` | ~390 x 420 | Optional pop-out cut-out of the main subject for each event. | Use the prompts in `card-prototype/image-prompts/` with a transparent background. Start with 5-10 events as a test. |

Rules for the assets:
- No text inside images. Names, numbers and quotes are always live text.
- Keep the edges clean on transparency, with no halo. Check them on both dark (#0b1018) and light backgrounds.
- Give each source prompt and the date in `mtx/assets/img/events/random-event/card/README.md`.

---

## 6. Code steps after the design is picked

1. `event-card.js`: change `flipCard` and `locked` markup only as far as the new frame needs. Keep the API `html / locked / art / pickVariant / stats / TYPE` and the data rules in section 3.
2. `screens.css`: replace the `.evc--silver` look with the new frame assets. Keep the size at 430 x 601, so the hand, result and Collection layouts keep working.
3. `art(ev)`: use the per-event picture when there is one, and fall back to the type picture.
4. `.evp*` (Pack card): use the same frame and `pack-edge.png`.
5. Bump `?v=` for each changed file in `index.html`.

### Check on http://localhost:8765, at a 1920 x 1080 viewport

Use one server only, on port 8765. Do not start another one.

- A Simulate day Random Event hand with 2, 3 and 4 cards: focus, flip and pick.
- The day result screen for an event.
- Collection, Random Event tab: the pack grid, a pack with 4 cards and 2 collected, and a locked card.
- The longest name (37 chars), the longest quote (147 chars) and a card with 7 effect rows: nothing may overflow.
- Reduced motion turned on.

### Report

Add a work report entry at the top of `docs/handoff.md`, newest first. It gives what changed, the files and Figma nodes, how to rebuild, and the status: not committed / commit hash. This is a team rule for every change to this prototype.

---

## 7. How to work in Figma: the local TalkToFigma plugin

Figma is reached through a local pipeline, not the Figma cloud API:

```
Codex --(stdio MCP)--> TalkToFigma server --(WebSocket)--> relay ws://localhost:3055 --(channel "flowux")--> Figma plugin in Figma Desktop
```

All paths below are under `C:\Personal\Figma FlowUX Prototype\Figma FlowUX Prototype\`.
Project docs for the tool: `cursor-talk-to-figma-mcp/AGENTS.md`, `FIGMA-STRUCTURE.md` and `CHANGELOG-CLAUDE.md`. Command list: `cursor-talk-to-figma-mcp/src/cursor_mcp_plugin/COMMANDS.md`. Standard command forms: `C:\Personal\Figma FlowUX Prototype\.claude\commands-catalog.md`, under "Figma".

### 7.1 Setup (check once per session)

1. **Relay**: something must listen on port 3055. Check with `netstat -ano | findstr :3055`. If nothing does, start `start-relay.bat`. It runs bun, or node `scripts/socket-node.mjs` when bun is missing.
2. **Plugin**: in Figma Desktop, open file `eKm2meOcqHG0cFBt4eoWQr` and run the development plugin (manifest `cursor-talk-to-figma-mcp/src/cursor_mcp_plugin/manifest.json`; it shows as "MTX" when it answers). The plugin must be connected to channel `flowux`. Only the user can start the plugin. If it does not answer, ask the user to run it, and do not try other ways in.
3. **MCP server for Codex**: it is already set in `C:\Users\Pc\.codex\config.toml`:
   ```toml
   [mcp_servers.TalkToFigma]
   command = "C:/Program Files/nodejs/node.exe"
   args = ["C:/Personal/Figma FlowUX Prototype/Figma FlowUX Prototype/cursor-talk-to-figma-mcp/dist/server.js"]
   ```
   The default channel is `flowux`, from `FIGMA_CHANNEL` or `--channel=`. After a batch run the server can lose the channel: call `join_channel` with `flowux`.
4. **Check the link**: call the MCP tool `figma_status`, or run the batch runner, which pings first.

### 7.2 Prefer the batch runner for many edits

Run it from `cursor-talk-to-figma-mcp/`. Keep step files in `.work/`, which is git-ignored.

```bash
node scripts/figma-batch.mjs .work/re-card/steps.json flowux --label "Random Event card options" --report .work/re-card/report.json | tail -5
```

Each step looks like `{ "as": "name", "cmd": "...", "params": {...}, "save": "out.png", "saveJson": "out.json" }`.
- `"@name"` in params is the id from an earlier step saved with `as`.
- `{ "$file": "x.png" }` is that file sent as base64. Use it for `set_image_fill` with your generated assets.
- Env: `KEEP_GOING=1`, `STEP_TIMEOUT=240000` for big image steps, and `AGENT_NAME=codex`, which shows your name in the plugin's Agent bar.
- `--dry` previews every edit without changing anything.

| Task | Step |
|---|---|
| Read a frame | `{"cmd":"describe","params":{"nodeId":"1171:115356","depth":2},"saveJson":".work/re-card/front.json"}` |
| Read texts | `{"cmd":"get_texts","params":{"nodeId":"ID"}}` |
| Find layers | `{"cmd":"find_nodes","params":{"nodeId":"ID","name":"regex"}}` |
| Copy a card to work on | `{"as":"c","cmd":"clone_node","params":{"nodeId":"1171:115356","x":100000,"y":86200}}` |
| Edit props | `{"cmd":"set_node_props","params":{"items":[{"nodeId":"@c","props":{"x":0,"width":430}}]}}` |
| Put an image in | `{"cmd":"set_image_fill","params":{"nodeId":"ID","imageBase64":{"$file":"../mtx-controller-flow/mtx/assets/img/events/random-event/card/frame-front.png"},"scaleMode":"FILL"}}` |
| Group your parts | `{"cmd":"group_nodes","params":{"nodeIds":["@a","@b"],"name":"Random Event card - options 2026-12-xx"}}` |
| Export to look | `{"cmd":"export_node_as_image","params":{"nodeId":"ID","format":"JPG","scale":0.4},"save":".work/re-card/out.jpg"}` |

Another path is HTML first: build the card in the prototype, open it at 1920 x 1080, run `MTX_BAKE_STRUCT.run()` in the page (it saves a JSON tree in `mtx-controller-flow/bakes/`), then send it with the `build_tree` step `{tree, images, parentId:"387:41901", x, y}`. The Pack card options were made this way: see `cursor-talk-to-figma-mcp/.work/pack/mk.cjs`. The bake does not carry CSS masks, blend modes or filters, so fix icons and effects by hand afterwards.

### 7.3 Figma safety rules (the user's work comes first)

- Work only in a **new named group** in empty space. Do not edit the user's frames. To start from a current card, `clone_node` it first.
- Never use `componentize`, `replace_node`, `swap_instances`, `resetOverrides`, `detachInstance`, or any rebuild, on nodes you did not make. They are blocked unless `allowDestroy:true`. Do not pass that flag on the user's nodes.
- Before any delete, the runner backs up to `.work/backup/`. Still check the targets first.
- Re-read a node right before you edit it: the user may have changed it by hand.
- Use rectangles for plain shapes, named groups for sections, and frames only for screens or cards.
- Fonts: Industry is the UI font. `use_figma` cannot load it, so do text through TalkToFigma.
- Export small (scale 0.3-0.5, JPG) when you check visually.
- If something goes wrong, stop and tell the user how to recover with Figma version history. Do not keep editing to hide it.
