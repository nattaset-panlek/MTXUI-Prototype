# Random Event cards, compressed pack

All 347 Random Event card images (280 events, variants included), ready for the game UI. Source: `MTX_Event_Cards` PNGs from the art team, 1915 x 2720, about 7 MB each.

- Format: WebP, quality 70, 600 x 738 px, about 85 KB each, 29 MB in total.
- Cropped: the cream frame and the label band are cut off. Only the picture is kept, because the card UI draws its own frame and title.
- `index.json` lists each image: `id`, `title`, `type`, `accent` (the type colour) and `file`.
- File name = event id: `EVN_<id>.webp`, for example `EVN_274.webp`. Variants: `EVN_<id>-<n>.webp`. The title of each id is in `index.json` (from the art team's `_index.csv`).
- Same pictures as `mtx/assets/img/events/random-event/art/` in the prototype, with the same names.
