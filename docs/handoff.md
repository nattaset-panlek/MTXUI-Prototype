# MTX Controller Flow prototype: work report

The work log for the team. It starts on 2026-12-14. Older entries are in `docs/handoff-history/handoff-until-2026-12-13.md`.

Every change to this prototype (Nattaset repo) or its copy in mtxworkingstation gets an entry here, newest first.

Each entry gives:
- date and title;
- what changed for the player or the team;
- files and Figma nodes;
- how to rebuild, if needed;
- status: not committed / committed `<hash>` / pushed Nattaset `<hash>` and mtxworkingstation `<hash>`.

Repos:
- Nattaset: https://github.com/nattaset-panlek/MTXUI-Prototype (branch `main`).
- mtxworkingstation: `prototypes/controller-flow/` holds a copy of `mtx/`, `index.html` and this file.

---

## 2026-12-23: Sponsor logos complete, last 3

What changed: Strikesense (SPN_7) and Apex Holdings (SPN_14) get their own logo, and Bronto Protein (SPN_13) changes from the old "Proten" image to the vector logo. All 16 sponsors now have their own logo; no card uses the placeholder.
Open: the logo reads "STRYK SENSE", the sheet and the card say "Strikesense".

Files: `mtx/assets/svg/sponsor-{strikesense,bronto,apex}.svg`; `LOGOS` in `mtx/js/components/mgmt-card.js`; `index.html` (`?v=`). `sponsor-bronto.webp` stays as the fallback image.
Packs (outside the repo), 16 logos each, named by sponsor id: `Figma FlowUX Prototype/sponsor-logos-2026-12-23-png.zip` (PNG, transparent, long side 2048 px) and `sponsor-logos-2026-12-23.zip` (SVG).
Figma: 1484:109329, 1484:109330, 1484:109331. Read only.
Checks: the three cards rendered in the browser; both zips hold SPN_1 to SPN_16.

Status: pushed, Nattaset 5fd6829 + mtxworkingstation 068e53e (2026-12-23).

## 2026-12-23: Sponsor names and logos from the new sheet

What changed: three sponsors are renamed to match "[MTX] - Ultimate Fight Status - Sponsor (1).csv", and six cards get their own logo.
- SPN_5 Primehook is now Twins Special, new logo.
- SPN_9 Vogue & Victory is now Superb, new logo, quote "Where the fashion hits you.". The sponsor rows in the Match Result progression sample are renamed too.
- SPN_11 Crown Couture is now Crown Brew, new logo.
- New logos: Shark Spark (SPN_1), RisingWaves Exchange (SPN_15), CryptoPulse Pay (SPN_16).
Not changed: all benefit, level, quest and day values already equal the sheet. The prototype label "Money Gain ... per day" stays; the sheet writes "Money +... per day".
Still on the Bronto placeholder: Strikesense (SPN_7), Apex Holdings (SPN_14).
Sheet to fix: the last SPN_9 row (Tier 1) still says "Vogue & Victory". Read as Superb by its No. `card-prototype/convert.mjs` groups by name, so running it on this sheet would split SPN_9 in two.

Files: `mtx/assets/svg/sponsor-{sharkspark,twinsspecial,superb,crownbrew,risingwaves,cryptopulse}.svg`; `LOGOS` in `mtx/js/components/mgmt-card.js`; `mtx/js/components/match-result.js`; `mtx/js/data/mgmt-cards.js` (rebuilt); `index.html` (`?v=`). Outside the repo: `card-prototype/data/sponsors.json`. `sponsor-primehook.svg` is no longer used and is kept.
Rebuild: `node tools/build-mgmt-cards.mjs`
Pack (outside the repo): `Figma FlowUX Prototype/sponsor-logos-2026-12-23.zip`, 14 logos named by sponsor id. 13 SVG; Bronto is a PNG at 646x320 because its source is a raster.
Figma: 1511:111908, 1512:111917, 1507:111826, 1510:111854, 1497:111722, 1510:111855. Read only.
Checks: all six cards rendered in the browser with the right name and logo, no console errors. The data differs from before only in the three names and one quote.

Status: pushed, Nattaset 8002710 + mtxworkingstation 657d1a4 (2026-12-23).

## 2026-12-23: VFX Perk HUD states, HTML sequence and 440p video (new)

What changed: a new sequence shows how the three perk states move in the player HUD. 22.13 s, plays, replays and scrubs. No prototype code changed.
- Debuff: the red ring drains clockwise from 12 o'clock, 4 s. The grey base ring stays.
- perk_Duration: starts bright, the dark shade grows clockwise from 12 o'clock until the icon is fully dark, 5 s. The user inverted this on 2026-12-23 (it was dark to bright). The Figma still has its open slice right of 12 o'clock; in this motion the last open slice is left of 12.
- perk_active_Instance: pops up 0.28 s, holds 1.2 s, fades out 0.45 s.
- Debuff icon updated the same day to the user's edited Figma art (vector 1495:111634, replaces the cracked torso and red arrows). New `art/debuff-base.svg`. In `index.html` the grey ring is also drawn above the icon, so the glove tip stays under the ring after the red drains (in Figma the grey ring is below the icon).
- Opens on the Figma still, zooms to each state, closes with all three running in the HUD.

Files: `transitions/vfx-perk-hud-states/index.html`, `transitions/vfx-perk-hud-states/art/` (Figma exports). Uses `transitions/seq-kit/`.
Figma: group 1493:111587 (Debuff 1493:111548, perk_Duration 1493:111556, perk_active_Instance 1493:111566). Read only.

Open: http://localhost:8765/transitions/vfx-perk-hud-states/. Times are constants under "TUNE HERE" in `index.html`.

For another team: `transitions/vfx-perk-hud-states/perk-hud-states_standalone.html` is one file with the art and player inside. It opens by double click, no server or internet needed.

Rebuild: after editing `index.html`, run `node make-standalone.mjs` in that folder and record the video again.

Video: `transitions/vfx-perk-hud-states/vfx-perk-hud-states_440p.mp4`, 782 x 440, 60 fps, 22.13 s, H.264, no sound. Recorded with `tools/seq-record/record.mjs` using deviceScaleFactor 440/1080 (the page is fixed at 1920 x 1080, so `--w` and `--h` alone would crop it).

Status: not committed.

## 2026-12-23: Transition studies, handoff and how-to docs (docs and tools only)

What changed:
- `docs/TRANSITION-HANDOFF.md`: state of TR 07 and Studies A to D, the V1 Base pick for Study D, Figma nodes, open points.
- `docs/TRANSITION-KNOWLEDGE.md`: how to build a transition, recipes, render steps, problems and fixes, what the user likes. Written for reuse in another project.
- `transitions/seq-kit/template.html`: small working starter page.
- `transitions/tr-study-slab-glitch/make-variants.mjs`: rebuilds V2 to V6 from `index.html`.
- Outside this repo: `tools/seq-record/` (video recorder, moved out of a temp folder).

No sequence or prototype page changed. Checked on 8765: TR 07, Studies A to D and the template play through without script errors.

Rebuild: none.

Status: not committed.

## 2026-12-23: Player data inventory (new doc, before the Data Structure)

What changed: a new document lists every value a player has, on every screen, overlay and component. For each value: meaning, type, example, range, where it shows, what changes it, where it lives, and whether it must be saved. It also lists duplicates and conflicts, sample numbers, every storage key, a coverage list and questions for the design. No prototype code changed. It is an inventory only, with no schema.

Files: docs/data-structure/player-data-inventory.md (new). The list of 2026-12-22 (docs/review-2026-12-22/05-player-data-inventory.md) stays as the guide for the Dev "Player data" tab.

Decisions (user, 2026-12-23): only MTX Credit and Tickets are shared by the whole account; everything else belongs to each character, also levels, skills, career and owned items; name, AKA, look, equipped cosmetics, emote wheel and Profile page belong to each character; RP, Money, fans, manager, sponsor and calendar are shared by all Tactical Styles; attribute points are one pool for each style; the "R" in tournament prizes is not R Point; R Points come from R Level up, 100 for each level; Tournament data is on hold until the Tournament system is final. They are recorded, with the matching rules from the game wiki, in section 7 of the document.

Check: made by reading the code; the saved keys were read once in the browser. Every file and line reference points to an existing line, and a random sample was compared with the code. No screen was tested by playing.

Status: not committed.

## 2026-12-22: E / S / R level XP from LegacyCoreLevel.csv, Fighter Progression bar per level from 0

What changed:
- mtx/js/player-data.js rebuilt from "[MTX] - Ultimate Fight Status - LegacyCoreLevel.csv" (Downloads/New), with tools/build_player_data.py. XP Required per level, E / S / R (350 / 350 / 351 levels).
  - Differences from the old copy: E from level 11 (e.g. 2,700 -> 6,700), S from level 11 (340 levels), R level 1 = 1,000 (was 1,001).
  - Everything that reads MTX_PLAYER (need, addXp, level ups) uses the new curve.
- Match Result, Fighter Progression (match-result.js):
  - Each E / S / R bar shows the XP inside the current level, from 0 to that level's XP Required.
  - The min label (the 0) is gone; only the max shows on the right.
  - On a level up the bar starts at 0 again and the max becomes the next level's XP Required. Extra XP carries over, e.g. E 29,597 + 1,839 at level 31 (needs 30,700) = level 32 at 736 of 31,900.
  - Level and XP come from the player save.
  - normal: starts from the player's XP, and never levels up on this page.
  - levelup: E and R start close enough to pass the level; S starts at 60% and stays below it.
  - The old fixed 2,000 - 5,200 range and the +3,200 step are gone.

Files: mtx/js/player-data.js, mtx/js/components/match-result.js, index.html (player-data.js lc22, match-result.js -lc1b). Backup: .work/backup/esr-level-2026-12-22/ (old player-data.js, match-result.js/.css, and the CSV as csv/18_LegacyCoreLevel.csv).

Check (save restored after):
- New data matches the CSV for all 3 tracks.
- normal: E level 31 at 843 of 30,700, S level 37 at 25,762 of 43,300, R level 22 at 4,215 of 11,648. No min label.
- levelup: E -> level 32 at 736 of 31,900. R -> level 23 at 341 of 13,167. S stays level 37 at 26,858 of 43,300. Tags do not overlap the max labels.

Status: pushed, Nattaset 9013cef + mtxworkingstation 6b792b9 (2026-12-22).

## 2026-12-22: Style Level Up page, gold key word in each card label

What changed: the key word of each unlock card label is gold, as in Figma 1473:111360 Before (labels 1473:111904, 111917, 111930, 111943). The gold words are Attribute, Mastery, Quest and Reward. They use the existing gold gradient #f2df57 > #f3ad3b > #f2df57 (rule `.mres-sv__card p b`). While a card is locked the word is grey like the rest of the label. It turns gold when the card unlocks.

Files: mtx/js/components/match-result.js (UNLOCK labels wrap the key word in `<b>`), index.html (match-result.js ?v=65-slu8). No CSS change.

Check: locked, the 4 words are grey #6b6b75. Unlocked, they show the gold gradient. The Mastery label still wraps to 2 lines (84 px). No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Style Level Up page, art change uses the Quests noise dissolve

What changed: the art change at level up (level 02 art to 03) no longer uses an opacity fade. It uses the same noise dissolve as the Quests page tab change (screen-quests.js dissolve).
- The old art dissolves away through noise in 520 ms.
- The new art dissolves in 120 ms later, over 900 ms, with a light edge on the dissolve front in the shine colour (style colour 55 % + white).
- A skip, or reduced motion, jumps straight to the new art.

Files: mtx/js/components/match-result.js (new slArtSwap, slDissolveFilter, slDissolve; slPhase calls slArtSwap from phase 1; the filter ids are mresSvDissolve-in and mresSvDissolve-out), mtx/css/match-result.css (opacity fade rules replaced by visibility rules for .mres-sv__qa.is-b and .is-gone), index.html (match-result css and js ?v=65-slu7). Backup: .work/backup/slvl-2026-12-22/v4/.

Check: at phase 1 both arts carry their dissolve filter. After the dissolve the old art is hidden, the new art is shown and the filters are cleared. A mid-dissolve capture shows the art appearing patch by patch. No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Style Level Up page, background art fixed to option B

What changed: the user picked option B. The art is now a 1080 square flush right, full height (840,0), at 80 %, over the 60 % scrim. Options A, C and Figma box are removed, and so is the Dev select "Style Level Up art" with its localStorage key mtx.mresSlvlArt. The shine and the level 02 to 03 fade are unchanged.

Files: mtx/js/components/match-result.js (slArt and data-art removed), mtx/css/match-result.css (.mres-sv__qa fixed box; option rules removed), index.html (select removed; css and js ?v=65-slu6).

Check: the art box measures 840,0 at 1080x1080, opacity 0.8, shine baked. No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Style Level Up page, 4 options for the background art size

What changed: the user said the art was too faint and too big, so there are now 4 art options to pick from.
- Dev > Match Result > "Style Level Up art" (localStorage mtx.mresSlvlArt). The default is A.
  - A: a 900 square at the right, middle (960,90), full strength.
  - B: a 1080 square flush right, full height (840,0), at 80 %.
  - C: a 720 square at the top right, behind the title and track (1140,30), full strength.
  - Figma box: the old 1189x1571 at 1042,-120, at 40 %. This looks as it did before.
- The art now sits over the 60 % scrim, so it is brighter. The cards and text stay on top.
- The shine and the level 02 to 03 fade are unchanged.

Files: mtx/js/components/match-result.js (slArt, data-art, Dev select), mtx/css/match-result.css (.mres-sv__qa uses --qa-x/y/w/h/o, one rule per option), index.html (select #mresSlvlArt; css and js ?v=65-slu5). Backup: .work/backup/slvl-2026-12-22/v3/.

Check: each option measures at its box. Screenshots of A, B and C were looked at. No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Style Level Up page, Quest panel art with shine (replaces the yaksha art and the 5 % entry below)

What changed: the art behind the Match Result Style Level Up page is the Quests Style Level Panel art again (style-level-art-NN), not the yaksha line art.
- Colour: the style colour at 55 %.
- Shine: the same drifting light as the Quests panel, 3 noise layers at 24, 33 and 42 s.
- Size: it fills the box of Figma Vector 1473:111980, 1189x1571 at 1042,-120. The square art covers that box.
- Level up: the current level's art (02) fades over to the next level's art (03) at phase 1.
- Removed: the Attributes style_light shine, the 5 % yaksha art and its SVG asset.
- Layout: unchanged. It matches the Cards frames 1473:111360 Before and 1473:111553 Cards Locked. The user picked these over the List frames.

Files: mtx/js/components/match-result.js (slHtml, slStart, slEnd, new slBake), mtx/css/match-result.css (.mres-sv__qa and its keyframes mres-sv-nz-a/b/c; .mres-sv__yaksha and .mres-sv__shine removed), index.html (match-result css and js ?v=65-slu4). Removed: mtx/assets/img/quests/style-level-yaksha.svg. Backup: .work/backup/slvl-2026-12-22/v2/.

Check: allclear scenario up to slvl. The art box measures 1042,-120 at 1189x1571. Art 02 goes to opacity 0 and art 03 to 1, both with their shine running. Cards, label and track are at the Figma positions. No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Style Level Up page, background art at 5 %

What changed: the yaksha line art behind the Match Result Style Level Up page is fainter, 5 % instead of 10 %. The CSS sets opacity .5 on top of the 10 % already baked into the SVG.

Files: mtx/css/match-result.css (.mres-sv__yaksha), index.html (match-result.css ?v=65-slu2). Backup: .work/backup/slvl-2026-12-22/ holds the files from before the Style Level Up work.

Check: after a reload the page loads match-result.css ?v=65-slu2, and the computed opacity is 0.5. The art is barely visible in the preview. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Match Result Style Level Up page, 4 fixed unlock cards, yaksha art and shine

What changed: the Match Result page after Quests (key `slvl`, "Quest all clear" scenario) now matches the Figma frames "Style Level Up - Before" and "Style Level Up - Cards Locked".
- Title: "Style Level Up" (was "Style Level Unlocked").
- Cards: every level up shows the same 4 cards, 425x238 at 74,683, 24 apart, with no value or number. The cards and their text:
  - Attribute Limit Increased: "All attributes now have higher upgrade limits."
  - Next Mastery Tier Unlocked: "New Perks, Decisive Moves, Special Moves, and Signature Moves are available to unlock." The title wraps to 2 lines.
  - Next Quest Tier Unlocked: "Complete quests from the new tier to continue your style progression."
  - New Reward Shop Items: "New items are now available for purchase in the Reward Shop."
- The old 5 cards are gone: +15 Attribute cap, 03 Mastery chunk, 04 Quest tier, 5 Style rewards and New R Shop items.
- Locked state, before the unlock: grey text, a dark overlay, the lock icon centred on the card, and "Unlocks at Style Level 03" above the cards. The label fades out when the cards unlock.
- New venue brush art for the bigger card.
- Level track: moved down to y 465.5.
- Background: #151515 with the yaksha line art at 10 % on the right, the scratch texture and the 60 % scrim. On top of those is the Attributes style_light shine: style colour from the top left at 35 %, the same as `#s-attributes .attr__style-light`. The style level art and its noise dissolve are removed. The user wrote "shire" in the request; this reads it as "shine", the Attributes style light.
- The unlock sequence and its timing are unchanged.

Files: mtx/js/components/match-result.js (PAGE.slvl, UNLOCK, slHtml, slStart), mtx/css/match-result.css (.mres-sv*), new mtx/assets/img/quests/style-level-yaksha.svg (Figma Vector 1473:111890) and unlock-card-brush-425.png (Figma 1473:111897), index.html (match-result.css and .js ?v=65-slu1). Backup: .work/backup/slvl-2026-12-22/.

Figma: 1473:111360 Style Level Up - Before, 1473:111553 Style Level Up - Cards Locked (page Prototype 387:41901).

Check: MTX_MATCH_RESULT.play({scenario:"allclear"}) up to the slvl page. The label, cards, lock icon, card 02 text and track sit at the Figma positions, measured in the 1920 frame. Locked and unlocked states were both looked at. No console errors. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Sponsor page, Y Flip clickable again, still no hover

What changed: the previous entry made the Y Flip key under the sponsor card ignore the mouse, so a mouse click no longer flipped the card. It takes clicks again, like the Offer page, and still has no hover style: no ring, no keycap fill. The Y key works as before, once the card sequence is over.

Files: mtx/css/match-result.css (.mres-sp__keys), index.html (match-result.css -yf6). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-yclick.css.

Check: a real mouse click on Y Flip sends Y and flips the card; a real Y key press flips it too. On hover the ring is display none and the keycap stays clear. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Sponsor page, header top left, Y Flip without hover

What changed on the Match Result sponsor page:
- Header "Sponsor" moved to the top left, the same spot and size as Fighter Progression / Quests (left 112, top 96, 60 px). It was centred.
- The Y Flip key under the card is display only: no hover ring, no mouse click, default cursor. The Y key still flips the card. Hover stays only on the hint bar Back / Continue.

Files: mtx/css/match-result.css (.mres.is-spon .mres__title, .mres-sp__keys), index.html (match-result.css -yf5). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-tl.css.

Check: sponsor title at the same screen spot as the Quests title. Mouse over Y Flip: ring opacity 0, not hit. Y still flips. Screenshot taken, save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Sponsor page, hint bar hover and click fixed

What changed: on the Match Result sponsor page the full-screen sponsor layer (.mres-sp) sat above the hint bar, so the mouse could not reach Esc Back / Space Continue: no hover ring, no click. The layer now lets the mouse through (pointer-events none); only the Y Flip key under the card takes the mouse.

Files: mtx/css/match-result.css (.mres-sp.is-page), index.html (match-result.css -yf4). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-hover.css.

Check: elementFromPoint on Back, Continue and Y Flip hits each hint. Hover on Back shows the ring (::after opacity 1) and the filled keycap. Save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Sponsor page, Y Flip under the card, header "Sponsor", line "Effect starts tomorrow"

What changed on the Match Result sponsor page (page key spon):
- "Y Flip" key hint under the card, the same hint instance as the Offer page and Management (.mgmt-keys, set management.flip). It shows once the card sequence is over. Hover works, and a mouse click on it flips the card like pressing Y. Y does nothing while the sequence plays.
- Header is back, now reading "Sponsor" (was "Sponsor Benefit", then hidden). The CTA button stays hidden; the hint bar keeps Esc Back / Space Skip, then Continue.
- Line under the card: "Challenges complete / Effect starts tomorrow" ("Active," removed). It sits at a fixed spot below the Y Flip key.

Files: mtx/js/components/match-result.js, mtx/css/match-result.css (.mres-sp__keys, .mres-sp.is-ready), index.html (-yf3). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-yflip.js and .css.

Check: Y and a mouse click on the hint both flip the card; the key is hidden during the sequence. Header "SPONSOR" shown, CTA hidden. Card, key and line do not overlap. Screenshot taken, save restored.

Status: pushed, Nattaset 7633eec + mtxworkingstation b6abcf4 (2026-12-22).

## 2026-12-22: Sponsor Benefit page, no header and no CTA button

What changed: the Sponsor Benefit page hides its header ("Sponsor Benefit") and the CTA button. The hint bar stays: Esc Back, Space Skip, then Space Continue. Other Match Result pages are not changed.

Files: mtx/css/match-result.css (.mres.is-spon .mres__title / .mres__cta), index.html (match-result.css -pg2).

Check: on the sponsor page, header and CTA are display none, and the hints read "Esc Back Space Continue" at the end. Screenshot taken, save restored.

Status: pushed, Nattaset 1c1598a + mtxworkingstation eb45dc8 (2026-12-22).

## 2026-12-22: Sponsor Benefit line reads "Effect starts tomorrow"

What changed: the line under the completed sponsor card now reads "Challenges complete / Active, effect starts tomorrow". It was "... effect starts after 1 Simulate Day". The CSS still shows it in capitals. The Manager toast and the note text are unchanged.

Files: mtx/js/components/match-result.js, index.html (-pg2).

Check: Sponsor Benefit page, all complete: "CHALLENGES COMPLETE / ACTIVE, EFFECT STARTS TOMORROW". Save restored.

Status: pushed, Nattaset 1c1598a + mtxworkingstation eb45dc8 (2026-12-22).

## 2026-12-22: Sponsor Benefit is its own Match Result page, always the last one

What changed: the sponsor card is no longer an overlay. It is a normal Match Result page, "Sponsor Benefit" (page key spon). It is always the last page: Fighter Progression > Quests > Style Level Unlocked (when it shows) > Sponsor Benefit.
- It shows only when this match moved at least one sponsor challenge. Same rule as before.
- It works like the other pages. First visit: the card rises, flips to the back and the moved challenges count up. All done: it flips back to the Active front with "Challenges complete / Active, effect starts after 1 Simulate Day". A Skip jumps to the end. Then A Continue leaves Match Result with the fade. Esc / B Back goes to the page before it. A revisit shows the end state at once.
- Page background = the Fighter Progression background, with the focus ring on the card. No dim or blur (it is a page now). The overlay no-input transition and the end-of-Continue trigger are gone.
- Benefit timing in Manager is unchanged: stage ready, Active on the next Simulate Day.

Files: mtx/js/components/match-result.js (spoPageHtml / spoPageStart / spoPageEnd, pages list, skip), mtx/css/match-result.css (.mres.is-spon, .mres-sp.is-page), index.html (-pg1). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-page.js and .css.

Check (save restored after):
- allclear + complete: prog > quest > slvl > spon, title "Sponsor Benefit", Skip then Continue, hints Esc Back / Space Continue. Back goes to slvl, A comes back to spon in the end state, A Continue closes.
- normal + progress: prog > quest > spon.
- no progress: prog > quest, no sponsor page.

Status: pushed, Nattaset 1c1598a + mtxworkingstation eb45dc8 (2026-12-22).

## 2026-12-22: Random Event pack, file names = event id

The user picked ID only. Files in exports/random-event-cards/webp/ are named EVN_<id>.webp (variants EVN_<id>-<n>.webp), the same names as the prototype art folder. For a short time they were EVN_<id>_<title>.webp; that was reverted the same day. The title of each id is in index.json (art team _index.csv, spelled right). README updated.

Files: exports/random-event-cards/ (webp names, index.json, README.md).

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Random Event art, the last 179 cards from MTX_Event_Cards (all 347 new now)

What changed:
- The new download "Random Event-20261222T090312Z-1-002 / MTX_Event_Cards" has all 347 cards. The 179 that still had old art are converted the same way as the first 168: crop 1720 x 2114 at 100,98, then 600 x 738 WebP q70 (ffmpeg, see the 2026-12-18 entry). They overwrite the old files in mtx/assets/img/events/random-event/art/. Examples: EVN_22 to 39, 60 to 78, 101 to 140, 161 to 179, 227 to 253, 270 to 280, and every variant event.
- The 168 cards already done are byte for byte the same in the new download and were left as they are. _index.csv is the same too.
- All 347 art files are now 600 x 738. No old 1536 x 768 art is left. Folder 29 MB.
- event-card.js: the art URL gets ?v=347, so browsers drop the cached old pictures. Bump it when the art changes again.
- Pack exports/random-event-cards/: all 347 WebP (29 MB), index.json with 347 rows, README updated.

Files: mtx/assets/img/events/random-event/art/ (179 files), mtx/js/components/event-card.js, index.html (event-card -a347), exports/random-event-cards/. Backup of the 179 old pictures: .work/backup/random-event-art-2026-12-22/old-art/.

Check: EVN_274, EVN_22, EVN_101 and EVN_247-1 load at 600 x 738. The EVN_274 "Take Over a Failing Promotion" card shows the new art.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Sponsor card end of Match Result, smooth out (no hard cut)

Problem: at the end of the sponsor card, Match Result disappeared in one frame. The close fade in match-result.css (.mres.is-closing, opacity .4 s) never played on any Match Result close: dialog.css "#stage > :not(#dialog) { transition: filter .18s }" has 2 ids and outranks it.

What changed, after the hold at the end of the card:
1. The card sinks 36 px, scales to .94 and fades out (.6 s). The "Challenges complete" line fades with it.
2. The blur and dim fade (.8 s, starting at .2 s).
3. At .7 s, Match Result closes with a real fade (.38 s). It is gone at about 1.1 s.

The close fade fix (#stage > .mres.is-closing:not(#dialog)) also makes every other Match Result close fade instead of cut.

Files: mtx/js/components/match-result.js (exit step), mtx/css/match-result.css (.is-exit, close fade fix), index.html (-sb5 to -sb8). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-exit.js and .css.

Check (sampled every 40 to 80 ms): card opacity 1 to 0 over .6 s, dim 1 to 0 by 1.0 s, page 1 to .03 by 1.07 s, then removed. Save restored.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Random Event card pack for the front-end dev (exports/random-event-cards)

What changed: a new folder exports/random-event-cards/ holds the 168 new Random Event cards (MTX_Event_Cards) as compressed WebP, ready to pull from git. Size: 600 x 738, q70, cream frame and label cut, 15 MB in total (source PNGs 1.3 GB). It also has index.json (id, title, type, accent, file) and a README.

Checked: every PNG in MTX_Event_Cards (168) is already in the prototype art folder and tracked in git. The 179 images with no new art (144 events) are not in the pack. The prototype still shows their old art.

Files: exports/random-event-cards/ (webp/, index.json, README.md). The images are copies of mtx/assets/img/events/random-event/art/.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Sponsor card at the end of Match Result, blurred background and focus ring

What changed: while the sponsor card plays, the Match Result page behind it is blurred (backdrop blur 14 px, dim 60 %, was a 72 % dim with no blur). The card gets the standard flowing focus ring: same gradient, width and gap as the base.css .focus-ring, with square corners like the card. It fades in as the card rises. No glow, which was removed on purpose earlier. The ring is its own element (.mres-sp__ring), because the .focus-ring class on the card would flatten its 3D flip.

Files: mtx/js/components/match-result.js (ring element), mtx/css/match-result.css, index.html (-sb3 / -sb4). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.pre-ring.js and .css.

Check: blur is on, the ring shows at full opacity with the flow animation and a 4 px gap each side on screen, and a screenshot was taken during the count. Save restored.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Offer page, A Choose (Hold) moves from under the card to the hint bar

What changed: under the selected card there is now only Y Flip. A Choose (Hold) is in the bottom hint bar instead: Esc Decline, Space Choose (Hold), X Reroll (Hold) when the manager perk gives a reroll. Every card with a key on it now shows only Y Flip: Offer, Management, Random Event.

Files: mtx/js/data/hints.js (offer, offer.card), index.html (hints -of1). Backup: .work/backup/select-hint-2026-12-22/hints.pre-offer.js.

Check: the hint sets render, bar "Esc Decline, Space Choose (Hold), X Reroll (Hold) 1/1", card "Y Flip".

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Sponsor card description = the sponsor's quote from the sheet

What changed: every sponsor card description is now the Quote column of "[MTX] - Ultimate Fight Status - Sponsor.csv". All 16 sponsors are matched by No. (SPN_n). Before this, 10 sponsors had no quote and showed "<focus> focused sponsor.". Changed: Shark Spark "Fuel the Predator." (was "Push Past Your Limits."), SPN_5 "Legacy in Every Strike." (was "Forging Tomorrow."), and 10 new quotes.

Not changed: names. The sheet now says Twins Special (SPN_5, prototype Primehook) and Crown Brew (SPN_11, prototype Crown Couture).

Files: card-prototype/data/sponsors.json (quote), mtx/js/data/mgmt-cards.js (rebuilt), index.html (mgmt-cards -q1). Backup: .work/backup/sponsor-quote-2026-12-22/.
Rebuild: node tools/build-mgmt-cards.mjs

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Sponsor card at the end of Match Result is a transition with no input, no Y Sponsor

User follow-up to the entry below:
- Fighter Progression has no Y Sponsor any more (the hint and the key are gone).
- After the last Continue, the card plays as a transition. Nothing can skip, flip or close it: no CTA, no hint bar, and every key is ignored. When it ends, it holds 1.8 s (1.2 s when not complete), then Match Result closes by itself.
- It shows only when this match moves at least one challenge. Same as before.
- All done: the card flips back to an Active front (Duration), and the line reads "Challenges complete / Active, effect starts after 1 Simulate Day". In Manager the benefits still start on the next Simulate Day (stage ready, entry below).

Files: mtx/js/components/match-result.js, mtx/css/match-result.css (.is-spo hides CTA and hints), index.html (-sb2). Backup: .work/backup/sponsor-benefit-2026-12-22/match-result.v2.js.

Check (save restored after): no Sponsor hint on any page. A / Esc / Y during the card do nothing. It closes by itself about 7.4 s after it opens. End state: Active front with the line.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Sponsor card benefit, shown at the end of Match Result, Active after 1 Simulate Day

What changed
- Match Result: the sponsor card no longer plays at the start of Fighter Progression. The bars play at once. When this match moves a challenge, the card plays at the END: A Continue on the last page opens it. Same sequence: rise, flip to the back, count, a done row struck.
- When every challenge is done, the card flips back to its front, which stays Inactive. The line under it reads "Challenges complete / Benefits active after 1 Simulate Day". The card stays up: A Continue leaves Match Result, Y flips, Esc closes it.
- Y Sponsor on Fighter Progression still opens the card by hand, as before.
- Manager: new sponsor stage "ready". When a fight completes the challenges, the stage goes to ready, not Active. The toast reads "challenges complete, benefits active after 1 Simulate Day". The benefits stay off: isSponsorActive is false.
- Simulate Day: the stage is checked before the deadline ticks. If it is ready, or the challenges are done for any other reason, the card is kept and turns Active for its full days. This holds when only 1 deadline day is left too. On load, a done contract is never dropped at deadline 0.
- The card in the ready stage shows like Inactive, with full progress. The note reads "active after 1 Simulate Day". The Dev toggle turns ready to Active.

Files: mtx/js/screens/screen-manager.js, mtx/js/components/match-result.js, index.html (-sb1). Backup: .work/backup/sponsor-benefit-2026-12-22/.

Checks (save backed up before and restored after):
- Match Result, sample all complete: no card at the start. Continue on the last page opens it. It ends on the Inactive front with the line, and Continue leaves.
- Deadline 1 day left, challenges done, Simulate Day: the sponsor is kept and the stage is Active.
- A fight completes the challenges: the stage is ready and the benefits are off. Simulate Day: Active.
- Not done with 1 day left: Simulate Day withdraws the offer, as before.

Status: pushed, Nattaset 1f52873 + mtxworkingstation a545bca (2026-12-22).

## 2026-12-22: Loadout grid choosing, other slots dim as a whole (overflowing art too)

Problem: while choosing in the grid, the other slots of the group got a 70 % black diamond overlay (.tl-sdim, 135 px). The fighter art that overflows the slot on purpose stuck out of the diamond and stayed bright.

What changed: Special / Decisive / Signature slots that are not being filled get .tl-slot.is-dim, so the whole art has filter brightness(.3). That is the same darkness as 70 % black, the same way the Perk slots already did it. The diamond overlay is no longer drawn. Perk and the 30 % fade of the other groups are not changed.

Files: `mtx/js/screens/screen-loadout.js` (clusterHtml is-dim, dimHtml skips these slots), `mtx/css/loadout.css` (.tl-slot.is-dim > .tl-slot__art), `index.html` (-dim1). Backup: `.work/backup/slot-dim-2026-12-22/`.

Check: grid mode on slot 3: slots 0 to 2 are dim (brightness .3), no .tl-sdim, and the overflowing art is dark too.

Status: pushed, Nattaset e8e81d1 + mtxworkingstation 7541ce2 (2026-12-22).

## 2026-12-22: Loadout / Customize hint bar, no Space Select, no Z / C Style

What changed:
- Loadout tab: the A / Space "Select" hint is gone in every state (preset list, group, slot), and so is the disabled Select on the Profile / Inventory fallback bar. Z / C "Style" is gone from the bar in group, slot and grid. The style keys stay on the slice row, as glyphs on the page. Both keys still work.
- Customize tab: "Select" is gone in the colour picker and the emote wheel.
- Kept: Space "Details" in the Loadout grid, and Space "Equip" / "Color" / "Place" in Customize. These name a real action, not Select.
- hints.js catalogue updated: loadout.group, loadout.slots, loadout.customize.color.

Bars now (keyboard): group ESC Close, Y Preset, R Save. Slot ESC Back, Y Preset, 1-4 Slot, X Remove, R Save. Grid ESC Back, Space Details. Customize ESC Close, Space Equip, X Reset, R Rotate.

Files: `mtx/js/screens/screen-loadout.js`, `mtx/js/screens/screen-customize-redesign.js`, `mtx/js/data/hints.js`, `index.html` (-nsel1). Backup: `.work/backup/select-hint-2026-12-22/`.

Status: pushed, Nattaset e8e81d1 + mtxworkingstation 7541ce2 (2026-12-22).

## 2026-12-22: Equipped flag removed from the Loadout too

User correction: the equipped tag (flag) must be gone everywhere, not only on the Skill tree. The 6f4a3fa change kept it on the Loadout.

What changed: the hide rule for .sf__flag / .sf__elab is now global, not scoped to #s-skilltree. Loadout slots and the Loadout grid (every group, every mode) show no flag and no edge label. The tier display is unchanged.

Files: `mtx/css/skill-frame.css`, `index.html` (skill-frame.css -notag3). Backup: `.work/backup/skill-equip-tag-2026-12-22/skill-frame.pre-global.css`.

Check: Loadout slot mode and grid mode for all 4 groups: flags in the DOM 0 to 4, visible 0.

Status: pushed, Nattaset e8e81d1 + mtxworkingstation 7541ce2 (2026-12-22).

## 2026-12-22: Loadout, slot focus ring above the decoration, under the slot art

Problem: on the Loadout page (Special / Decisive / Signature D-pad groups), the slot focus ring sat behind the group lines and the next slots (`.tl-dring` was z-index -1 at hub level). The cluster is a scaled layer of its own, so a hub-level z-index could not place it between the lines and the slot.

What changed:
- The slot ring for D-pad / Signature groups is now drawn inside its cluster. Order: D-pad lines and the other slots, then the ring, then the focused slot. So the ring shows in full over the lines and the next slots, and the slot art that overflows on purpose still sits on top of it.
- Ring size and place are the same as before (139 + 4 px in hub px, centred on the slot). The ring in / out animation (.14 s) runs inside the cluster.
- Perk and the group ring are not changed.

Files: `mtx/js/screens/screen-loadout.js` (clusterRingHtml, inClusterRing, ringHtml skips those slots, ring snapshot remembers its cluster), `mtx/css/loadout.css` (.tl-dring--cl z 1, .tl-slot.is-ringed z 2), `index.html` (-rz1). Backup: `.work/backup/loadout-ring-2026-12-22/`.

Check: ring centred on the slot (0 / 0 offset), ring z 1 in the cluster, focused slot z 2. On Left, the new ring fades in and the old one fades out in the cluster, with 1 ring left.

Status: pushed, Nattaset e8e81d1 + mtxworkingstation 7541ce2 (2026-12-22).

## 2026-12-22: Skill tree, equipped tag removed (flag and Option G edge label)

What changed:
- Skill tree: equipped perks and moves no longer show the Equipment Chip flag under the face or the Option G edge label ("LV 01" / "E"). The tier display stays as it was (perk face tier ring by level). The yellow diamond rule is unchanged; it does not show on owned perk / move faces.
- Dev tools > Skill tree: the "Equipped tag" select (Flag / Edge label / None) is removed. The old saved value does nothing now.
- Loadout keeps its equipped flags (the rule is scoped to #s-skilltree).

Files: `mtx/css/skill-frame.css` (#s-skilltree hides .sf__flag / .sf__elab, body.tag-* rules removed), `index.html` (select removed, skill-frame.css -notag2). The app.js handler stays but does nothing without the select. Backup: `.work/backup/skill-equip-tag-2026-12-22/`.

Check: 5 equipped nodes on the tree, 0 flags or labels visible. A flag in #s-tactical still displays (block).

Status: pushed, Nattaset 6f4a3fa + mtxworkingstation 15ed0ce (2026-12-22).

## 2026-12-22: Rewards, mouse hover selects

What changed:
- Rewards: hovering a reward tile with the mouse selects it, and the detail panel shows that item, as in the Store. Hovering the Buy button focuses it.
- Keys / pad move on from the hovered tile. A still cursor never takes the focus back.
- Locked tiles under Dev "Skip locked" are not selected by hover.
- How: data-pointer="hover" on #s-rewards (the shared pointer-input component). No JS change.

Files: `index.html` (#s-rewards). Backup: `.work/backup/rewards-hover-2026-12-22/`.

Check: focus r1_0, then hover on tile r0_1 selects r0_1, then Right moves to r0_2.

Status: pushed, Nattaset 6f4a3fa + mtxworkingstation 15ed0ce (2026-12-22).

## 2026-12-22: Lobby waiting ping chip, bars and ms only

What changed: the ping chip top right no longer shows the "Ping" label or the Good / Fair / Poor word. It shows only the 3 bars and the value, e.g. "32 ms". Bar colours are unchanged.

Files: `mtx/js/screens/screen-lobby.js` (waitingHtml), `index.html` (screen-lobby -pg2). Backup: `.work/backup/lobby-ping-2026-12-22/screen-lobby.pre-noword.js`.

Check: chip text is "32 MS" with 3 bars lit.

Status: pushed, Nattaset a0a90c7 + mtxworkingstation cedad87 (2026-12-22).

## 2026-12-22: Lobby waiting, ping status top right

What changed:
- Lobby waiting room: a ping chip sits top right (x 1610, y 84, 250 x 46 in the 1920 frame, right edge 60 px in, top lined up with the Lobby title). It reads "Ping", then 3 bars, then "32 ms Good".
- Same chip box as .cl-server, and the same bars and colours as the lobby list: 60 ms or less Good (green), 120 or less Fair (yellow), above that Poor (red).
- Joining a lobby, or watching one, shows that lobby's ping from the list. Your own new lobby shows 32 ms.

Files: `mtx/js/screens/screen-lobby.js` (waitingHtml chip, room.ping on join / watch), `mtx/css/screens.css` (.cl-wping), `index.html` (versions -pg1). Backup: `.work/backup/lobby-ping-2026-12-22/`.

Check: host room shows PING 32 MS GOOD top right. Only the backgrounds sit under the chip.

Status: pushed, Nattaset 3f87cd2 + mtxworkingstation 19eae15 (2026-12-22).

## 2026-12-22: Match Result Quests, tracked always on top, untracked with no progress hidden

What changed (Quests page of Match Result):
- Tracked quests always come first, progressed or not. Among them: completed this fight, then progress, then no change, then completed before.
- Below them: only untracked quests that moved this fight. Completed this fight comes first, then progress. Untracked completed rows still slide in as before.
- Untracked quests with no progress this fight are not listed. That includes untracked quests completed before this fight.
- If no untracked quest moved, the list shows the tracked quests only.
- The Style Level Panel count (n / 15) still counts every quest of the level.

Check (node, sample data): Normal shows 9 of 15 rows (4 tracked, then 3 completed and 2 progressed untracked). Quest all clear shows 13 of 15 (4 tracked, then 9 completed untracked).

Files: `mtx/js/components/match-result.js` (qData sort and filter), `index.html` (match-result.js v=64-spo-qs1). Backup: `.work/backup/quest-sort-2026-12-22/`.

Status: pushed, Nattaset fdd6553 + mtxworkingstation 33446f9 (2026-12-22).

## 2026-12-22: Style Level Unlocked, unlock card animation calmer (design unchanged)

User: the unlock card animation looked cartoon; the design is solid, so only the motion changed.

What changed (phase 3, each card staggered 220 ms as before):
- Lock: no more wobble (rotate -14 to +12 deg) and 1.8x blow-up. It now fades up 8 px and shrinks to 0.92 in 0.3 s.
- Card: no more scale bounce to 1.04 with overshoot. Only the edge flashes red (1 px grey to 2 px red and back) in 0.5 s ease-out.
- Red ring burst from the card centre: removed.
- Light sweep: kept, 0.45 s (was 0.55 s) on an even curve.
- Not changed: brush venue art, gold value, texture, colours, card layout, timing of the unlock order.

Files: `mtx/css/match-result.css` (.mres-sv__lock / __card animations), `index.html` (match-result.css v=64-spo-ua1). Backup: `.work/backup/unlock-anim-2026-12-22/`.

Check: rules load in the browser (lock / pop / sweep as above, ring not used). The full page was not played, so as not to add XP to the shared save.

Status: pushed, Nattaset fdd6553 + mtxworkingstation 33446f9 (2026-12-22).

## 2026-12-22: Match History, Filter hint removed, tabs moved right

What changed:
- Hint bar on Match History: the LT + RT "Filter" entry is gone. It now shows Back, Select, Move. The tabs are switched with the Q / E (LT / RT) glyphs on the tab row at the top only. The keys still work.
- Tab row: All / Ranked / Casual moved right, so the glyphs no longer touch the tabs. On Xbox the LT / RT glyph is about 49 px wide and overlapped the All tab by about 9 px. Tabs now start at 64 / 329 / 594 px (were 38 / 303 / 568) and the row is 913 px wide (was 861). Only #s-history; the Leaderboard is unchanged.
- Gaps measured (screen px): keyboard 29 / 40, PS 18 / 29, Xbox 12 / 23, and Xbox with Casual active 12.

Files: `mtx/js/data/hints.js` (history), `mtx/css/screens.css` (#s-history .lb-tabs / .lb-tab), `index.html` (versions -mht1 / -mht2). Backups: `.work/backup/history-tabs-2026-12-22/`.

Status: pushed, Nattaset fdd6553 + mtxworkingstation 33446f9 (2026-12-22).

## 2026-12-22: Video only, Dev 2D / 3D / Video pick removed, Lobby always plays its videos

What changed:
- Dev tools: 3D tab: the Character row 2D / 3D / Video is gone. The character mode is always Video. Screens that have no clip still show their 2D art, and the 2D files stay.
- Dev tools: Lobby video: the "Lobby videos" checkbox is gone. Lobby waiting (and the countdown) always plays `mtx/assets/video/lobby-waiting.mp4`; Match starts in (standby) always plays `lobby-standby.mp4`. The Scale / X / Y fields stay.
- An old saved value (`mtx.sbVideo` = 0, or a saved mode of 2d / 3d) no longer changes anything.

Files: `mtx/js/components/character3d.js` (modeOf always video, setMode no-op), `mtx/js/dev-character3d.js`, `mtx/js/screens/screen-lobby.js` (sbVideoOn always true), `index.html` (checkbox removed, versions -vo1). Backups: `.work/backup/video-only-2026-12-22/`.

Check: with mtx.sbVideo = 0, Lobby waiting plays lobby-waiting.mp4 (readyState 4, playing), Dev 3D tab has 0 mode buttons, no console errors.

Status: pushed, Nattaset fdd6553 + mtxworkingstation 33446f9 (2026-12-22).

## 2026-12-22: Full review report (after-match flow, input audit, scenario run, work log, player data), report pushed

What changed:
- Reports were written to `docs/review-2026-12-22/`: 00 overview with task plan, 01 after-match review, 02 work log 2026-12-14 to 22, 03 input consistency audit, 04 scenario run, 05 player data inventory.
- They were joined into one file, `docs/REPORT-2026-12-22-full-review.md`. Nothing is shortened.
- Top items: fight result not connected (always a win, random loss after); progression buffs written into code; hold vs tap differs for the same actions; duplicate hint keys; destructive actions without a confirm; wallet / record differ between screens; tournament overview opens the wrong event; 3 missing files (404).
- The only product change is the Dev Player data editor (see its own entry). The lobby "Hold Space" toast and the mouse-click-on-hold findings are listed in task plan G.

Status: report pushed in 178d88b; the rest pushed in Nattaset 3f1aaaa + mtxworkingstation 49437d8.

## 2026-12-22: Scenario run report, a full play-through as a player (not committed)

What changed
- Docs only, no product code. A play-through from first run (shader, intro, login, character creation, name entry) through every main menu tile, Career / Mastery / Management, Store, Profile, Tournament, Custom Lobby, Options / Settings / Friends, plus Quick Fight and Rank Fight pushed through Standby, Statistics and Match Result.
- 36 issues (6 High), a coverage table, a hold-vs-tap table (16 cases), keys shown twice, and the locked or unconnected systems with their localStorage keys.
- Main findings: fight outcome not connected (Quick Fight always a win, Rank rolls the result after the Match Result shows a win, no draw), wallet / record data differ between screens, every tournament opens "MTX Bangkok Open", a tournament ticket can be bought without enough credit, and three 404 assets.
- The browser's localStorage was backed up, cleared for the first-run test and restored afterwards.

Files: docs/review-2026-12-22/04-scenario-run.md (new).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-22: Dev panel Player data editor, presets and data inventory (not committed)

What changed
- The Dev tab "Player" is now "Player data". The cards of player.js stay at the top. New cards come below them:
  - **Presets**: New player, Mid game, End game all unlocked, Broken numbers test (0, negative, huge, NaN past every clamp), Reset to defaults. Each preset writes every value, then reloads the page.
  - **Progress of every style, live**: E, S, R, Style level and Skill points for all 5 Tactical styles, through MTX_PLAYER. A typed level starts at 0 XP.
  - **Unlocks and saved values**: All Tactical styles unlocked and Fans are live. R points, Customize tickets, Match fitness, Simulated days, Sponsor days left, Manager, Sponsor, and All / None for store items owned, rewards claimed and collection cards are saved keys, so "Reload to apply" shows up after an edit.
  - **Read only**: Attribute points earned, Rank, Quests, Skill tree nodes, Match history W L D and KO rate, Leaderboard stats, Tournament, Character slots, each with where it comes from.
- Inventory of every progress and unlock value (key, file:line, readers, persists, safe), with findings: docs/review-2026-12-22/05-player-data-inventory.md. Findings include: a 0 value is lost for fans and Store R points, `mtx.player` is not clamped on load, and win / loss has three sources that do not match.

Files: mtx/js/dev-player-data.js (new), index.html (tab label, script `dev-player-data.js?v=pd1`), docs/review-2026-12-22/05-player-data-inventory.md (new).
Backups: .work/backup/player-data-2026-12-22/index.pre-pd1.html, handoff.pre-pd1.md.
Rebuild: none.
Checks: `node --check mtx/js/dev-player-data.js` passed. Not tested in the browser yet (the coordinator tests it).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Sponsor card moves into Fighter Progression (Y), flip back before Active (not committed)

What changed
- The separate Sponsor Challenges page is gone. The sponsor card is now an overlay on Fighter Progression.
- Y on Fighter Progression opens the player's Manager sponsor card in every case. Y flips it, and Esc / B (or A) closes it. The hint bar shows "Y Sponsor", then "Y Flip" and "Esc Close" while the card is open.
- When this match moves a sponsor challenge (done or not), the card opens by itself before the E / S / R bars play. This happens only the first time the page plays:
  1. The card rises in and flips once to the back.
  2. The challenges that moved count up. A done row gets struck.
  3. If every challenge is done, the card flips back to the front. Only when that flip is over does the card turn Active and the "Challenges complete / Benefits active" line come in (before, the Active front showed at once).
  4. The overlay closes by itself and the bars play.
  A skips the sequence to its end.
- Dev > Match Result: the "Sponsor Challenges page" checkbox is gone. The select is now "Sponsor card, Y on Fighter Progression", with a new option "Sample, no progress" (no auto sequence, Y only).
- Checked in the preview:
  - no progress: no auto overlay; Y opens, Y flips, Esc closes
  - all complete: auto sequence, flip back, then Active, then it closes and the bars play
  - The hints change as expected.

Files: mtx/js/components/match-result.js, mtx/css/match-result.css, index.html (v=64-spo). Backups: .work/backup/mres-prog-2026-12-21/match-result.pre-spo.js and .css.
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Sponsor Challenges page: no floating text or glow, auto Next (not committed)

What changed
- Removed from the Sponsor Challenges page:
  - the +N floating text
  - the glow behind the card
  - the light sweep
  - the gold ring burst
  - the row light-up and number pop
- Kept: the card rise and bounce, the one flip, the number count, the strike line on a done row, the flip back to Active, and the "Challenges complete" line.
- No Next any more: the page goes on to Fighter Progression by itself, 1.2 s after it ends (0.6 s after a skip). Checked: progress sample 6.3 s, all complete sample 7.5 s.

Files: mtx/js/components/match-result.js, mtx/css/match-result.css, index.html (v=63-spon).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Match Result Sponsor Challenges page, before Fighter Progression (not committed)

What changed
- New page "spon" in Match Result. It comes before Fighter Progression (ESR), because the sponsor benefits count in the ESR XP.
- When it shows:
  - The player has a sponsor in Manager whose challenges are still running (sponsorStage "deadline").
  - This match moves at least one challenge. Done or not, the page looks the same.
- It shows once per Match Result. Back never returns to it.
- Sequence, using the existing sponsor card (MTX_MGMT, Figma 1470:141414 front / 1470:141440 back):
  1. The card rises from below with a tilt and a bounce, over a soft glow.
  2. It flips once to the back. The card swells during the flip and a light sweep crosses it.
  3. Each challenge that moved counts up one after another. The row lights up, a green +N floats off, and a done row gets a strike line and a rumble.
  4. If every challenge is done, the card flips back to its front as Active, a gold ring bursts, the glow turns gold, and "Challenges complete / Benefits active" shows under the card.
- A skips to the end state. Then A goes on to Fighter Progression.
- Sample match gains per challenge: Win +1, Streak +1, Fanbase +140, Damage +96, Any Part Strike +24, Head / Body / Leg Strike +9 / +8 / +7. The store is not written.
- Dev > Match Result:
  - New checkbox "Sponsor Challenges page" (mtx.mresSpon).
  - New select "Sponsor challenges" (mtx.mresSponScen) with three options:
    - Player's sponsor in Manager
    - Sample, progress (Figma values on SPN_1 Tier 1)
    - Sample, all complete

Files
- mtx/js/components/match-result.js (spon page)
- mtx/css/match-result.css (.mres-sp rules)
- index.html (dev controls; match-result.js v=62-spon, css v=60-spon)
- Backups: .work/backup/mres-prog-2026-12-21/match-result.pre-spon.js and .css

Figma: read only, nothing changed.
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Typo fix "Aftermath" to "Aftermatch" (not committed)

What changed
- Fighter Progression, buff table: the match row reads "Aftermatch EXP Gain", "Aftermatch SXP Gain" and "Aftermatch RXP Gain" (it read "Aftermath EXP" and so on).
- The middle cell of the Total box reads "Aftermatch".
- Comments in the code were fixed the same way.
- Figma: the buff table 1466:109502 has no "Aftermath" text, so nothing changed there.

Files: mtx/js/components/match-result.js, mtx/css/match-result.css (comment only), index.html (match-result.js v=59-amatch).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Style Level Unlocked page: no bg blur, new title (not committed)

What changed
- The page title reads "Style Level Unlocked" (it read "Style Unlock").
- The background level art has no blur filter now.
- Figma:
  - The blur effect is removed from "bg art 02" in Before (1469:140582) and in Cards Locked (1469:140944).
  - The title text is now "STYLE LEVEL UNLOCKED" in Before (1469:140910) and in Cards Locked (1469:140993).

Files: mtx/js/components/match-result.js, mtx/css/match-result.css, index.html (v=58-slvl).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Style Unlock page: "Unlocked" label removed (not committed)

What changed
- The label above the unlock cards is gone from the prototype. It read "Unlocks at Style Level 03" and then "Unlocked".
- Figma: the text "unlocked label" 1469:140768 was deleted from Before 1469:140581. Backup: .work/backup/2026-12-21-17-51-26-delete_multiple_nodes.
- The label in Cards Locked (1469:141065, "Unlocks at Style Level 03") was not touched.

Files: mtx/js/components/match-result.js, index.html (v=57-slvl).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Style Level Up page title now "Style Unlock" (not committed)

What changed
- The page title on the Match Result Style Level Up page reads "Style Unlock".
- Figma: the title text is now "STYLE UNLOCK" in Before (1469:140910) and in Cards Locked (1469:140993).

Files: mtx/js/components/match-result.js, index.html (v=56-slvl).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Style Level Up background art overlap fix (not committed)

What changed
- Bug: the level art is transparent line art. After the dissolve, art 02 stayed visible under art 03. The three noise layers of art 03 also stacked on the full art.
- Fix: art 02 fades out while art 03 dissolves in. The noise layers fade out once the full art 03 is in.
- Checked in the preview: at the end only art 03 shows, and the same after a skip.

Files: mtx/css/match-result.css, index.html (v=55-slvl).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Style Level Up page: bg scratch texture, "Phra nakorn" name, card texture 50 % (not committed)

What changed
- The background gets the Texture / Scratch at 20 %, lighten (Figma bg texture 1469:140601). It sits under the scrim.
- The style name reads "Phra nakorn", with a space, as in Figma.
- The card Texture / Scratch is now 15 % (user 2026-12-22; it was 50 % for a short time). It now sits under the venue brush art, as in Figma; before, it covered the brush and the brush looked wrong.
- Figma: the Texture / Scratch on all 10 cards in Before 1469:140581 and Cards Locked 1469:140942 is now at 15 % opacity.

Files: mtx/js/components/match-result.js, mtx/css/match-result.css, index.html (v=54-slvl).
Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Match Result Style Level Up page, "Quest all clear" scenario (not committed)

What changed
- New Dev > Match Result scenario "Quest all clear, Style Level up" (localStorage mtx.mresScen = allclear). Every tier 3 quest finishes this fight (panel 15/15).
- After the Quests page ends, the new Style Level Up page comes on by itself after 1.4 s. There is no Next. It does not come again after Back.
- Style Level Up page, from Figma 1469:140581 (Before) and 1469:140942 (Cards Locked):
  - Background: level art 02, blur 5.3 px (Figma 10.6) under a 60 % scrim. Style name in red, level track 01-05.
  - Sequence:
    1. The 5 cards come in locked: black overlay, lock in the centre, grey text, label "Unlocks at Style Level 03".
    2. Art 03 dissolves in over art 02 in noise steps.
    3. Node 03 becomes current and the red fill runs on.
    4. The cards unlock one by one, 220 ms apart. On each: the lock shakes and pops off, a red ring bursts, a light sweep runs, the overlay fades, the venue brush art and the colours come in, and the label changes to "Unlocked".
  - A skips to the end. The hint bar says Continue.
- Cards follow the user's Figma edits: no check icon, text at y 23, venue brush art at 20 % (exported to assets/img/quests/unlock-card-brush.png).
- New assets: mtx/assets/img/quests/unlock-card-brush.png and mtx/assets/svg/card-lock.svg.

Files
- mtx/js/components/match-result.js (slvl page, scenario, auto advance)
- mtx/css/match-result.css (.mres-sv rules)
- index.html (scenario option; v=50-slvl)
- Backups: .work/backup/mres-prog-2026-12-21/match-result.pre-slvl.js and .css

Figma
- New frame "Style Level Up - Cards Locked" 1469:140942 (a clone of Before, placed below it at -7606,38606).
  - Venue art hidden, grey text, "lock overlay" rectangles (black 60 %), lock icon (from 388:145786, 44 px) in the centre of each card.
- Before 1469:140581 was not changed.

Rebuild: none. Reload the preview, set Dev > Match Result scenario to "Quest all clear".

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-22: Match Result Quests page lists every quest of the Style Level (not committed)

What changed:
- The Quests page now lists every quest of the Style Level being worked on: Phranakhon tier 3, 15 quests from `MTX_QUEST_DATA.phranakorn`. Before, it listed only tracked quests plus untracked quests this fight completed.
- Sort order, with tracked quests first inside each group:
  1. Completed this fight
  2. Progress changed
  3. Unchanged
  4. Completed before this fight: at the bottom, with the gold "Completed" overlay from the Quests screen (`.qs-row__done`).
- Rows in groups 3 and 4 don't animate; they settle at once.
- The slide-in animation is kept only for untracked quests completed this fight.
- The Style Level Panel count now comes from the list. It shows 2/15 before the fight and 7/15 after it.
- Sample values per quest are in the `QSAMPLE` table.

Files: `mtx/js/components/match-result.js` (backup `.work/backup/mres-prog-2026-12-21/match-result.pre-allquests.js`), `index.html` (`?v=44-allq`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Total box as three cells, each with its own unit (not committed)

What changed:
- The Total box now has three cells split by thin lines. Each cell has a small label on top and its value with its own unit below:
  - **Total:** +1,839 EXP, the largest value.
  - **Aftermath:** 1,170 EXP.
  - **Bonus:** +57%, in green.
- S and R show SXP and RXP.
- This replaces the earlier Total / Bonus split.
- Figma is not updated yet.

Files: `mtx/js/components/match-result.js`, `mtx/css/match-result.css` (`.mres-tot__c`), `index.html` (`?v=42-tot`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Total box split into Total and Bonus (not committed)

What changed:
- The Total box is now in two parts, split by a thin divider:
  - Left: "Total +1,839".
  - Right: "Bonus +57%" in green, with a small line under it: "on Aftermath 1,170 EXP" (SXP / RXP).
- This replaces the "Aftermath / Bonus" two-line version from earlier today.
- Figma is not updated yet.

Files: `mtx/js/components/match-result.js`, `mtx/css/match-result.css` (`.mres-tot__k / __x / __div / __bon`), `index.html` (`?v=41-tot`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Fighter Progression Total box shows where the XP comes from (not committed)

What changed:
- The Total box no longer reads "Total +57% +1,839". That looked as if the bar went up by 57 %, when the % is the bonus on the match XP.
- New layout:
  - Left: "Total EXP" (SXP / RXP).
  - Middle, two small lines:
    - "Aftermath 1,170": the XP from the match.
    - "Bonus +57% +669": the buff rows' % in green, then the XP that gives.
  - Right: the total XP, big: "+1,839".
- All values count up as the rows come in.
- Figma is not updated yet.

Files: `mtx/js/components/match-result.js` (tots markup, prSet), `mtx/css/match-result.css` (`.mres-tot__k / __why / __x`), `index.html` (`?v=40-tot`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Quests page: "Quests completed" goes up with each quest (not committed)

What changed:
- The Style Level Panel count ("Quests completed") now goes up by 1 at the moment each quest finished this match completes in the row sequence, and pops each time (6, 7, 8, 9, 10, 11 / 12). Before, it went up once at the end.
- Skip, and coming back to the page with Esc, give the same final count. A row never counts twice.

Files: `mtx/js/components/match-result.js` (qPanel, qFill, qEnd), `mtx/css/match-result.css` (panel count pop), `index.html` (`match-result.css?v=38-qcnt`, `match-result.js?v=39-qcnt`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Fighter Progression gain fill at 100 % opacity (not committed)

What changed:
- The white gain fill ("load value", the part a row adds before the colour fill catches up) on the E / S / R bars is now 100 % opacity. It was 30 %.
- Figma: Rectangle 11862 in the E / S / R progress frames set to opacity 1. Nodes: 1466:139132, 139150, 139168, 139340, 139359, 139377, 139548, 139567, 139585.
- Prototype: `.mres-sl__g` opacity 1.

Files: `mtx/css/match-result.css`, `index.html` (`match-result.css?v=37-gain`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Match Result Quests page from Figma, with its transition sequence (not committed)

What changed:
- **The Quests page is rebuilt from Figma** "Match Result Quests" 1468:140039.
  - It uses the same background and title as Fighter Progression.
  - Left: the Style Level Panel at 154,196 (style name, level, quests completed, rank-up line). Its line art and running light are the same as on the Quests screen.
  - Above the list: the header label "Tracked quests 4/4".
  - Right: the quest list at 867,196, 900x688, showing 6 rows. It scrolls past 6, with a scrollbar at 1804.
  - The rows use the Quests screen styles: `.qs-row` / `.qs-panel` rules copied from screens.css and scoped to `.mres-qp`.
- **Which quests show:** every tracked quest (4 at most), done or not, plus untracked quests completed this match.
  - Completed quests come first: tracked ones, then untracked ones. Tracked quests still running come after them.
  - A completed quest has no COMPLETED overlay. Its full bar is gold (#f6df2f) and has no end tick.
  - Only tracked quests show the flag.
- **Transition sequence:**
  1. The panel comes in from the left. The header and the rows come in from the right, 60 ms apart.
  2. The rows run from top to bottom. An untracked completed row first waits as an empty slot, then slides in. Each bar fills from its value before the match (0.6 s) while the count ticks up.
  3. A quest finished this match: the bar turns gold, the row flashes gold, the count pops and the pad rumbles.
  4. The list scrolls on its own to keep the running row in view.
  5. Last, the panel's "Quests completed" count goes up (6 to 11 / 12).
- **Controls:**
  - Space skips to the end, then continues. Up / Down scroll the list. Esc goes back to Fighter Progression.
  - No CTA button on this page: Continue is in the hint bar.
- The sample data is 7 quests in `QUESTS` in match-result.js. The old Q1-Q4 quest page and its data were removed.

Files: `mtx/js/components/match-result.js` (QUESTS, QPANEL, questHtml, qStart / qRun / qFill / qEnd / qSkip / qScroll / qBar / qBake), `mtx/css/match-result.css` (.mres-qp block), `index.html` (`match-result.css?v=36-qst`, `match-result.js?v=35-qst`).
Figma: 1468:140039 (layout and animation annotation).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Aftermath row (match XP), Total box (not committed)

What changed:
- **Aftermath row:** each stat's table now starts with the XP from the match itself.
  - Source: Match. Name: Aftermath EXP / SXP / RXP. Effect: "-". Time left: "-".
  - XP (sample fight): E +1,170, S +650, R +600.
  - The row comes in first, before the buffs.
- **Total box:** the label "Total bonus" is now "Total".
  - The XP figure now includes the match XP: E +1,839, S +878, R +852.
  - The % figure is the sum of the buff percentages only (E +57 %, S +35 %, R +42 %).
- **Level up scenario:** the starting values were lowered to E 4,300, S 3,900 and R 4,500 to fit the larger totals. E and R still level up; S still ends below 5,200 (4,778).

Files: `mtx/js/components/match-result.js` (AFTER, the Aftermath row, the Total label, SCEN), `mtx/css/match-result.css` (`.mres-pr__fx.is-none`), `index.html` (`?v=32-aft`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Up arrows: final view only, light runs up without moving (not committed)

What changed:
- The level up arrows now show only on the final view, when all three bars are the same width. They no longer appear at the moment of the level up.
- No moving copies and no overlap. There are two fixed chevrons at the Figma spots: the lower one at level top + 20.4 and the upper one 24.4 px above it. The light runs upward on a 1.2 s loop: the lower chevron is bright, then the upper one, then both rest at 30 %, the Figma look.

Files: `mtx/js/components/match-result.js` (2 arrows instead of 3), `mtx/css/match-result.css` (`.mres-sl__up`, `mres-up`), `index.html` (`?v=31-arrow`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Level up at once on a new bar, rising up-arrow loop (not committed)

What changed:
- **No hold at the cap:** when a row pushes a stat past 5,200, the level goes up right away. The bar starts again in the next range, 5,200 to 8,400, and keeps filling with the rows that follow. It no longer waits full until the end of the stat.
  - After a level up, debuffs stop at the start of the new range. There is no level down.
  - In the level up scenario, E levels up on its first row (4,900 + 410).
- **Up arrows replace the LEVEL UP chip.** They come from Figma R progress 1466:139529: Union 1468:140031, plus the 30 % copy 1468:140036 above it.
  - The asset is `mtx/assets/svg/lvup-arrow.svg`, a double chevron in #fff7e1, 27.2 x 24.2, placed 21 px after the level.
  - Loop: three copies, 1.5 s, 0.5 s apart. Each rises from below, is full at the Figma spot, 30 % at the upper spot, then fades out, so the Figma frame is what shows mid-loop.
  - It keeps looping while the page is open. The level number still pops when it goes up.

Files: `mtx/js/components/match-result.js` (prSet levels up the moment the value passes the top, prLevelUp, the arrow markup), `mtx/css/match-result.css` (`.mres-sl__up`, `mres-up`), `mtx/assets/svg/lvup-arrow.svg` (new), `index.html` (`match-result.css?v=30-arrow`, `match-result.js?v=30-arrow`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Fighter Progression level up scenario (not committed)

What changed:
- **Level up beat:** when a stat's value passes the top of its range (5,200), its colour fill runs full and holds about 0.75 s. Then:
  - the level number pops up by 1, and a cream LEVEL UP chip appears above it;
  - the bar jumps back to the start of the next range, 5,200 to 8,400, and fills with what is left (E 4,900 + 669 = 5,569);
  - the pad rumbles.
  While the rows come in, the white gain fill stops at full. The next stat opens about 1.2 s later than usual.
- **New Dev option:** Dev > Match Result > **Progression scenario** (`mtx.mresScen`):
  - Normal: starts at E 3,200, S 3,000, R 3,100; no level up.
  - Level up, E and R: starts at E 4,900, S 4,600, R 5,000. E and R level up; S stays below 5,200, so both cases show.
  - It can also be passed in code: `MTX_MATCH_RESULT.play({ scenario: "levelup" })`.
- Skip with A, and coming back to the page with Esc, show the level up already done. The page always rebuilds from the value before the fight, so a stat never levels up twice.

Files: `mtx/js/components/match-result.js`, `mtx/css/match-result.css` (`.mres-sl__up`, `mres-lvpop`, `.is-reset`), `index.html` (Dev select `#mresScen`, `match-result.css?v=29-lvup`, `match-result.js?v=29-lvup`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Match Result title shows its texture (not committed)

What changed: the page title (FIGHTER PROGRESSION, and the other Match Result pages) now shows the scratch texture through the letters, like the Figma title, which has an image fill and a multiply #f6f1eb fill. Before, `.mres .mres__title` set `color: #fff7e1`, and that solid colour covered the `.tex-text` texture. It is now `color: transparent`.

Files: `mtx/css/match-result.css`, `index.html` (`match-result.css?v=28-tex`).

Rebuild: none.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Fighter Progression matched to Figma 1:1, buff order, Space / Esc (not committed)

What changed:
- **Look from Figma 1466:109377 / 139113 / 139321 / 139529**, values unchanged:
  - Background: new `mtx/assets/img/mres-prog-bg.jpg`, exported from the Figma background layers (map, left fade, Texture / Scratch 10 %, pattern 50 %, vectors 50 %). The old grunge / tag overlay is off on this page.
  - E / S / R letters: plain fill. The global Modi Thorson scratch mask is off on them.
  - Badges: 130 px fill plus a 150 px frame with a 2 px inside stroke.
  - Buff block: #0d0f14 at 70 % with a 1 px inside stroke, white 12 %, radius 4. Chips have radius 2.
  - Total boxes: 1 px inside stroke, white 20 %, radius 4.
  - Scrollbar: the global `.scrollbar` look, which matches the Figma Scrollbar instance.
  - Value tag is 85 px wide; the rest are row, text and position values from Figma.
- **Buff order:** in each stat, gains come in first and debuffs after, so the total goes up first and then down. The bar and the totals never go below the value before the fight.
- **Numbers:** whole numbers only while they count. The level shows a dim leading 0 only for one-digit levels (01); a two-digit level is all one colour.
- **No tabs, no Q / E.** Space / A = Skip, then Next / Continue. Esc / B = Back, but only to Fighter Progression or later; Rank stays behind. Continue after the last page closes the result, and it cannot be opened again.
- The scrollbar thumb follows the list on every scroll step (scroll listener).

Files: `mtx/js/components/match-result.js`, `mtx/css/match-result.css`, `mtx/js/data/hints.js` (matchResult: b Back, a Skip), `mtx/assets/img/mres-prog-bg.jpg` (new), `index.html` (`match-result.css?v=27-fig`, `match-result.js?v=27-fig`, hints.js `-mr`).

Rebuild: none. The background image is re-exported from Figma (the background layers of 1466:109377) if the art changes.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Match Result, new Fighter Progression page; Ultimate Fight only; pages chosen in Dev (not committed)

What changed:
- The Level page of the Match Result is replaced by **Fighter Progression** (Figma page Prototype, group 1466:109502: E 1466:139113, S 1466:139321, R 1466:139529, final 1466:109377).
  - E plays first, then S, then R. The stat that plays gets the wide bar (777.4 px). The other two are small (350.4 px), with even gaps. The slots slide 0.7 s between stats.
  - That stat's buff rows (Manager / Sponsor / Event) come into the table one at a time, 0.52 s apart. Each row moves the white gain fill and the value tag on the bar, and its Total bonus box counts up (% and XP). Then the colour fill catches up.
  - Final view: three equal bars (493 px) and all 18 rows grouped E, S, R. Up / Down scrolls the table; the scrollbar sits outside the table and hides when the rows fit.
  - A skips the current stat; A on the final view goes to the next page.
  - Sample data: Figma v2 scenario. E +57% +669, S +35% +228, R +42% +252. Bar range 2,000 to 5,200. The bonus XP is added to the player.
- No Rank / Casual split any more. The pages that play are set in **Dev > Match Result after an Ultimate Fight match**: Rank page (off by default), Fighter Progression page (on), Quests page (on). Stored in localStorage `mtx.mresRank` / `mtx.mresProg` / `mtx.mresQuest`. With all three off, the Match Result is skipped.
- The Match Result plays only after an Ultimate Fight match: career passes `uf: true` to `MTX_CLOBBY.startMatch`. A Main Quick Fight goes straight to the load screen.
- The Fighter Progression page uses the Figma title: left at 112 / 96. Tabs and the Skip CTA are hidden there, as in Figma; the hint bar stays.

Files: `mtx/js/components/match-result.js` (Level region replaced by the Fighter Progression region, Dev checkbox binding), `mtx/css/match-result.css` (old `.mres-lv*` rules removed, `.mres-sl` / `.mres-buffs` / `.mres-pr` / `.mres-tot` added), `mtx/js/screens/screen-lobby.js` (`uf` flag, Match Result only when `uf`), `mtx/js/screens/screen-career.js` (`uf: true`), `index.html` (Dev section, `match-result.css?v=25-prog`, `match-result.js?v=25-prog`), `mtx/js/dev-pages.js`, `mtx/js/components/nav-graph.js` (texts). Backup of the old files: `.work/backup/mres-prog-2026-12-21/`.

Rebuild: none. Test: Dev > Pages > Match Result, or play an Ultimate Fight match.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Lobby Start: hold one key only, Enter on keyboard, never Space (not committed)

- **Start (host, both ready) is a hold on one key:** Y on Xbox, Triangle on PlayStation, Enter on keyboard.
- **Space no longer starts.** Space and Enter both map to "a"; the lobby now remembers the last key pressed (`lastKey`), and only Enter starts.
  - Space stays the Ready key: with both ready, Space unreadies you, as before.
  - A short Enter tap does nothing.
- Files: `mtx/js/screens/screen-lobby.js` (lastKey, waiting input), `index.html` (`-eo1`). Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-enteronly.js`.
- Checked on 8765 with real key events:
  - Space hold: no start, you unready
  - Enter tap: stays in waiting
  - Enter hold: goes to standby

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby host menu: Make host and Kick only (not committed)

- The host can no longer move other players. "Move to spectators" (corner player) and "Move to … corner" (slot player) are removed. Players move themselves.
- Host menu on another player (corner or slot): View profile, Add friend, Make host (hold), Kick from lobby (hold), Report player.
- Files: `mtx/js/screens/screen-lobby.js` (playerActions hostActs), `index.html` (`-ho1`). Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-hostonly.js`.
- Checked on 8765 as host: menu on the slot player and on the corner player is the same 5 items, no move.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby fix: hover no longer opens the player menu (not committed)

- Bug from the entry below: hovering a player opened their context menu.
- Now hover only moves the focus. The menu opens on a click or on A / Space on that player.
- Unchanged:
  - a click on an empty spot moves you
  - Space on your own card is Ready
  - while a menu is open, hover moves between its items
- Files: `mtx/js/screens/screen-lobby.js` (hoverPick), `index.html` (`-hm2`). Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-nohovermenu.js`.
- Checked on 8765: hover slot and hover opponent give no menu; a click on the opponent gives 3 items; A on the opponent gives the menu.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby mouse: click moves, hover opens the player menu, Space is Ready (not committed)

- **Click** an empty corner or open slot: you move there at once.
  - A click on a player opens the menu.
  - A click never readies you; Ready stays Space / A on your own card.
- **Hover** a player (you or anyone else, in a corner or a slot): their context menu opens (View profile, Add friend, Report, host actions).
  - Hovering an empty spot closes it; hovering a menu item focuses it; clicking an item runs it.
- **Keys with a hover menu open:** Space, A and the arrows close it and act on the spot as before.
  - Space on your card = Ready.
  - Space on an empty spot = move.
- Files: `mtx/js/screens/screen-lobby.js` (hoverPick, click handler, waiting input), `index.html` (`-hm1`).
- Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-hovermenu.js`.
- Checked on 8765 (mouse events):
  - hover opponent: menu View profile, Add friend, Report player
  - hover empty corner: no menu; click empty corner: moved
  - hover own slot: View profile
  - click menu item runs it; Space on own card = Ready

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby: Start under the panel, move to empty spots at once, invite only from Friends (not committed)

- **Start CTA:** y 805 to y 720, 20px under the Lobby players panel. That is the same gap as from the info card to the panel. The waiting room now reads as 3 blocks: info, players, Start (Start shows once both fighters are ready).
- **Moving:** A or a click on an empty corner or an open slot moves you there at once, with no context menu. The hint reads "Move here".
  - A on a spot with a player opens the context menu (View profile, Add friend, Report, and host actions).
  - An open slot does nothing while you are already in the panel. A watcher can't move.
- **Invite:** Invite friends is gone from the lobby menus. Invite from the Friends page (F): its player menu shows "Invite to lobby" while you are in a lobby.
  - The item is disabled (40% and a "Lobby is full" toast) when the room has 3 / 3 lobby players.
  - The lobby passes its count to `MTX_LOBBY.n` / `max` (3).
- Files: `mtx/js/screens/screen-lobby.js` (playerActions, canMove, lobbyCount, waiting input, actionHint, render), `mtx/js/screens/screen-friends.js` (invite off), `mtx/css/screens.css` (end block), `index.html` (`-dm1`).
- Backups: `.work/backup/lobby-namecard-2026-12-21/` `screen-lobby.pre-directmove.js`, `screen-friends.pre-invitefull.js`, `screens.pre-directmove.css`.
- Checked on 8765:
  - empty blue corner: A moves you, no menu; open slot: A moves you back to the panel
  - opponent: menu View profile, Add friend, Report player
  - Friends menu: Invite to lobby at 2 / 3, disabled at 3 / 3
  - `.cl-start` top is 720

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby players panel fits its content (not committed)

- `.cl-spec` height is now auto: 345 to 260 at 620,440. The space under the last slot is 24px, the same as the top padding. The last slot has no bottom margin.
- The Start CTA was not moved (y 805).
- Files: `mtx/css/screens.css` (end block), `index.html` (`-lpf1`). Backup: `.work/backup/lobby-namecard-2026-12-21/screens.pre-lpfit.css`.
- Checked on 8765: top gap 24, bottom gap 24.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby: everyone lands in the panel, panel head "Lobby players n / 3", watchers only for In match lobbies (not committed)

- **Entering a room:** create or join, you land in a panel slot first, then pick the red or blue corner (empty corner, A, Switch to … corner).
  - Host: the room opens with the host in a slot, 1 / 3.
  - Guest: the host is already in the red corner.
  - Simulated player joining your lobby: lands in a slot, about 2 s later takes the free corner and readies.
- **Panel head:** "Lobby players n / 3". n counts the lobby players in corners and slots; it is at least 1. No spectator label or count in the room any more.
- **Watchers:** shown only in the Custom Lobby list, as the eye stat on In match lobbies (Friday Night Fights 14, Sunday Sparring 31; Open and Full lobbies 0, or Off).
  - Nobody can watch before a match starts: Full lobby = Close only, "Spectators can watch once the match starts".
  - In match lobby: the list hint A reads "Join as spectator"; A opens "Match in progress, Watch it as a spectator?" Watch / Cancel. Watch enters with no slot; B leaves.
- Files: `mtx/js/screens/screen-lobby.js` (LOBBIES sp, menu hint, enterRoom, join timer, tryJoin, panel head), `index.html` (`-lo3-lp1`).
- Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-landobs.js`.
- Checked on 8765:
  - host: 1 / 3 in a slot, then 2 / 3 with 2ZAX MTX in the blue corner
  - guest: 2 / 3 in a slot; Switch to blue corner moves you
  - Friday Night Fights: hint "Join as spectator", Watch dialog, inside 3 / 3
  - Knee Strike Kings (Full): Close only

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: REVERT of the 1-slot Observer panel; slots for the 3 lobby players, watchers as a count (not committed)

- Reverts the two entries below: "Spectators panel becomes Observer" and "Observer panel: same height as the corner name card".
  - Panel back to the old place and size: 620,440, 680 x 345, head "Spectators".
  - The Start CTA is back at y 805. Hold Enter on PC stays.
- **Slots (3):** only for the 3 lobby players moving between a corner and the panel (Switch to spectators / Move to spectators). Rooms start with the slots empty.
- **Watchers never take a slot.** They are the count on the right of the panel head, with an eye icon: "28 watching", or "Off".
  - They join from a full 3 / 3 lobby: the Lobby is full dialog asks "Watch as a spectator?" Watch / Cancel. The count goes up by 1.
  - They leave with B, back to the lobby list.
  - A watcher can't Ready or Start.
- Files: `mtx/js/screens/screen-lobby.js`, `mtx/css/screens.css` (end blocks: .cl-spec__watch, the 128-tall panel and Start y 847 removed; .cl-spec__count added), `index.html` (`-sl3`).
- Backups: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-slots3.js`, `screens.pre-slots3.css`.
- Checked on 8765:
  - own room: panel at 620,440 345 tall, head "Spectators 0 watching", 3 slots
  - Knee Strike Kings 3 / 3: Watch dialog; inside, "28 watching", both fighters in corners, the third player in a slot, no slot for the watcher

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby Start: hold Enter on PC again, 16px under the Observer panel (not committed)

- Start CTA on a PC keyboard shows and takes **Enter** (hold), not Y. Pads keep hold Y. This undoes the "Y on every device" change from earlier today on keyboard only.
  - A quick Enter tap does not start; with both ready, Unready on keyboard is B.
- `.cl-start` moved from y 805 to y 847, 16px under the Observer panel (which ends at y 831). Size unchanged, 680 x 60.
- Files: `mtx/js/screens/screen-lobby.js` (kbDev, startGlyph, waiting input), `mtx/css/screens.css` (end block), `mtx/js/data/hints.js` (lobby.room.ready note), `index.html` (`-stg1`).
- Backups: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-startenter.js`, `screens.pre-startgap.css`.
- Checked on 8765 (keyboard): CTA reads "Enter Start" at 620,847; tap stays in waiting; hold Enter goes to standby.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby Observer panel: same height as the corner name card, moved down (not committed)

- `.cl-spec` now sits at y 703, 128 tall, the same top and height as the corner name card (`.cl-card2`). Width and x unchanged (620, 680).
- Tighter inside: padding 12 / 20, head and Spectators line 8px apart, the seat row is 44 tall.
- Player menu pointer follows: `SPEC_Y` 767.
- Files: `mtx/css/screens.css` (block at the end), `mtx/js/screens/screen-lobby.js`, `index.html` (`-obh2`). Backup: `.work/backup/lobby-namecard-2026-12-21/screens.pre-obsh.css`.
- Checked on 8765: panel 620,703 680 x 128, name card 60,703 519 x 128, the row ends at y 815.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby waiting: Spectators panel becomes Observer (1 of 3 players), full lobby asks to watch as a spectator (not committed)

What changed:
- The room panel is now **Observer**: one live seat, head "Observer n / 1". A room holds 3 players, 2 fighters plus 1 observer.
- Under the head, a muted line shows the **Spectators** count (no cap), or Off.
- Seat actions now say "Switch to observer" / "Move to observer"; only offered while the Observer seat is free.
- **Full lobby (3 / 3):** with spectators On, the Lobby is full dialog asks "Watch as a spectator?" with Watch / Cancel. Watch enters the room with no seat: both corners and the Observer are taken, the Spectators count goes up by 1, no Ready, no Start, B leaves.
  - With spectators Off the dialog stays Close only.

Files: `mtx/js/screens/screen-lobby.js` (SPEC_MAX 1, FIGHTER2, enterWatch, tryJoin, panel, seat actions, enterRoom watch count), `mtx/css/screens.css` (.cl-spec__watch), `mtx/js/data/hints.js` (lobby.room.spec label), `index.html` (`-obs1`).

Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-observer.js`.

Checked on 8765: own room shows Observer 0 / 1, Spectators 0, slot menu Switch to observer; Knee Strike Kings (3 / 3, 27) opens the Watch dialog, Watch gives Observer 1 / 1, Spectators 28, both fighters shown, no Start.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Custom Lobby spectators: On / Off setting, no cap, count on the lobby card (not committed)

What changed:
- **Setting:** Spectators On / Off can be set in Create and Edit lobby by default. Dev › Lobby › "Lobby spectators editable" now defaults on; unticked (`mtx.clSpect = 0`) still locks it to Off.
- **No cap when On:** the 4-spectator limit is gone.
  - The room panel head shows the count only, e.g. "Spectators 12", or "Off".
  - The list is every spectator plus one Open slot at the end. 4 rows are shown and the list scrolls with the focus (W / S, LS).
  - The player menu follows the visible row.
  - "Switch to spectators" is always offered when spectators are On.
- **When Off:** the panel shows one muted line, "Spectators are off in this lobby".
- **Custom Lobby page, left lobby card:** the eye stat shows how many are watching, e.g. 12, or Off. It was "n / 4".
  - Lobby data: `sp` is now a count, or null for Off. Elbow Club and Phuket Beach Bouts are Off; Iron Shin Gym has 12 and Knee Strike Kings 27.
  - Joining a lobby brings its spectator count into the room.
- **Full lobby message:** now names player places only.

Files:
- `mtx/js/screens/screen-lobby.js` (LOBBIES, lobbyCard, specLen / specOff, spectators panel, playerActions, kick, W / S, enterRoom, spectOn)
- `mtx/js/app.js` (clSpect default)
- `mtx/css/screens.css` (.cl-spec__off)
- `index.html` (app.js and screens.css `-spu1`; screen-lobby.js was bumped again by another session's `-ad1`)

Backups: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-specunl.js`, `app.pre-specunl.js`.

Checked on 8765:
- lobby card shows 0, Off and 12
- Iron Shin Gym room head shows "Spectators 12"
- focus scrolls to rows 10, 11 and 12 plus Open slot
- the Open slot menu offers Switch to spectators and Invite friends

Note: another session edited screen-lobby.js at the same time (`-mk1-fr2-ad1`); both sets of changes are in the file.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: New Tattoo and Emote icons in the Customize category rail
- Profile > Customize: the Tattoos and Emote icons in the category rail (the row of 72 px squares) are the new ones from Figma. Emote is now a theatre mask.
- Figma (page Prototype 387:41901): Tattoo = frame 1460:189139 (shape 1460:189141), Emote = frame 1460:189143 (shape 1460:189145). Only the cream shape is used (exported as SVG); the black square behind it is left out, since the rail paints the icon as a mask (grey, dark on the active yellow tile).
- Size: each glyph fits a 40 px box centred in the 48 px icon, the same as the other rail icons.
- Files: mtx/assets/img/customize/sub-tattoos.svg, sub-emote.svg (old copies in .work/backup/2026-12-21-icons/), mtx/js/screens/screen-customize-redesign.js (icon cache key ?v=3), index.html (screen-customize-redesign.js ?v=22-emote7-ic1).
- Rebuild: export the shape node as SVG, set width/height 48 and a square viewBox 1.2x the long side, centred on the shape.
- Checked on 8765: Profile > Customize shows both new icons in the rail, Tattoos active state OK.
- Status: not committed.

## 2026-12-21: Profile opens from the Custom Lobby (Options > Profile)
- Bug: in the waiting room, Options (Tab / Menu) > Profile opened the Profile under the lobby overlay, so it could not be seen or used.
- Fix: when the Custom Lobby is open, Options > Profile hides the lobby (the room is kept), opens Profile (Tactical Loadout page 0) on top, and brings the same room back when Profile closes.
- This is now the keyboard / pad way to your own Profile in the waiting room, since A on your own card is Ready. A mouse click on your card still opens your menu with View profile.
- Checked on 8765: Tab > Enter (Profile) opens Profile, lobby hidden; Esc returns to the same room (same lobby number).
- Files: mtx/js/screens/screen-options.js, index.html (screen-options.js ?v= ...-clp1).
- Status: not committed.

## 2026-12-21: Custom Lobby waiting room, A follows the focus again, no X
- A (Space) depends on what is focused: on your own card A = Ready up (only there; the card shows it, the hint bar does not); on the other fighter, the spectator box or a slot A = Actions (player menu), shown as "Space Actions" in the hint bar. X does nothing in the waiting room any more.
- Mouse: a click on a seat or slot opens its menu (if it has actions); a click never readies you.
- Because A on your own card is Ready, your own menu (View profile, Edit style preset) is now reachable by mouse click only.
- Replaces "X Actions" from the entry "waiting room keys: A Ready only, X Actions, Y Start only" (Y Start only and no Y Preset still stand).
- Files: mtx/js/screens/screen-lobby.js, mtx/js/data/hints.js, index.html (?v= ...-ad1).
- Checked on 8765: own card A readies, opponent A opens the menu, X does nothing; hint bar: on you "Esc Leave | Q Show PIN | E Edit", on the opponent adds "Space Actions".
- Status: not committed.

## 2026-12-21: SUMMARY, Custom Lobby prototype changes today (read this first)
One list of everything changed on the Custom Lobby today. Details are in the entries below, newest first. Nothing is committed.
- **CTA and modals**
  - Every lobby button uses the global CTA. The lobby's own Cancel look is gone, so Cancel looks like the Dialog Cancel.
  - Modal footers use the shared .modal-cta from dialog.css: 64 px CTAs, the Dialog focus ring, no pop.
  - Modal key rows no longer repeat A / B when the CTA already shows the key.
- **Create / Edit lobby modal**
  - Focus walks down the rows to a Cancel / Create (Save) row; left and right pick a CTA, A presses it, Create / Save is held.
  - B closes the modal at once. Space Create is gone from the key row.
  - A on a text row opens the keyboard; A on an option row steps to the next value.
- **Spectators**
  - Locked to Off: no arrows, rooms start with no spectators.
  - Dev panel > Lobby video > "Lobby spectators editable" (mtx.clSpect, default off) turns the old behaviour back on.
- **Focus** uses the global .focus-ring everywhere in the lobby: list rows, digits, spectator rows, preset rows.
- **Mouse**
  - Hover moves the focus: list rows (no scroll), modal rows and CTAs, keyboard keys, preset rows, corners, spectator slots, menu items.
  - Hand cursor on everything clickable.
  - A click never readies you. A click on a seat or slot opens its menu.
- **Holds:** a held object (Create / Save, Start, Ready ring, held menu item) shrinks slowly with the hold and springs back on let go.
- **Lobby list:** ping only; the Good / Fair / Poor word is removed.
- **Waiting room keys**
  - A (Space) follows the focus: on your own card Ready up / Unready, on another seat or slot Actions (player menu). No X.
  - Y is only the host Start, shown only when you are host and both fighters are ready. On PC it is Y, Enter no longer starts (this replaces the earlier "hold Enter (PC)" entry).
  - Y Preset is removed.
- **Bug fix:** a short tap on Start no longer starts the match.
- **View profile:** Options > Profile and View profile on your own card (mouse) open the real Profile over the lobby, and closing it returns to the same room. For other players it is still a toast, because that screen does not exist yet.
- **Standby (Match starts in):** the Red and Blue corner cards are on the same Y.
- **Figma:** frames in section 727:82866 were updated in place earlier today from the prototype as it was then. They do not show the changes above yet.
- **Files:** mtx/js/screens/screen-lobby.js, mtx/css/screens.css, mtx/css/dialog.css, mtx/js/app.js, mtx/js/data/hints.js, index.html (?v= bumps).

## 2026-12-21: Standby (Match starts in), Red and Blue corner cards on the same Y
- The opponent card in Standby had no flag and no player tag, so its box was shorter and its name sat lower than the other corner. It now gets the same fields as in the waiting room (name, title, flag, tag), so both cards line up: box y 749, height 88, name y 754 on both sides.
- Files: mtx/js/screens/screen-lobby.js, index.html (?v= ...-sbc1).
- Status: not committed.

## 2026-12-21: Custom Lobby, View profile opens your Profile
- The Custom Lobby is an overlay over the stage (MTX_CLOBBY). Its "View profile" was only a toast. On your own card it now opens the real Profile (Tactical Loadout page 0); the lobby hides while it is open and comes back to the same room when the Profile closes (B).
- Other players: still a toast, because the prototype has no other-player profile screen yet (Friends "View profile" is a toast too).
- Checked on 8765: X on your card > View profile opens Profile; Esc returns to the same waiting room (same lobby number).
- Files: mtx/js/screens/screen-lobby.js, index.html (?v= ...-pf1).
- Status: not committed.

## 2026-12-21: Custom Lobby waiting room keys: A Ready only, X Actions, Y Start only
- A (Space) is only Ready up / Unready in the waiting room, from any focus; spectators have no Ready. A no longer opens the player menu and the hint bar no longer shows A Actions.
- X opens the player menu (Actions) for the focused seat. Inside the open menu A still confirms the picked item.
- Y is only the host Start CTA, shown only when you are host and both fighters are ready. Y Preset is removed from this screen (key, hint and the "No style preset" toast). The Start CTA shows Y on every device (no Enter).
- Mouse: clicking can never ready you. A click on a seat, the spectator box or a slot opens its menu (X); a click on the Ready ring does nothing.
- Bug fix: a short tap on Start (key or mouse) no longer starts the match; on keyboard Enter was also a Start hold, now removed. Checked: tap Y and a 150 ms click stay in the room, holding Y starts.
- Hint data (data/hints.js lobby.room*) updated to match.
- Files: mtx/js/screens/screen-lobby.js, mtx/js/data/hints.js, index.html (?v= screen-lobby ...-clk1, hints ...-clk1).
- Status: not committed.

## 2026-12-21: Custom Lobby list, ping only
- Lobby list rows show only the ping (bars + "32 MS"); the Good / Fair / Poor word is removed. The detail card already showed ping only.
- Files: mtx/js/screens/screen-lobby.js, index.html (?v= ...-pg1).
- Status: not committed.

## 2026-12-21: Custom Lobby held objects shrink with the hold
- Whatever is held in the Custom Lobby (Create / Save, Start, the Ready ring, a held player-menu item) now scales down slowly with the hold (hold.js --hold-k, --hold-press .06, down to 0.94) and springs back on let go, like the Simulate Day cards. The instant scale(.98) on hold is off there.
- Checked on 8765: Create scale goes 0.98 > 0.94 during a hold.
- Files: mtx/css/screens.css (end), index.html (screens.css ?v= ...-hv2).
- Status: not committed.

## 2026-12-21: Custom Lobby mouse hover
- Mouse hover moves the focus to the item under the cursor, as the pad would (MTX_POINTER.hoverPick, never scrolls the list): lobby list rows, Create / Edit modal rows and CTAs, on-screen keyboard keys, Style preset rows, waiting-room corners and spectator box, spectator slots, player menu items. While a player menu is open, hover only moves inside the menu. Nothing changes while a hold runs.
- Hand cursor on every clickable lobby part. Modal CTAs that show their key (Find lobby, message modals) show the modal focus ring on hover.
- Checked on 8765 with mouse move events: list row (no scroll), modal row, Cancel CTA, keyboard key, corners, spectator box, menu item, preset row. The CTA hover ring was not checked by eye.
- Files: mtx/js/screens/screen-lobby.js, mtx/css/screens.css (end), index.html (?v= ...-hv1).
- Status: not committed.

## 2026-12-21: Create / Edit lobby modal, mouse hover on Cancel / Create
- Moving the mouse onto Cancel or Create (Save) moves the focus ring there, like the Dialog (MTX_POINTER.hoverPick). Click Cancel closes; press and hold Create creates the lobby (the global CTA click handler in app.js sends B / A). Hover does nothing while the keyboard is open or a hold runs.
- Removed an unused lobby click handler for these CTAs (app.js stops the click before it).
- Checked on 8765 with real mouse moves and a long press.
- Files: mtx/js/screens/screen-lobby.js, index.html (?v= ...-cta5).
- Status: not committed.

## 2026-12-21: Custom Lobby modal CTA row shares the Dialog rules (.modal-cta)
- New shared class .modal-cta in dialog.css: the Dialog footer rules (2-column grid, 64 px CTAs, focus ring #c9e8dc, no pop / scale on press) now cover .dlg__foot and .modal-cta. Every Custom Lobby modal footer (Create / Edit, Find, message, Style preset) is .cl-md__foot modal-cta; the lobby copies of those rules in screens.css are removed.
- Checked: all CTAs in the Custom Lobby were already the global .btn-cta; the focused lobby CTA and the focused Dialog CTA have the same computed height, ring and grid.
- Other screens with their own CTA-like buttons (Tournament .tr-btn, Manager .simulate-btn, Node detail .nd__cta, Login) are not changed yet; the user wants one screen at a time.
- Files: mtx/css/dialog.css, mtx/css/screens.css, mtx/js/screens/screen-lobby.js, index.html (?v= dialog ...-mcta1, screens ...-cta3, screen-lobby ...-cta3).
- Status: not committed.

## 2026-12-21: Custom Lobby uses the global CTA
- The lobby had its own secondary CTA look (.cl .btn-cta--secondary: no outline, no texture, own hold fill, Figma 225:145907). Removed, so Cancel and every other secondary button in the lobby is the global .btn-cta--secondary (components.css), the same as the Dialog and other screens. Checked: lobby Cancel / Create and Dialog Cancel / Confirm now have the same computed styles.
- Primary CTAs (Create, Save, Start, Continue) already used the global CTA.
- Files: mtx/css/screens.css (block removed, note left), index.html (screens.css ?v=...-cta2).
- Status: not committed.

## 2026-12-21: Create / Edit lobby modal CTAs like the Dialog, Spectators locked Off
- Create lobby and Edit lobby: the CTA row (Cancel / Create or Save) is the last focus stop. Down past the last row moves focus to the CTAs, left / right picks Cancel or Create, A presses it (Create / Save is still held). B closes the modal at once from anywhere. The focused CTA gets the Dialog ring (#c9e8dc, as dialog.css), no key glyphs on the CTAs. A on a row: text rows open the keyboard, option rows step to the next value.
- Key row under the panel: Space Create / Save removed; Esc Cancel (B) stays, plus Keyboard / Show PIN on text rows.
- Spectators: locked to Off (no arrows, value dimmed) and rooms start with no spectators. Dev panel > Lobby video > "Lobby spectators editable" (store mtx.clSpect, default off) turns the old behaviour back on.
- Files: mtx/js/screens/screen-lobby.js, mtx/css/screens.css (end), mtx/js/app.js (clSpect switch), index.html (checkbox + ?v= ...-cta1, app.js ...-cls1).
- Status: not committed.

## 2026-12-21: Custom Lobby focus uses the global focus ring
- Lobby list rows, spectator slots, Style preset rows and the active PIN / lobby number digit now wear the global .focus-ring (4 px gradient, 4 px gap outside, flow animation), like every other screen. Removed: yellow left bar + yellow outer line on the selected lobby row, the thin 2 px ring on spectator slots, the inset outline + style colour bar on the focused preset row, the yellow inset on the active digit. Name cards and player menu rows already used the global ring.
- Lobby list scroller: padding 8 px (was 3) so the ring is not cut; rows stay in the same place.
- Not changed: the Player detail ring (art image from Figma, .cl-pd-ring).
- Files: mtx/js/screens/screen-lobby.js, mtx/css/screens.css (block at the end), index.html (?v=...-mk1-fr2, screens.css ...-nc7-clr1).
- Status: not committed.

## 2026-12-21: Custom Lobby modals, no repeated A / B keys under the panel
- Find lobby and PIN entry: the key row under the panel no longer lists B Cancel / A Confirm, because those CTAs already show their key glyph. Only Digit stays. Modals whose CTAs have no glyph (Create, Edit, Style preset) keep their keys in the row.
- Files: mtx/js/screens/screen-lobby.js (modalHtml: skips buttons with btn-cta--key), index.html (?v=...-mk1).
- Figma: none. Same day, Figma only: Custom Lobby frames in section 727:82866 updated in place from the prototype (see .claude/handoff.md).
- Status: not committed.

## 2026-12-21: Match Countdown removed from the prototype flow (not committed)

What changed:
- The "Time remaining" 5 s countdown (Figma `398:268656` Match · Countdown) is no longer shown:
  - Custom Lobby: hold Start goes straight to Standby.
  - Quick match (Match Find): Match Found video, load screen, then Standby, with no countdown in between.
- `startCountdown()` now goes on at once. The "timer" view draws nothing for a quick match and only the waiting room for a lobby. `timerHtml` stays in the file but is not reached.
- The Figma frame was not touched.

Files: `mtx/js/screens/screen-lobby.js`, `index.html` (`...-fr1-nc2`). Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-nocount.js`.

Checked on 8765: lobby Start goes from waiting to standby with no .cl-timer; quick match goes timer (empty) to standby with no .cl-timer drawn.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby name card focus ring back (not committed)

What changed: the focus ring on the lobby corner name card (`.cl-card2__box focus-ring is-focused`) is back, on both the fighter card and the empty Waiting card. It had been taken off at 16:35 by an edit that has no work report entry (index tag `-nf1`).

Files: `mtx/js/screens/screen-lobby.js` (2 card boxes), `index.html` (`...-nf1-fr1`). Backup of the file before this: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-ringback.js`.

Checked on 8765: the focused corner's card has the gradient ring at opacity 1.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby Start match = hold Y (controller) / hold Enter (PC) (not committed)

What changed:
- Host with both fighters ready: the Start CTA is now held with **Y** on a controller and **Enter** on keyboard (was hold A / Start).
  - The CTA glyph shows Y on a pad and Enter on keyboard (`data-kb="Enter"` so it follows a device switch).
  - Keyboard Y also works. Controller A does nothing in this state (B is Unready, as before).
- Hint note for `lobby.room.ready` in `data/hints.js` updated.

Files: `mtx/js/screens/screen-lobby.js` (kbDev, startGlyph, cta() glyph arg, waiting input), `mtx/js/data/hints.js`, `index.html` (`-sty1` on both). Backup: `.work/backup/lobby-namecard-2026-12-21/screen-lobby.pre-starty.js`.

Checked on 8765 (keyboard): CTA reads Enter Start; hold Y and hold Enter both go to the countdown; a tap of Enter does not start.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby Spectators panel: no yellow focus outline (not committed)

What changed: the yellow 2 px inset outline on the focused Spectators panel (`.cl-spec.is-focused`) is removed; the panel keeps its normal grey edge. The focused row keeps its focus ring.

Files: `mtx/css/screens.css` (line ~7757), `index.html` (`screens.css ...-nc6`).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby name card bg art from Figma, empty corner uses the card, no yellow side bar (not committed)

What changed:
- Name card background: the Figma bg layer `1454:181368` (#0b1018 + scratch image at 15 %, layer 70 %, 2 px edge) exported at 2x and used as is: new asset `mtx/assets/img/lobby-namecard-bg.webp` (1010 x 172, 11 KB). Replaces the `--tex-scratch` stand-in.
- Empty fighter corner (no player yet): same card as Figma `1454:181218`: corner bar + name card with "Waiting" in grey and "Invite a friend or share lobby N".
- The yellow side focus bar (`.cl-corner__focus`) is hidden in every corner; focus shows as the card focus ring.

Files: `mtx/js/screens/screen-lobby.js` (corner() empty branch), `mtx/css/screens.css` (Lobby corner name card v2 block), `mtx/assets/img/lobby-namecard-bg.webp`, `index.html` (`-nc4`).

Checked on 8765: the card ::before loads lobby-namecard-bg.webp; the empty corner shows the Waiting card; no focus bar is visible.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Lobby corner name card from Figma Waiting room Both ready (not committed)

What changed:
- Each fighter corner in the Custom Lobby waiting room now shows the Figma card (frame `1454:181142`, groups `1454:181570` red and `1454:181726` blue) in place of the old side / name / title lines:
  - side bar 519 x 30, red #e5313d or blue #4f6bff fading to the centre, 2 px gradient edge, label in the display font
  - Name card 505 x 86: #0b1018 70 % + scratch texture, name 44 px, flag + aka in yellow, account id
  - Blue is the mirror, pinned right: bar solid on the right, name, aka and flag right-aligned, account id on the left
  - Focus: the global focus ring on the name card; the old yellow focus bar is hidden
- Data: ME is now SX.MTX / Lumpinee Rookie / SXMTX#1111 / th, as in the Figma frame (was SX.BOYD / The Mighty). OPP gets tag SXMTX#1111 and flag th, the same as Figma.
- The empty corner (Waiting / Invite a friend) is unchanged.

Files: `mtx/js/screens/screen-lobby.js` (ME, OPP, corner(), opp object), `mtx/css/screens.css` (block "Lobby corner name card v2" at the end), `index.html` (`screen-lobby.js ...-nc3`, `screens.css ...-nc2`). Backup: `.work/backup/lobby-namecard-2026-12-21/`.

Checked on 8765: red card at 60,703 and blue at 1341,703 (Figma 60+0 / 1340+1, 170+533); name card 67,745 and 1349,745; both show flag and account id.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-21: Options menu gets a Friends item (not committed)
- What: Options (Start / Tab) lists Friends after Profile. A opens the Friends panel, same as Select / View. Hidden before login, like Profile and Main menu.
- Files: mtx/js/screens/screen-options.js (ITEMS + select), index.html (screen-options.js v=hb1-pf1-hs2-rs1-fr1).
- Rebuild: none, reload the page.
- Status: not committed.

## 2026-12-21: Profile - Customize gets an Emote category with the emote wheel (not committed)

What changed:
- Profile - Customize has a 9th sub category, Emote (Figma Customize - Emote 1450:180140). The left grid shows the 12 owned emotes: the icon and name for Hello, Muscle Flex, Come at Me and Bow, the name only for the rest. A D-pad chip on a card shows which wheel slot it sits in.
- The right panel shows the 4-slot emote wheel (Up, Right, Down, Left) with the detail of the focused emote under it. The highlighted slot is yellow: wedge, arcs, pointer, icon and name.
- Flow (user 2026-12-21, two steps): pick the emote on the left first (A / Space / click). The picked card stays lit and the rest dim. The wheel then lights a slot: the one the emote is in, else the first empty one, else Up.
  - D-pad / arrows / right stick / RS (keyboard R) move the light. A places the emote there; a click on a quadrant places it in one step. B cancels.
  - An emote sits in only one slot, so placing it again moves it. In the grid, X takes the focused emote off the wheel.
  - Y Preview is a hint only (user 2026-12-21): pressing it does nothing in the prototype. The game dev builds the preview (emote on the Customize fighter). Hint browsing = Close, Select, Remove, Preview.
  - The wheel centre shows the key that opens the wheel in a fight: N on keyboard, R3 on a pad. It follows the live device (CSS on body[data-device]).
  - Hint set `loadout.customize.emote`: browsing = Close, Select, Remove; placing = Cancel, Place, Pick slot.
- The wheel is a shared component, `mtx/js/components/emote-wheel.js` + `mtx/css/emote-wheel.css`. The standalone pack (below) runs the same code.
- The in-game overlay is not in the prototype. It is in a separate pack for the game team: `Figma FlowUX Prototype/mtx-emote-pack/` and `mtx-emote-pack.zip`. The pack has a reference build (Customize, In-game Console, In-game PC), HANDOFF.md, data JSON, 256 px icons and the Figma reference frames.
  - Console: hold R3, move the right stick, release to play.
  - PC: hold N, press 1 2 3 4 to light a slot, release N to play.
  - Release plays on both. The pack shows an emote sample (icon and name pop up for 2 s) in place of the fighter animation.

Files:
- New: `mtx/js/components/emote-wheel.js`, `mtx/css/emote-wheel.css`, `mtx/assets/img/emote/` (4 icons: svg + 256 png), `mtx/assets/img/customize/sub-emote.svg`.
- Changed: `mtx/js/screens/screen-customize-redesign.js` (KIT emote entry, grid cards, wheel panel, keys, click, right stick hook), `mtx/css/customize.css` (Emote block at the end), `mtx/js/app.js` (right stick vector hook `MTX_UI.rStickVec`), `index.html` (emote-wheel css and js, customize.css v16, customize script v22-emote7).
- Backup before the change: `.work/backup/emote-2026-12-21/`.

Figma nodes: section 1450:180139. Customize - Emote 1450:180140 (wheel 1450:180773), In-game Console 1450:180512, In-game PC 1452:180897 (N + 1 2 3 4 keycaps around the hub).

Rebuild: none (plain files).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

---

## 2026-12-21: Transition Study D Slab glitch, V1 Base picked as today's main work (not committed)

What changed:
- New transition study `transitions/tr-study-slab-glitch/` (built 2026-12-10 from a reference clip). Beats, 2.57 s: A fades to dark, cream slab opens, gold slab with MTX mark, horizontal slices leave right (top and bottom edges first, middle last, smooth ease-in), B comes up.
- Colours and texture follow the user's Figma steps: cream #fff7e1, gold #f2df57, scratch texture `footage/bg-texture.jpg` (dark: lighten 20 %, slabs: difference 20 %), gold title outline 5 px inside, cream 50 %, overlay.
- Six variants compared (`?v=1..6`, files `v2-columns.html` to `v6-wave.html`, videos in `variants/`). The user picked **V1 Base** (`index.html`) to continue; V2 to V6 stay as reference only.
- Library top bar (`transitions/index.html`) has the Study D link.

Files: `transitions/tr-study-slab-glitch/index.html`, `v2..v6-*.html` (generated from index.html, regenerate if the base changes), `footage/bg-texture.jpg`, `tr-study-slab-glitch.mp4/.gif`, `variants/v1-6.mp4`, `variants/compare-1-6.mp4/.gif`, `transitions/index.html`.

Figma (page Feedback Agent, not Prototype): section 331:29412 row y 6300, frames K0 1260:133592, K1 1262:133612, K2 1260:133594, K3 1260:133595, K4 1260:133599 (user art and colours), K5 1260:133606, K6 1260:133608, K7 1260:133610. Section height changed 6300 to 7800.

Rebuild: none (static page on 8765). Render: seq-kit record script at 60 fps.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Attribute Detail Tip back in its fixed place for the mouse, background 80 % (not committed)

What changed:
- Revert of the mouse-follow entry: mouse hover shows the tip in the same fixed place as Y again (left of the row, right edge 11 px before it, top 2 px above). `screen-attributes.js` restored from `.work/backup/attr-tip-small-proto-2026-12-18/screen-attributes.js`.
- Tip background (#0e1016 + stroke) opacity 90 % -> 80 %.

Files: `mtx/js/screens/screen-attributes.js`, `mtx/css/screens.css` (.attr-tip::after), `index.html` (`?v=433-tip6`, `-tip6`).

Checked on 8765: hover with the pointer moving keeps the tip at 769,525 (row top 527); background opacity 0.8.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Attribute Detail Tip follows the mouse (REVERTED the same day)

What changed:
- Mouse hover: the tip now follows the cursor, 20 px right and 20 px below it, kept inside the screen (8 px margin).
- Controller / keyboard Y: unchanged, the tip sits in its fixed place left of the focused row.

Files: `mtx/js/screens/screen-attributes.js` (followMouse + pointermove in bindHover), `index.html` (`?v=433-tip5`). Backup: `.work/backup/attr-tip-small-proto-2026-12-18/screen-attributes.js`.

Checked on 8765: hover moves with the pointer (clamped at the right edge), leave hides it, Y opens at 775,456 left of the row.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Attribute Detail Tip v3, smaller, from the user's Figma edit (not committed)

What changed (Figma "Attribute Detail Tip" 1395:127616 as the user left it, 325 x 109 at 769,456):
- Box 325 wide, height fits the content (name + 1 line = 69, 3 lines = 109), right edge 11 px before the row as before.
- Background at 90 %: #0e1016, 2 px inside stroke #3d3d3d at 20 %, scratch texture at 10 % (screen), 339 x 423; drop shadow 0 0 11.3 #000.
- Name Industry Bold 18/24 ls 0.3, gold gradient #f2df57 > #f3ad3b (82 %) > #f2df57 (98 %), at pad 16 left, 10 top.
- Text Demi 14/20 #acacbb, 2 px under the name; right padding 16 (Figma text box runs to the box edge).

Files: `mtx/css/screens.css` (block "Attribute Detail Tip v3" at the end), `index.html` (`-tip4`). Backup: `.work/backup/attr-tip-small-proto-2026-12-18/`.

Checked on 8765: Knee Power tip 769,456 325 x 69, name 785,466, text 785,492 (same as Figma).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Figma, Attribute Detail Tip smaller (Figma only)

What changed in Figma "Attributes - Detail Tip Y 2026-12-17" 1395:127298, group "Attribute Detail Tip" 1395:127616 (edited in place, same node IDs):
- Box 679 x 136 at 415,456 -> 447 x 96 at 647,456 (right edge kept at 1094, 11 px before the rows). Tip bg 1395:127612, stroke 1411:149477 and mask 1411:149475 resized; texture "after" 1398:143623 unchanged.
- Title 1395:127617: Bold 32/21.4 ls 0.4 fixed 636 -> Bold 24/24 ls 0.3, hug width; at 663,468 (pad 16 left, 12 top).
- Text 1395:127618: Demi 17/25 -> Demi 15/20, at 663,498; colour #acacbb (the user's) and copy unchanged.
- Prototype: applied after the user's own tweaks (see the next entry).

Backup: `.work/backup/attr-tip-figma-small-2026-12-18/before-describe.json` (image export from Figma timed out, so no PNG).

## 2026-12-18: Revert, Mode Card art transition back to the original (bounce + scale)

What changed: the user asked for the old transition. `mtx/css/mode-card-art.css` restored from `.work/backup/mode-card-noscale-2026-12-18/` (version from before today): art hits in with scale 1.06, recoil and 1.02 push-in; blood 1.38 -> 1 -> 1.03 -> 1.02. `index.html` `mode-card-art.css?v=17` (cache bump only).

Status: reverted, no net change in mode-card-art.css since the last push.

## 2026-12-18: Mode Card art transition without bounce (REVERTED the same day)

What changed:
- mcArtHitA / mcArtHitB: the 9 px recoil is removed. The art slides in 70 px from the right (blur + flash) and stops at 0, no bounce.
- mcBloodHit (Tournament blood): the 1.03 overshoot is removed, it now goes 1.38 -> 1 and stays.
- Training bag swing unchanged.

Files: `mtx/css/mode-card-art.css`, `index.html` (`mode-card-art.css?v=16`). Backup of the version before today: `.work/backup/mode-card-noscale-2026-12-18/`.

Checked on 8765: keyframes loaded as 70px -> 0 -> 0 (A and B) and blood 1.38 -> 1 -> 1.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Break Block screen VFX in FilmCraft (not committed)

What changed:
- New FilmCraft project for a "Break Block" hit overlay built from the layers of C:\Personal\Assets\Break Block.psd (corner red glow x2, glass crack, light streak), with the same timing as the Stagger hit (hit at 0.8 s, 160 frames, blur + fade exit). Same base as the hit family: mock video, screen grade, VFX, UI.
- Also a static "Break Block PSD Check" sequence that stacks the PSD layers as in Photoshop (mean diff 1.2/255 against the flattened PSD).
- The PSD was read from a copy only; it was not changed.
- Update 45 (clean + zip): export/ holds only the v12 set, README, Layer 12 overlay and the 20-piece ID maps. Moved (not deleted) to transitions/vfx-break-block/export-archive/: old-v2 to old-v5, test/, and the old 11-piece and fitted ID maps (old-id-maps/). README updated. Zip: transitions/vfx-break-block/vfx-break-block_export_v12.zip (all files of export/).
- Update 44 (export v12): export/ now holds the v12 set from filmcraft/vfx-break-block_export-src-v12.fcproj and _export-alpha-v12.fcproj (copies of v12-preshake; alpha = Mock Video, Screen Grade, UI off): alpha png 160, ProRes 4444, flipbook 432x1080 (content ends x 430, was 416), sheet 16x10 216x540 (3456x5400), additive png/mp4 full and 432, preview mp4. All 160 frames, 1920x1080 or 432x1080 checked with ffprobe. The v5 set moved to export/old-v5/ with its README. README header rewritten for v12.
- Update 43 (new file, no video): filmcraft/vfx-break-block_v12-preshake.fcproj = v11 plus a split-second shake before the break. Hit flash is f48-49 (Screen Grade exposure), break step 1 is f52, so the shake runs f48-51 (4 frames, 0.07 s), Hold keys on the position of Crack Shard 01-11: +3,-2 / -4,+3 / +5,-3 / -6,+4 px, then 0,0 at f52 (stops dead). The glass was not visible before f52, so ID 16 (the corner hairline, part of step 1) now shows from f48 (clip 2262 opacity and ID 16 mask opacity moved 52 -> 48). Mock video and UI untouched. Measured crack offset per frame matches the keys exactly. Check strip export/test/vfx-break-block_v12-preshake_frames_47-54.png.
- Update 42 (new file, no video): filmcraft/vfx-break-block_v11-ring-flow.fcproj = v10 with the 5 ring steps 2 frames apart instead of 8 so the break flows: f52, 54, 56, 58, 60 (same IDs per step). Check strip export/test/vfx-break-block_v11-ring-flow_frames_51-60.png.
- Update 41 (new file, no video): filmcraft/vfx-break-block_v10-ring-steps.fcproj = v9 with 5 break steps from the inner ring out, 8 frames apart. Step 1 f52: ID 02 04 10 16 20; step 2 f60: 01 03 05 07 11 15 17 (both from the user); steps 3 to 5 by distance from the corner: f68 13 14 18, f76 08 12 19, f84 06 09. Timing per ID uses mask opacity keys (0 Hold, 100 at its step) on each ID mask; clip opacity now 100 from f52. Check strip export/test/vfx-break-block_v10-ring-steps_frames_51-84.png.
- Update 40 (new file, no video): filmcraft/vfx-break-block_v9-id-map-20.fcproj = v8 with the 20-piece ID Map as masks. Each Crack Shard NN clip (and the off Shard Fill clips) now holds the masks of its child IDs, named ID 01 to ID 20, mode Add, feather 3, expansion 3. Groups follow the old shards: group A f52 = ID 01 02 03 04 07 08 09 10 11 12 16 20, group B f60 = ID 05 06 13 14 15 17 18 19. Check frames export/test/vfx-break-block_v9-id-map-20_frames_51_52_60.png.
- Update 39 (image only, no project change, no video): detailed Shard ID Map with 20 pieces. 11 fitted shards split across the radius by size (shard 01 to 11 give 1,2,1,2,3,3,2,1,1,3,1 pieces), borders grown to the Layer 12 crack lines (78% of bright crack pixels within 4 px of a border), traced as paths of 10 to 69 vertices. Files: filmcraft/ref/shard_id_map_20_from_layer12.json, export/vfx-break-block_shard_id_map_20(+_numbered)_1920x1080.png, export/test/vfx-break-block_shard_id_map_20_on_crack_check.png. Waiting for the user to pick which of the 20 IDs go in each group.
- Update 38: v8 white Shard Fill off (tracks V19-V29 disabled), so only the crack shows, popping per group through the fitted ID Map masks. Preview re-rendered (same path).
- Update 37 (new file): filmcraft/vfx-break-block_v8-fitted-id-map.fcproj = v7 with the Shard ID Map fitted to the Layer 12 crack (best fit: 82% of bright crack pixels within 7 px of a shard edge, was 40%). Scale 0.385 x 0.37, offset 5,5, canvas-edge vertices kept at 0. Applied to the masks of Crack Shard 01-11 and Shard Fill 01-11, feather 20 -> 8, expansion 6 -> 2 to match the smaller size. Data ref/shard_masks_fitted_to_layer12.json; export/ shard_id_map_fitted(+_numbered). Groups unchanged (A f52, B f60). Preview export/test/vfx-break-block_v8-fitted-id-map_preview_1920x1080_60fps.mp4.
- Update 36: v7 faint white fill per shard. Old sweep/flash clips 2281-2301 reused (tracks V19-V29 renamed Shard Fill 01-11, on): white shape, Screen, own shard mask only, track matte off, opacity 0 Hold then 1 at the group frame (A f52, B f60), 1@f90, 0@f150 (FilmCraft blends in linear light: 10 looked like about 35% white, 1 looks like about 10%). Backup of v7 before this: TEMP hf/v7_before_fill.fcproj. Preview re-rendered.
- Update 35: v7 Crack Matte (track matte Video 6, Layer 5 fade reveal) turned off on Crack Shard 01-11, so shards pop in fully: group A f52, group B f60. Preview re-rendered (same path).
- Update 34: v7 sweeps and flashes off (tracks V19-V29 disabled in vfx-break-block_v7-instant-break.fcproj). Preview export/test/vfx-break-block_v7-instant-break_preview_1920x1080_60fps.mp4.
- Update 33 (new file): filmcraft/vfx-break-block_v7-instant-break.fcproj = v6 with the shard shake removed (position keys cleared on Crack Shard 01-11, static 960,540). Only the instant 2-group break remains: A f52, B f60. v6 keeps the shake. No preview export (user asked).
- Update 32 (new file, not the open project): FilmCraft was closed and vfx-break-block.fcproj is still the 18:44 save; latest state = _export-src-v5 = Auto-Save 20:20. New filmcraft/vfx-break-block_v6-shard-groups.fcproj (copy of src-v5): shards appear instantly in 2 groups, Hold 0 then 100. Group A 01 02 03 05 06 09 11 at f52 (shake f52-62); group B 10 08 04 07 at f60 (shake moved to f60-70). Fade out unchanged (100@f90, 0@f150). Preview export/test/vfx-break-block_v6-shard-groups_preview_1920x1080_60fps.mp4.
- Update 31: separate reference files in export/: glass_crack_overlay (Layer 12 copy), shard_id_map (11 polygons from filmcraft/ref/shard_masks_from_user_ref.json, flat colours), shard_id_map_numbered (01-11 = Crack Shard 01-11). README section added.
- Update 30: export v5 (white Shard Flash 02/06/10 instead of sweeps) from Save a Copy filmcraft/vfx-break-block_export-src-v5.fcproj; variant _export-alpha-v5 (Mock, Grade, UI off). export/: same set as v4, width trim 416 (content max x 412), sheet 16x10 208x540 = 3328x5400. v4 moved to export/old-v4/. Preview frame 64 matches live.
- Update 29 (live in FilmCraft, user to save; export v4 predates it): Shard Flash fade back to 16 frames (all after the shake now): 02 f63-79, 06 f64-80, 10 f71-87, peak 10.
- Update 28 (live in FilmCraft, user to save; export v4 predates it): Shard Flash 02 moved after the shake (shake f52-62): now f63-65 (was f58-60).
- Update 27 (live in FilmCraft, user to save; export v4 predates it): Shard Flash fade-out now 2 frames (was 16): 02 f58-60, 06 f64-66, 10 f71-73, still 10 peak.
- Update 26 (live in FilmCraft, user to save; export v4 predates it): flashes re-picked to spread out. Now Shard Flash 02 (V20 clip 2283, top blue, f58-74), 06 (V24 clip 2291, middle yellow, f64-80), 10 (V28 clip 2299, bottom light green, f71-87); each 0 (Hold) -> 10 at start -> 0 over 16 frames, band mask removed. 04 and 05 (2287, 2289) switched off, names back to Shard Sweep 04/05.
- Update 25 (live in FilmCraft, user to save; export v4 predates it): sweep removed, replaced by a white flash on the whole pane. On the same 3 shards (tracks renamed Shard Flash 04 V22 clip 2287, 05 V23 clip 2289, 10 V28 clip 2299) the Sweep Band mask was deleted; only the shard mask stays. Opacity: 0 (Hold) until the start, jumps to 10 then fades to 0 over 16 frames: shard 05 f56-72, 10 f59-75, 04 f68-84. Read the user's "16" as a 16-frame fade (to confirm).
- Update 24 (live in FilmCraft, user to save; export v4 predates it): user meant one sweep line per shard ID, on about 3 pieces. Now only Shard Sweep 04 (clip 2287, f68-113), 05 (2289, f56-101) and 10 (2299, f59-104) are on: the 3 largest shards, each with its own single 45-frame band, opacity 10. Merged clip 2281 (12 masks, Update 23) and the other sweeps are switched off, not deleted; V19 renamed back to Shard Sweep 01.
- Update 23 (live in FilmCraft, user to save; export v4 predates it): one sweep line instead of 11. Clip 2281 on V19 (renamed "Shard Sweep") now holds all 11 shard masks (Add) plus one Sweep Band mask (Intersect, feather 30) keyed f56 -> f101 (45 frames, one pass across every shard at once); opacity 10 to f90, 0 at f150. The other 10 sweep clips (V20-V29) are switched off, not deleted.
- Update 22 (live in FilmCraft, user to save; export v4 predates it): Shard Sweep 01-11 opacity 10 (was 95), still 10 to f90 then 0 at f150.
- Update 21 (live in FilmCraft, user to save; export v4 predates it): slower sweep. Each Shard Sweep band now takes 45 frames (was 18) for its single pass, same start (f56 + 3 frames per shard, shuffled order); last pass ends f131. Old end keys removed, so each sweep mask has exactly 2 path keys.
- Update 20: export v4 (with light sweep) from Save a Copy filmcraft/vfx-break-block_export-src-v4.fcproj; variant _export-alpha-v4 (Mock, Grade, UI V32 off). export/: same set as v3, width trim now 432 (content max x 431), sheet 16x10 216x540 = 3456x5400. v3 moved to export/old-v3/. Checked: preview frame 70 matches live.
- Update 19 (live in FilmCraft, user to save; export v3 predates it): light sweep per shard using the Shard ID Map (name agreed for the colour shard ref). 11 new tracks V19-V29 "Shard Sweep 01-11": white shape clips 2281, 2283, 2285, 2287, 2289, 2291, 2293, 2295, 2297, 2299, 2301 (f47-160), blend Screen, opacity 95 to f90 then 0 at f150, Track Matte Video 6 (Layer 5 reveal). Mask 0 = shard polygon (feather 10, expansion 4); mask 1 "Sweep Band" = 140 px band at 30 deg, Intersect, feather 30, path keyed to slide from -150 to 750 along the light direction over 18 frames. Each shard starts 3 frames apart from f56 (same shuffled order as before), so glints run f56-104 like each piece catching the light at its own angle. White Fog Glow now V30, Fire V31, UI V32.
- Update 18: export v3 from Save a Copy (filmcraft/vfx-break-block_export-src-v3.fcproj; variant _export-alpha-v3 with Mock, Grade, UI off; headless export). transitions/vfx-break-block/export/: alpha PNG + ProRes 4444, flipbook 416x1080 (width trim only, content max x 411) + 16x10 sheet 3328x5400, additive PNG + mp4 (1920 and 416 wide), preview mp4; README v3. v2 files moved to export/old-v2/. No fire layer (track empty). Preview frame 55 = live frame exactly.
- Update 17 (live in FilmCraft, user to save): shard layers with impact shake. 11 new tracks V8-V18 "Crack Shard 01-11", each a new clip of 10_layer12_crack.png (clips 2238, 2241, 2244, 2247, 2250, 2253, 2256, 2259, 2262, 2265, 2268; f47-160) with one shard mask (feather 20, expansion 6), blend Screen, Track Matte Key to Video 6 (Layer 5 Crack Matte, the old reveal) and the old fade (0 at f47, 100 at f63, 100 to f90, 0 at f150). Each shard shakes on its own: Hold position keys every frame f52-62, offset along the shard's outward angle with alternating sign (24, -15, 17, -10, 11, -6, 6, -3, 2 px, scaled 0.7-1.3 per shard) plus small sideways jitter, back to 960,540 at f62. Old single crack clip 2173 (11 staggered masks) switched off, kept on V7. Fog V19, Fire V20, UI V21 now.
- Update 16 (live in FilmCraft, user to save): mix of shards + old matte. Shard masks 01-11 feather 30, expansion 12. Layer 5 matte clip 2172 moved back to V6 Crack Matte and enabled; shard shape clip 2224 parked on V8 (track off). Track Matte Key on 2173 on again, so the crack shows where a shard is in AND the Layer 5 matte has grown. Clip opacity back to 0 -> 100 over f47-63 (old fade); fade out f90-150 kept.
- Update 15 (live in FilmCraft, user to save): shard cut from the user's colour reference image. 11 polygons traced from it (1:1 px, canvas origin top-left; saved to filmcraft/ref/shard_masks_from_user_ref.json) added as opacity masks Shard 01-11 on Glass Crack clip 2173 (mode Add, feather 2, expansion 3). Each mask opacity keyed 0 -> 75 in 1 frame then -> 100 over 4 frames; shards start 2 frames apart from f47 (order 5,10,2,7,4,11,6,1,8,3,9), all full by f72. Track Matte Key on 2173 switched off (effect kept), so V6 shard clip 2224 no longer drives the reveal. Clip opacity first key set to 100 (was 0) so masks do the reveal; fade out f90-150 kept.
- Update 14 (live in FilmCraft, user to save): shard mask. Old Layer 5 matte clip 2172 moved to V4 (empty track) and disabled, not deleted. New V6 "Crack Matte Shard": path shape clip 2224 f47-160, 13-point jagged shard from the top-left corner (980x760), anchor 960,540 at position 0,0 so it scales from the corner: 0 at f47 (EaseOut) -> 120 at f52 -> 100 at f56. Glass Crack 2173 still Track Matte Video 6 (Matte Alpha); its opacity now 0 -> 100 in 3 frames (f47-50) instead of 16. Seen in session: user cleared the fog clip 2220 and fire clip 2216 (tracks V8/V9 now empty and off).
- Update 13 (live in FilmCraft, user to save; request relayed by MTX UX/UI Design session): PSD now has Layer 12 (crack on black, full canvas) -> exported to filmcraft/elements/10_layer12_crack.png, imported (item 2218) and swapped into Glass Crack clip 2173 (Screen, Layer 5 track matte reveal and fades kept); track renamed Glass Crack Layer 12. Glow nest 2206 already had a Black & White effect (user); a duplicate I added was removed. New track V8 White Fog Glow: shape clip 2220 f36-160 with VR Fractal Noise (Turbulent Smooth, contrast 160, brightness -15, scale 320, complexity 5, evolution 0 -> 720, drift 960,540 -> 1180,660, scale 130), blend Screen, opacity 0 -> 50 f46-52, 50 to f90, 0 by f150, feathered ellipse mask at the top-left corner. Fire Particles now V9, UI V10. Export v2 files predate this.
- Update 12 (export v2, old v1 export deleted on user request): from Save a Copy filmcraft/vfx-break-block_export-src-v2.fcproj. export/: alpha png + ProRes 4444 (glow+crack), fire additive png (+872 trim), combined additive png/mp4 (+872 trim), flipbook 496x1080 + sheet 16x10 248x540, preview mp4. See export/README.md. Note: alpha glow with Turbulent Displace exports ~11% weaker than the render.
- Update 11 (live in FilmCraft, user to save): new track V8 "Fire Particles" (between Glass Crack and UI) with user-supplied stock clip, copied to transitions/vfx-hit-family/assets/stock/fire-particles-overlay_1280x720_24fps.mp4 (original: Downloads/New/FIRE PARTICLES OVERLAY _ 4K FREE PARTICLE OVERLAY ANIMATION.mp4). Clip 2216 f47-160, blend Screen, scale 220, rotation 135, position 560,560 so embers fan out of the top-left corner; opacity 0 -> 100 f47-53, hold to f90, 0 by f150. Licence of the stock clip not checked.
- Update 10 (live in FilmCraft, user to save): glows move. In nested Corner Glow (seq 2205) clips 2169/2170 got Turbulent Displace (Turbulent Smoother, amount 150, size 120, complexity 3, seeds 11/47), evolution 0 -> 900 deg and offset drift over the nest. A fractal-noise luma track matte was tried first and did nothing inside the nest; it was removed (no leftover clip or track). Export files are from before this change.
- Update 9: additive trimmed in width to 484x1080: export/vfx-break-block_additive_484x1080_png/ + _additive_484x1080_60fps.mp4 (full-size additive kept).
- Update 8 (export like vfx-stagger-hit-screen): frames renamed hit_###; added additive_png + additive mp4 (on black); README in stagger format (Translucent is MAIN here since glows are Normal).
- Update 7 (export): transitions/vfx-break-block/export/ (README inside): alpha PNG 160 frames, ProRes 4444, preview mp4, flipbook width-trimmed to 484x1080 + half-size sheet 16x10. Source = Save a Copy of the live app (filmcraft/vfx-break-block_export-src.fcproj). Alpha recomposite mean diff under 1/255.
- Update 6 (live in FilmCraft, user to save): fade out 1:30 -> 2:30 (f90-150). Glass Crack 2173 and Crack Backing 2171 keys moved; nest clip 2206 (user nested Corner Glow, opacity 75) gets 75 -> 0; inner glows 2169/2170 hold to f150. Not in build-bbk.js.
- Update 5: fade out slowed to 0.6 s (f120-156), crack and glows fade together.
- Update 4: reveal sped up to 0.25 s (15 frames).
- Update 3 (user screen clip 17-14-38): Layer 5 is mask only (Crack Backing off); reveal 0.5 s with crack fade 0 -> 100; pivot moved to the canvas top-left corner 0,0; corner glows brighter, flicker 84-100.
- Update 2 (PSD v2): the crack is revealed by the new Layer 5 scaling 0 -> 100 about its centre (track matte); glow may flicker, the crack never flickers or moves.
- Update (same day, user request): no flicker and no movement on the glass layers; they appear with a mask that spreads out from the crack origin over about 0.1 s and leave with a quick 0.1 s fade.

Files: `transitions/vfx-break-block/filmcraft/` (vfx-break-block.fcproj, elements/*.png, build-bbk.js, README.md, ref/). Media for the base is linked from `transitions/vfx-hit-family/filmcraft/assets/`.

Rebuild: see transitions/vfx-break-block/filmcraft/README.md.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Mode Card art transition, movement only (REVERTED the same day)

What changed:
- Mode Card art hit on focus / hover (mcArtHitA / mcArtHitB, all cards with art: Ultimate Fight, Create Lobby, Quick Fight pages, Tournament, Tactical Style, Management, Next Fight, Leaderboard) uses only movement now: slides in 70 px from the right with the short blur + flash, recoils 9 px to the right, settles at 0. The scale 1.06 entry and the slow 1.02 push-in are gone.
- Tournament blood splatter (mcBloodHit) still scales 1.38 -> 1 -> 1.03, and now ends at 1 to sit on the belt (the belt no longer pushes in).
- Unchanged: Training bag swing (rotation), card hover / pager effects outside mode-card-art.css.

Files: `mtx/css/mode-card-art.css`, `index.html` (`mode-card-art.css?v=14`). Backup: `.work/backup/mode-card-noscale-2026-12-18/`.

Checked on 8765: keyframes loaded as translateX only (A and B), blood scale ends at 1; Tournament card hover settles with belt and art in place.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Attribute Detail Tip box fits its content (not committed)

What changed:
- The tip box (Figma 1395:127616 style) no longer has a fixed 679 x 136 size: width follows the name and text (max 679, text wraps past that), height follows the content. Name + 1 line of text = 95 px (padding 15 top, 18 bottom).
- The right edge stays 11 px before the row, top 2 px above it (left is set after the content is in).

Files: `mtx/css/screens.css` (.attr-tip), `mtx/js/screens/screen-attributes.js` (showTip), `index.html` (`?v=433-tip3`, `-tip3`). Backup: `.work/backup/attr-tip-fit-2026-12-18/`.

Checked on 8765: Attack and Defense rows, height 95, widths 236 to 520, gap to the row 11.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Revert, Attributes Overall ring back to starting at the top

What changed: the user asked to undo the left-start arc. `index.html` `.attr-overall__arc` d is back to "M167 185.5 A99.5 99.5 0 1 1 166.99 185.5" (start at the top, clockwise), same as before 2026-12-18.

Status: reverted, no net change since the last push.

## 2026-12-18: Attributes Overall ring fills left to right (REVERTED the same day)

What changed:
- The Overall meter arc (Figma 883:126672) now starts at the left of the ring (9 o'clock) and runs clockwise over the top: 25 % = top, 50 % = right, 100 % = full circle. Before it started at the top.
- Only the SVG path start changed (`index.html`, `.attr-overall__arc` d="M67.5 285 A99.5 99.5 0 1 1 67.5 285.01"); fill amount (stroke-dashoffset from screen-attributes.js) is unchanged.

Backup: `.work/backup/attr-tip2-2026-12-17/index-pre-ring.html`.

Checked on 8765: arc start 68,285, quarter 167,186 (top), half 267,285 (right); 44 shows from the left over the top.

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-18: Manager art vertical fit, no close-up crop (not committed)

What changed:
- Manager pictures re-exported full width, only the name label band cut: crop 1915 x 2340 at 0,0 -> 670 x 818 WebP q65 (folder 6.8 MB). Replaces the 1640 x 2330 crop of the earlier entry.
- Card front photo box = card size 383 x 544 at 0,0, object-fit cover, centred at the top: the picture height fills the card (vertical fit), the sides trim about 31 px each. The 425 x 569 at -20,-25 zoom is gone. Fade stays solid at y 294, clear at y 513 (Figma 1411:148420).
- Hover / focus zoom (1.06) unchanged.

Files: `mtx/assets/img/managers/MGR_001..112.webp`, `mtx/css/screens.css` (Card Front v2 block), `mtx/js/components/mgmt-card.js` (?v=v6 + note), `index.html` (`-mgr6`, `-cf4`).

Rebuild: ffmpeg -i MGR_n.png -vf "crop=1915:2340:0:0,scale=-2:818:flags=lanczos" -c:v libwebp -quality 65 -compression_level 6 MGR_00n.webp

Checked on 8765: 112 cards, photo box 0,0 383 x 544, picture 670 x 818, cover, 50% 0.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Card Front v2 layout + Compare hint without Y Close (not committed)

What changed:
- Manager / Sponsor card front follows Figma "Card Front" 1411:148413:
  - divider line and Track Badge removed from the front;
  - name Industry Bold 32/30 uppercase with a black glow (r15), last line at y 433, up to 3 lines growing upward (67 of 112 names take 2 lines, 3 take 3; none cut);
  - description Book 15/20 at 31,470, 2 lines;
  - Manager photo 425 x 569 at -20,-25, fade solid at y 294 and clear at y 513.
- Collection > Compare: the hint bar shows Back and Flip only (Y Close removed; Esc / B already goes back). Y itself is unchanged.

Files: `mtx/css/screens.css` (block "Card Front v2" at the end), `mtx/js/data/hints.js` (collection.compare), `index.html` (`-cf3`, `-cmp2`). Backup: `.work/backup/card-front-1411-2026-12-18/`.

Checked on 8765: name 21,433 341 wide, description 31,470, divider and badge hidden; Compare bar = Back, Flip.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Manager portraits replaced by the MTX_Manager_Cards set (112 of 112, not committed)

What changed:
- All 112 manager pictures in `mtx/assets/img/managers/MGR_001..112.webp` replaced by the new comic cards from "Manager-20261217T102750Z-1-001 / MTX_Manager_Cards" (MGR_1 -> MGR_001).
  - Name label band at the bottom cut off: crop 1640 x 2330 at 137,0 of the 1915 x 2720 PNG (same shape as the 383 x 544 photo box). The cream paper background and torn panel edge stay, heads that break out of the panel are kept.
  - Saved as 576 x 818 WebP, quality 65 (about 60 KB each). Old v4 files overwritten. Folder 4.5 MB before, 6.5 MB after (more detail in the comic art).
- `mtx/js/components/mgmt-card.js`: photo `?v=v5` + note; `index.html` mgmt-card.js `-mgr5`.

Rebuild: ffmpeg -i MGR_n.png -vf "crop=1640:2330:137:0,scale=576:818:flags=lanczos" -c:v libwebp -quality 65 -compression_level 6 MGR_00n.webp

Checked on 8765: Collection > Manager shows 112 cards with the new art at 576 x 818.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-18: Random Event card art replaced by the MTX_Event_Cards set (168 of 347, not committed)

What changed:
- 168 event pictures in `mtx/assets/img/events/random-event/art/` replaced by the new portrait cards from "Random Event-20261217T123446Z-1-002 / MTX_Event_Cards" (EVN_1 to EVN_269, variants <id>-<n>).
  - Cut: cream frame, torn edge and the bottom label band ("EVN_x NAME") removed: crop 1720 x 2114 at 100,98 of the 1915 x 2720 PNG.
  - Saved as 600 x 738 WebP, quality 70 (about 70 KB each). The old files were overwritten, not kept.
  - Folder size 31.4 MB before, 30.5 MB after.
- The other 179 pictures (EVN_270 and up, plus ids missing from this download) keep the old 1536 x 768 art: this download is part 002 only, its _index.csv lists 347 cards.
- Card and pack cover already use object-fit cover, so no CSS change. Note added in `mtx/js/components/event-card.js`.

Rebuild: ffmpeg -i EVN_x.png -vf "crop=1720:2114:100:98,scale=600:-2:flags=lanczos" -c:v libwebp -quality 70 -compression_level 6 EVN_x.webp

Checked on 8765: EVN_1 / 100 / 269 load at 600 x 738; Collection > Random Event covers show the new art without the label; empty packs still grey.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: 4 Attribute sub-stats renamed to the stat table names (not committed)

What changed:
- Attributes screen sub-stat names now match the user's stat table:
  - DSM Charge -> Decisive Move Charge (Striking Arts);
  - Armor Penetration -> Armor Shred (Striking Arts);
  - Combo Stamina Efficiency -> Combo Timer Duration (Agility);
  - Stamina Recovery Cooldown -> HP Recovery Cooldown (Endurance).
- Every sub-stat now has its tip from the table (23 / 23); the aliases and the old Combo Stamina Efficiency draft text are removed from attr-tips.js.
- Not changed: the skill tree data (skill text such as "+10% DSM Charge" and the node "Combo Stamina Efficiency" in skilltree-data.js / skills-data.js); that comes from the skill tree CSV.
- `attr-data.js` is generated (tools/build_attr_data.py) from sheets that are not in the repo: the rename was done in the file, with a header note to keep it on a rebuild.

Files: `mtx/js/attr-data.js`, `mtx/js/data/attr-tips.js`, `index.html` (attr-data.js `-ren1`, attr-tips.js `?v=3`). Backup: `.work/backup/attr-rename-2026-12-17/`.

Checked on 8765: all 5 tabs show the table names, every row has a tip, every name fits its column.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Attribute Detail Tip text from the stat table (not committed)

What changed:
- Tip text now comes from the user's stat table "ค่าสถานะทั้งหมด / ตาราง Upgradable Stat", Stat Description (EN), one line each (e.g. Knee Power: "Damage dealt by knees."). Replaces the draft wiki text.
- Name differences, prototype (attr-data.js) vs table; the tip uses the table entry:
  - DSM Charge = Decisive Move Charge;
  - Armor Penetration = Armor Shred;
  - Stamina Recovery Cooldown = HP Recovery Cooldown;
  - Combo Stamina Efficiency is not in the table (the table has Combo Timer Duration): its old draft text is kept.
- The stat names on the screen are not changed.

Files: `mtx/js/data/attr-tips.js` (rewritten, 23 table entries + 3 aliases + 1 kept), `index.html` attr-tips.js `?v=2`. Backup: `.work/backup/attr-tip2-2026-12-17/attr-tips.js`.

Checked on 8765: all 23 sub-stats on the screen have a tip; Knee Power shows "Damage dealt by knees."

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Attribute Detail Tip moved left of the row, Y + mouse hover (not committed)

What changed:
- The sub-stat Detail Tip on the Attributes screen follows Figma `1395:127616` "Attribute Detail Tip" in frame `1395:127298`:
  - a 679 x 136 panel to the LEFT of the focused row: right edge 11 px before the row, top 2 px above it (row 1 = 415,456, same as Figma);
  - panel #0e1016, 3 px inside stroke #3d3d3d at 20 %, panel scratch texture at 10 % (screen);
  - name Bold 32 uppercase green #00fd86, text Demi 17/25 #f6f1eb; the thin line under the name is gone.
- Opening:
  - controller Y and keyboard Y: open on the focused row, follow the focus, Y again or B closes (as before);
  - mouse: hovering a row shows its tip, leaving the rows hides it.

Files:
- `mtx/js/screens/screen-attributes.js`: `showTip` places the tip from the row's box, tip lives in `.screen__safe`; `bindHover` (pointerover / pointerleave, mouse only); `?v=433-tip2`.
- `mtx/css/screens.css`: `.attr-tip` block replaced; `?v=` `-tip2`.
- Backup (outside the repo): `.work/backup/attr-tip2-2026-12-17/`.

Checked on 8765: Y opens Knee Power at 415,456 679 x 136, Y closes; hover on Punch Power shows its tip 2 px above the row; leaving hides it.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Sponsor cards, track icon watermark replaces the Track Badge (not committed)

What changed:
- Every Sponsor card (all screens that use the shared card renderer: Management, Collection, offers, Simulate) follows Figma `1411:149470` "Sponsor Card - Track Icon mock":
  - no Track Badge on the front;
  - the track icon (Match Analyst / Fight Tactician / Media Expert / Business Planner, by the sponsor's focus) sits low left as a watermark, front and back: rotated 18.5 deg, opacity 10 %, stroke 5, same box as the Figma vector (front e.g. 33.3,315 222.7 x 209.2; back 30 px left and 12 px up).
- Manager cards are unchanged (they keep the Track Badge).

Files:
- `mtx/assets/img/sponsor-wm/{e,s,r,m}.webp` (new, 22 to 29 KB): the icon at 2x with its stroke, from temporary upright copies of the Figma vectors (deleted after export). The vector SVG export was 1.1 to 1.6 MB each, too heavy.
- `mtx/js/components/mgmt-card.js`: `wm()`; front skips `badge()` for sponsors and adds the watermark; back adds it under the content.
- `mtx/css/screens.css`: `.mc-wm` + per-track box variables on `.mc--spon[data-track]`.
- `index.html`: screens.css `-spwm1`, mgmt-card.js `-spwm1`.
- Backup (outside the repo): `.work/backup/sponsor-wm-2026-12-17/`.

Checked on 8765 (Collection, Sponsor tab): 16 sponsor cards, 0 Track Badges, watermark on 16 fronts and 16 backs, all 4 tracks; box 33.3,315 rotate 18.5 opacity .1.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Figma mock, Sponsor cards with the track icon watermark

What changed (Figma only, prototype untouched):
- New Group "Sponsor Card - Track Icon mock" on page Prototype at x 103920, y 61600: 4 pairs of copies of the user's Sponsor Active Tier 5 Front `1411:148628` and Back `1411:148690`, one pair per track (Match Analyst, Fight Tactician, Media Expert, Business Planner).
- In each copy the Track Badge and the placeholder watermark vector are deleted; the track icon from group `1411:148596` takes the watermark's place: same spot, rotation -18.5, opacity 10 %, stroke 5, scaled to fit the old 222.7 x 239.4 box (centred).
- The user's frames and the icon group are not edited.

Status: Figma only, nothing in the repo.

## 2026-12-17: Figma mock, Manager cards with comic-style portraits

What changed (Figma only, prototype untouched):
- New Group `1411:147425` "Manager Portrait - Comic style mock" on page Prototype at x 105400, y 60200: 5 copies of Manager Front Tier 3 (`1047:83591`), each with a portrait cut from the user's sheet (5 panels, name band removed) as the Photo Image fill and the name from the sheet:
  - Thaksin "The Conqueror" Chaiyut (cyan), Suchart "Black Rooster" Gaidam (red), Manop "The Immortal" Rakmuay (red), @hackerman6967 (purple), Tung "The Announcer" Sahasura (yellow).
- Long names wrap to 2 lines in the 281 px Name box and touch the divider; not changed (the Name box is the card design).
- Crops and source: `.work/manager-comic-mock/` (outside the repo).

Status: Figma only, nothing in the repo.

## 2026-12-17: Figma mock, Track Badge v2 on Manager / Sponsor cards

What changed (Figma only, prototype untouched):
- New Group `1409:146144` "Track Badge v2 - Mock" on page Prototype at x 105400, y 57225 (right of the icon sheet `1409:145494`).
- One column per track, each with a copy of Manager Front Tier 3 (`1047:83591`) and Sponsor Inactive Front Tier 3 (`1047:83744`). In each copy the old Track Badge instance is hidden (not deleted) and the new sticker icon sits on top, 64 x 64 at 8,6:
  - Match Analyst = film reel (`1409:145713`, `1409:145754`);
  - Fight Tactician = ring with tactic arrow (`1409:145821`, `1409:145862`);
  - Media Expert = microphone (`1409:145929`, `1409:145970`);
  - Business Planner = briefcase with chart (`1409:146037`, `1409:146078`).
- Icons are vectors cut per cell from the sheet `1409:145494`. The original "Management Cards - Mockups" group `1047:84542` is unchanged (same bounds).

Status: Figma only, nothing in the repo.

Update, same day (user: no background, icon path in the track colour, plus a set with no colour):
- Every icon: the dark fill layer (now named "Background") is hidden, only the path layer ("Icon") shows.
- Group `1409:146144` renamed "Track Badge v2 - Mock - Track color": Icon fill = E #ff0027, S #6100ff, R #f5e5b5, Money #3fd28b (prototype track colours; R is cream, so it looks close to the no-colour set).
- New Group `1409:146145` "Track Badge v2 - Mock - No color" at x 105400, y 58700: a copy of the mock with the Icon left cream #faf1d5. Old Track Badge instances hidden in it too.

Update 2, same day (user: delete the badge background, make the icon its own component, leave the old component alone):
- New component set `1409:146603` "Track Badge Icon" at x 107300, y 57225, 8 variants 64 x 64, path only (no background): Track = E / S / R / Money x Color = Track (#ff0027 / #6100ff / #f5e5b5 / #3fd28b) or None (cream #faf1d5). Variant ids 1409:146595 to 1409:146602.
- The dark background vectors are deleted. Every mock card now uses an instance "Track Badge v2" of this set (8,6) in place of the imported icon frames.
- The old "Track Badge" component (1047:83487 / 1047:83488 and the rest) is not edited; its instances in the mock copies stay hidden.
- Backup before the deletes: `.work/backup/track-badge-figma-2026-12-17/` (describe dumps of both mock groups).

## 2026-12-17: Revert, Track Badge v2 mock taken out of the prototype (not committed)

What changed:
- User: do it in Figma first, not in the prototype. `track-badge-mock.html` and `mtx/assets/svg/track-badge-v2/` are removed from the repo (moved to `.work/backup/track-badge-mock-2026-12-17/`, outside the repo). The prototype is back to how it was before the mock; the cards were never changed.
- The mock is being built in Figma instead (see the Figma note in the next entry once done).

Status: pushed, Nattaset 3f1aaaa + mtxworkingstation 49437d8 (2026-12-22).

## 2026-12-17: Mock, Track Badge v2 on Manager / Sponsor cards (reverted the same day, see above)

What changed:
- New mock page `track-badge-mock.html` (repo root, not linked from the prototype): one column per track, a Manager card and a Sponsor card (tier 3) each, rendered with the real card renderer. The new badge replaces the coloured square with a sticker icon (dark fill, cream outline) 64 x 64 at 8,6. Buttons switch New badge / Current badge.
- Icons from Figma `1409:145494` (3 x 3 sheet, two compound vectors), split per cell into `mtx/assets/svg/track-badge-v2/`:
  - `e.svg` Match Analyst = film reel with fighters;
  - `s.svg` Fight Tactician = ring with tactic arrow;
  - `r.svg` Media Expert = microphone;
  - `m.svg` Business Planner = briefcase with chart.
- The prototype cards are unchanged.

Files:
- `track-badge-mock.html` (new), `mtx/assets/svg/track-badge-v2/{e,s,r,m}.svg` (new, 29 to 50 KB).
- Work files (outside git use): `.work/track-badge/` (full sheet + 9 cells).

Open: http://localhost:8765/track-badge-mock.html

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Collection tabs Manager / Sponsor / Random Event, no Y on Random Event (not committed)

What changed:
- Collection tabs read Manager / Sponsor / Random Event (first tab was "Personal"). The Compare subtitle says "Manager" too.
- Random Event tab: the hint bar shows only B Back and A Open (no Y Compare), and Y does nothing there (it used to show a toast). Manager and Sponsor keep A Flip and Y Compare.

Files:
- `index.html`: tab label; Collection hint bar gets `id="colHints"`; hints.js and screen-manager.js `?v=` get `-coltab1` / `-coltab2`.
- `mtx/js/data/hints.js`: new set `collection.evt` { b Back, ls Move }; A Open comes from the pack focus hint.
- `mtx/js/screens/screen-manager.js`: `COL_TABS` label, `renderCollection` switches the bar between `collection` and `collection.evt`, Y returns on the Random Event tab.
- Backup (outside the repo): `.work/backup/col-tabs-2026-12-17/`.

Checked on 8765: tabs read Manager / Sponsor / Random Event; Random Event bar = Back, Open; Manager bar = Back, Flip, Compare.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Toast transition replaced, old wipe removed (not committed)

What changed:
- The cream-bar wipe transition is removed from the toasts (user: not right for the game). Its CSS, the wipe element and the Dev switch "Toast wipe" are gone.
- New transition, short and punchy:
  - mini toast: comes up 14 px from 94 % size, overshoots a little, settles in 0.26 s; out = drops 8 px and fades in 0.18 s. Always on.
  - card toasts (Reward, Item, Invite): same punch from 28 px to the right; out = pushes 16 px right and fades. On only with the Dev switch, now named "Toast transition in / out, cards; mini always on" (stored as `mtx.toastAnim`, off by default), same as the old switch.
  - reduced motion: a 0.15 s fade only.
- The 1 s on screen still starts after the in animation.

Files:
- `mtx/js/components/toast.js`: `wipeOn/setWipe` become `animOn/setAnim`, lane class `is-anim`, IN_MS 260, OUT_MS 180, wipe element removed.
- `mtx/css/toast.css`: wipe block replaced by the `toast-in-mini / toast-out-mini / toast-in-card / toast-out-card` keyframes.
- `index.html`: Dev switch `#toastAnimOn`; toast.css `?v=8`, toast.js `?v=7`.
- Backup (outside the repo): `.work/backup/toast-anim-2026-12-17/`.

Checked on 8765: mini in at 0.3 s, out from 1.3 s, gone by 1.5 s; card slides in with the switch on; no wipe element left.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Mini toast wipe transition + Management flip intro removed (not committed; the wipe was replaced later the same day, see above)

What changed:
- Mini toast (the one-line message bottom centre, invalid actions, `MTX_TOAST.mini`) now always plays the wipe transition: cream bar wipes in from the right, the toast follows 0.2 s later; on exit the bar wipes over it and pulls back to the left. Card toasts (Reward, Item, Invite) are unchanged and keep the Dev > Transitions > Toast wipe switch.
- The mini toast's 1 s on screen now starts after the wipe-in (0.65 s), so the text stays readable.
- Revert: the Management flip intro from earlier today is removed (cards no longer open on their back and turn over after 1 s). See the entry "Management cards flip intro" below.

Files:
- `mtx/js/components/toast.js`: mini lane gets `is-wipe` (ALWAYS_WIPE), hold adds IN_MS 650 for a wiped toast, out delay checks the lane; `index.html` toast.js `?v=6`.
- `mtx/js/screens/screen-manager.js`: `playFlipIntro`, `introTimer`, `setFlip` removed.
- `mtx/css/screens.css`: `.mgmt-noanim` rule removed; screens.css and screen-manager.js `?v=` get `-nofi1`.
- Backup (outside the repo): `.work/backup/flip-intro-remove-2026-12-17/`.

Checked on 8765: mini toast wipes in, is shown at 1.6 s, gone by 2.8 s; Management opens with all 3 cards on the front.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Collection pack card = cover (not committed)

What changed:
- The Random Event pack card in the Collection follows Figma `1407:145426`: a cover with only the event's art, the Event Name and the collected count.
  - card face like the event card (dark gradient + texture, 3 px inside stroke, 20 % rim line), type watermark at the bottom right;
  - art 390 x 569 at 20,18 (the event's own picture, first variant), faded in at the top and out at the bottom with the Figma gradient stops;
  - count top right as "1/3", Bold 36, right edge at 397;
  - Event Name bottom left at 44, Bold 36/45 uppercase, up to 3 lines, bottom at 573;
  - the Event Name shows even when no card is collected;
  - a pack with no card collected yet has its art disabled: black and white at 35 % opacity (class `is-zero`).
- Removed from the pack card: stacked card edges, type icon and type label, card count line.

Files:
- `mtx/js/screens/screen-manager.js`: `packCollectionCard` rewritten.
- `mtx/css/screens.css`: the `.evp` block replaced (Collection, Random Event tab).
- `index.html`: screens.css `?v=` gets `-pkcov1`, screen-manager.js gets `-pkcov1`; both then `-pkz1`.
- Backup (outside the repo): `.work/backup/pack-cover-2026-12-17/`.

Checked on 8765: 279 pack covers; art, count and name boxes measure the same as the Figma frame.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event cards use their own art + flip inside a pack (not committed)

What changed:
- Every Random Event card now shows its own picture instead of the type picture: the 347 MTX_Random_Events PNGs (Downloads, Random Event-20261215), label band cut off, centred, 1536 x 768 WebP, 29.9 MB in total, 88 KB each.
- Events with several variants (28 events, 3 or 4 variants) show the picture of the variant on the card: `<id>-<n>.webp`. The Random Event page background follows the same picture. If a file is missing the card falls back to the type picture.
- Collection, inside a pack: the cards can flip now. Y or A flips the focused card, a mouse click on a card flips it, right click as before. A card not collected yet does not flip. Hint bar: Back, Y Flip, Cards.
- Pack view sits where the Random Event hand page does (title 70,76, cards centred at y 250) and its title is the Event Name, always (was "???" for a pack with no card collected). The title gets the full row, 1780 px, so long names are no longer cut (longest: "Offer From a Stranger at the Weigh-In", 1751 px at 60 px).
- Fix: the stage no longer scrolls. Focusing a pack deep in the list scrolled the whole stage (overflow hidden, but other screens are taller than 1080), which pushed the screen and the pack view up off centre.

Files:
- `mtx/assets/img/events/random-event/art/`: new, 347 WebP (`EVN_1.webp` .. `EVN_280.webp`, plus `EVN_8-1.webp` etc. for variants). Made with `node tools/event-art/batch-crop.mjs <MTX_Random_Events> <art dir> --size 1536x768 --format webp --q 78` (script in the Figma FlowUX Prototype folder).
- `mtx/js/components/event-card.js`: `art(ev, v)` picks the event or variant picture; `typeArt` fallback on image error.
- `mtx/js/sim-events.js`: page background uses `art(h.ev, h.variant)`.
- `mtx/js/screens/screen-manager.js`: `flipGroupCard`; A / Y / click in the pack view flip the focused card.
- `mtx/js/data/hints.js`: `collection.group` gets Y Flip.
- `mtx/css/screens.css`: `#colGroup .ev-modal__title` width 1780 px; screens.css `?v=` gets `-pkttl1`.
- `mtx/js/app.js`: scroll listener on `#stage` puts scrollTop / scrollLeft back to 0.
- `index.html`: `?v=` of event-card.js, screen-manager.js, sim-events.js, hints.js get `-evart1`; screen-manager.js also `-ttl1`; app.js gets `-stg0`.
- Backup (outside the repo): `.work/backup/event-pack-flip-art-2026-12-17/`.

Checked on 8765: all 347 art links load; Solo Concert Event pack opens, Y flips the card, a click flips it back, the card shows EVN_3.webp.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event card front, new design + new type icons (not committed)

What changed:
- Card front follows the new Figma design `1371:142883` "Mockup - Random Event - Front - Negative" (back `1164:113016` unchanged):
  - art in a 390 x 500 box at 20,18, image 390 x 569 cover, fading out from 50 % to 88 % of the box;
  - title Industry Bold 36 uppercase at y 400, no type icon and no divider under it;
  - long names wrap to 2 lines and grow upward over the faded art, so the body keeps its place. 184 of 279 names need 2 lines; 4 names that would need 3 lines drop to 30 px (auto check when a card shows);
  - body Demi 18/25 at y 443, 3 lines; summary unchanged at y 523.
- Type icons are the new hand-drawn set from Figma group `1403:144831` instead of the old round badges: Positive glove, Negative warning, Trade Off arrows, Appear Random dice, Manager Special crown. They show on the locked card in the Collection (the front no longer has a type icon, as in the design).
- Type watermark on both faces (Figma "Union" `1403:145071` front / `1403:145073` back in the updated frames `1403:145005` / `1403:144907`): the card's type icon, 149 x 173 at 345,416, rotated 31.3 deg, white 50 % in overlay, cut off by the card edge.
- Card faces built from the visible Figma layers only (Metal rim, Rim texture, Track Background and Sheen are hidden in `1403:145005` / `1403:144907`): the old baked `event-card-silver-face-track.webp` (rim + track glow + MTX logo) is no longer used on these cards. New `mtx/assets/img/event-card-face.webp` (15 KB) = Card face gradient #131922 > #090c11 with the Figma Texture image screened at 10 %; 3 px #0d0d0d inside stroke + inner shadow in CSS; Rectangle 11848 frame kept; title gets the Title row drop shadow 0,2 r6.
- No Pack card on these cards.

Files:
- `mtx/js/components/event-card.js`: type icon removed from the front title row (type name kept in aria-label); `<i class="evc__wm">` watermark added to both faces; new `fitTitles` adds `evc__title--fit` to titles that overflow 2 lines.
- `mtx/css/screens.css`: new block at the end, "Random Event card front, new design"; the 5 `.evc__lock-icon--*` mask urls get `?v=2`.
- `mtx/assets/svg/event-type/ap.svg`, `an.svg`, `to.svg`, `ar.svg`, `ms.svg`: replaced, exported from Figma `1403:145070` / `145069` / `145068` / `145067` / `145066`, coordinates rounded to 2 decimals.
- `index.html`: screens.css `?v=` gets `-etype2-evfront5`, event-card.js gets `-front3`.
- `mtx/assets/img/event-card-face.webp`: new.
- Backups (outside the repo): `.work/backup/event-type-icons-2026-12-17/`, `.work/backup/event-card-front-2026-12-17/`.

Art for the team (outside the repo, not in the prototype yet):
- All 347 Random Event arts with the label band cut off, centred, 2048 x 1024 JPG (power of two, works in Unreal Engine and HTML), 55 MB in total, 163 KB each: `C:\Personal\Figma FlowUX Prototype\.work\random-event-art-2048-jpg\`.
- Script `tools/event-art/batch-crop.mjs` and art grid tool `tools/event-art/art-manager.html` in the Figma FlowUX Prototype folder.

Checked on 8765: art box, title, body and summary positions match the Figma frame; 2-line titles and the 30 px fit work; the 5 icons render on the locked card; the watermark sits at the bottom right of both faces.

Status: pushed, Nattaset a8c6624, mtxworkingstation bd1924c (2026-12-18).

## 2026-12-17: Random Event card redesign handoff for Codex (not committed)

- New doc `docs/RANDOM-EVENT-CARD-REDESIGN-HANDOFF.md` for task 1.3. It covers where the card is used, the data source (`card-prototype/data/random-events.json` -> `mtx/js/data/random-events.js`), what the front, back and locked card show, field by field, the states, a hip-hop art direction without graffiti / brush / splatter (team rule), the list of transparent assets with sizes and paths, the code steps, and the checks on 8765.
- Doc only. No code, assets or Figma changed.
- Update, same day: the user opened the style for this card only, so graffiti, spray and brush are allowed on it. Added a reference folder for the user's Art Direction refs (`docs/ref/random-event-card/`) and section 7, "How to work in Figma": the local TalkToFigma relay on 3055, plugin channel `flowux`, the Codex MCP config, the batch runner, the bake to `build_tree` path, and the Figma safety rules.

## 2026-12-17: Collection Pack card, Random Event tab (not committed)

- Random Event tab: the grid now shows packs. One pack = one Event Name (279 packs). Inside a pack = every variant of that event (1, 3 or 4 cards). A 1-card pack also opens.
- Pack card = Figma option B "Stacked deck": the Random Event card frame, with card edges behind it (one per extra card, up to 3), the collected count top left ("2 / 4"), the type icon, the Event Name, the type, and "N cards in pack". A pack with no card collected shows "???", with grey art. The user will redesign this card later with 1.3.
- A opens the pack (#colGroup hand layout). Title = Event Name ("???" when none collected). Sub line: "2 / 4 cards collected | Gym level 5 | Card 1 / 4". Left / Right move between cards. B goes back to the same pack. Not-collected variants show the locked "???" card.
- Header count: "X / 279 packs complete".
- Personal and Sponsor tabs: no change (user). Compare still works there (checked). Y on a pack shows the old toast "Compare works on Personal and Sponsor cards".
- Data: the collection now also stores picked variants (`collection.evv`, variant ids). `host.seenEvent(id, variantId)` is called from sim-events.js when a Random Event card is picked. Older saves with only `collection.evt` count the event's first variant.
- Files:
  - `mtx/js/screens/screen-manager.js`: `eventPacks`, `cardMet`, `metCards`, `groupDesc`, `packCollectionCard`; `openGroup`, `renderCollection`, `seenEvent`, `evv`. Removed the old type groups (`eventGroups`, `eventCollectionCard`, `groupCollectionCard`);
  - `mtx/js/sim-events.js`: passes `v?.id` to `seenEvent`;
  - `mtx/css/screens.css`: `.col-slot--pk`, `.evp*`, before `.col-slot--grp`;
  - `index.html`: `?v=` `-pack1` on screens.css, sim-events.js and screen-manager.js.
- Figma (page Prototype): new group "Collection Pack card - options 2026-12-17" `1397:143622` at x 100000 y 80600, with 3 options (A Sealed foil pack, B Stacked deck, C Wide pack tile): each has 3 pack states (complete, part, zero) and a 1920 x 1080 grid screen. There is also one "Inside pack" screen `1397:143488`. They were baked from a scratch mock (`.work-pack/pack-options.js`, git-ignored). Known bake limits: the type icons (CSS mask) are not baked, and long titles are clipped without "…". No existing frame was changed.
- Checked on 8765: 279 packs, open / move / back with keys and mouse, a 2 / 4 pack, Compare on Personal.
- Side effect of the test: the dev "Unlock all" button was used, so all managers and sponsors are unlocked in this browser's save (`mtx.mtx_collection`). Event test data was removed.

## 2026-12-17: Attribute Detail Tip (Y) + Collection background (not committed)

**Attribute Detail Tip:**
- On the Attributes screen, Y on a sub-stat row opens a tip under the row: the name, a thin line, then 1-2 lines on what the sub-stat does (ref: a "Stats Details" tip).
- Moving to another row moves the tip. Y again or B closes it.
- Hint bar: B Back / Y Details / Adjust.
- Tip text: `mtx/js/data/attr-tips.js`, 23 sub-stats. It is a draft written from the wiki (GDD v0.3 "ตาราง Sub-Stat" and player-stats-formulas). Design / balance should check the wording.
- The prototype names "Stamina Recovery Cooldown" and "Armor Penetration" are "HP Recovery Cooldown" and "Armor Shred Rate" in the wiki.
- Files:
  - `mtx/js/screens/screen-attributes.js`: `statTip`, `focus`, `onBack`;
  - `mtx/js/data/hints.js`;
  - `index.html`: `data-y="fn:statTip"`, the new script, and `?v=`;
  - `mtx/css/screens.css`: `.attr-tip`.
- Figma: new frame "Attributes - Detail Tip Y 2026-12-17" `1395:127298` at x 57500 y 13021 (copy of 874:123388). Tip group "Attribute Detail Tip" `1395:127616`. The original frame was not changed.

**Collection background:** now the same as Management (management-bg.jpg + texture + blue tint + scrims). The old gym photo is hidden. File: `mtx/css/screens.css`, end of file, `?v=` `-colbg1`.

**Collection Pack card:** done, see the entry above.

**Backup:** `.work/backup/attr-tip-2026-12-17/`.

**Status:** not committed.

## 2026-12-17: Management cards flip intro (removed later the same day, see above)

**What changed:**
- On entering Management, the Manager and Sponsor cards open on their back (buffs and conditions).
- After 1 second they flip to the front, Sponsor 150 ms after Manager. This shows the player that the cards can flip.
- No new UI. If the player flips a card during the wait, the intro stops.
- Reduced motion: the cards open on the front, with no intro.
- This replaces the buff tray idea (Option B, reverted 2026-12-16).

**Files:**
- `mtx/js/screens/screen-manager.js`: `enter()` calls `playFlipIntro()`, and `flipCard` cancels the intro.
- `mtx/css/screens.css`: `.mgmt-noanim` at the end of the file.
- `index.html`: `?v=` changed to `-fintro1` on screens.css and screen-manager.js.

**Backup:** `.work/backup/flip-intro-2026-12-17/`.

**Status:** not committed.

## 2026-12-16: Skill icons, Signature frames, icon pack (not committed)

**Attribute icons (Phranakhon):**
- 4 new icons, so 13 in all: Combo Timer, Punch Power, Kick Power, Elbow Power.
- Source: Figma group `1355:114475`.
- Files: `mtx/assets/svg/skill/phranakhon/attribute/` and `mtx/assets/img/skills/Phranakhon/Attribute/`.

**Special Move icons:**
- Now show one fighter (the one doing the move).
- Source: Figma group `1378:143541`.
- Files: `mtx/assets/svg/skill/phranakhon/special/`.

**Decisive Move icons:**
- Re-exported from Figma, two fighters.
- New icon Dab Chawala, Figma `1382:143615`.
- Chorakhe Fad Hang and Dab Chawala have images only. They are not Skill Tree nodes yet because they are not in the tree sheet.

**Signature Move icons:**
- Stay two fighters.
- New 144 frames in Figma, group `1380:143606`, grey ring `#9AA0AB`.
- Icons re-exported from it. Amped Body Kick there now shows one fighter, as drawn in Figma.

**Rebuild:**
1. `node tools/skilltree/build-sprites.mjs`
2. `node tools/skilltree/build-v6.mjs`
3. Bump `?v=`. Now: ICON_V `ic9`, skills-data `...-dsm5-sgm1`.

**Icon pack:** `mtx/assets/img/skills/Phranakhon.zip` holds Signature 4, Decisive 6, Special 8 and Perk 9.

**Still missing:** 15 of 18 Phranakhon Perk icons.

**Management buff display:** Figma options A to D (`1368:137549`...), v2 (`1369:141040`) and Option B Flip (`1371:142879`). Option B was put into the prototype and then taken back out the same day, so Management is unchanged.

**Rewards:** a separate screen again (`#s-rewards`, `screen-rewards.js`), opened from Ultimate Fight > Tactical > Style Hub > Reward card. Store tabs are now Store and MTX Credit only.

**Character Select:** the B hint reads Exit, with an "Exit Character Select?" modal.

**Status:** not committed. Everything since `5374e4f` is local.

## 2026-12-15: Skill Slot component, single skill PNGs, Loadout (pushed Nattaset `5374e4f`, mtxworkingstation `8f00fc8`)

**Skill Slot:**
- One data-driven frame for Decisive, Special, Signature, Perk and Attribute, in a 144 box with white art.
- Used on 7 screens: Skill Tree, Node Detail, Loadout, Equip, Customize, Lobby and Match Detail.
- Spec: `docs/SKILL-FRAME-STANDARD.md`.

**Skill icons:**
- One PNG per skill: `mtx/assets/img/skills/<Style>/<Type>/<id>.png`. There are no sprite sheets.
- A skill with no image shows a placeholder (`_placeholder/missing-image.png`).

**Phra Nakorn Skill Tree:** rebuilt from the 2026-12-15 sheet: 52 nodes and 72 links. This resets Phra Nakorn unlocks and presets.

**Attribute nodes:**
- Use the Skill Slot frame with a green ring `#3FD28B`.
- Shown in the Skill Tree and the Node Detail panel.

**Loadout:**
- The preset box fits its label.
- Tier chips.
- With the mouse, the group step is skipped.

**Other changes:**
- Reroll perk (Talungtung Sahua).
- Quests wording: Locked / Mastered.
- Answer (Hold) hint.

**Docs:** `docs/frontend-ai-handoff-2026-11-30_2026-12-15.md`.

## 2026-12-11 to 2026-12-14: Customize redesign, Loadout presets, feedback 11/12 (pushed Nattaset `6053b3d`, mtxworkingstation `bc1b8a1`)

**Customize Character and Profile Customize** (from Figma `1296:157488`):
- slots, sliders and transitions;
- Tattoo Area and Facial Hair slots;
- no Randomize button and no locked slots.

**Loadout:**
- A opens the skill panel.
- Z / C browses all styles.
- A locked style shows a ghost layout.
- 3 presets per style.

**Style Hub and Quests:**
- Locked rewards and tabs are skipped; Dev Tools toggles control this.
- Style Level locks.
- Completed shows in gold.
- Level tabs 01 to 05, with a Maxed card.

**Lobby:** Ready on A, and the hints follow focus.

**Offer page:** B means Decline only.

**Other changes:**
- Manager card art MGR_001 to 112.
- The currency wallet is right-aligned.
- Scrollbars hide on their own.

**Match History and Leaderboard:** moved toward Figma `960:140381`, `969:76389` and `969:76980`. A full redesign is still open.

**Docs:** `docs/dev-handoff-2026-11-30_2026-12-14.md`, `docs/feedback-2026-12-11.md`, `docs/CUSTOMIZE-TABS.md`.
