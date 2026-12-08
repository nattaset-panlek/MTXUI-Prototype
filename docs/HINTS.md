# Hint bars (all screens)

Generated from `mtx/js/data/hints.js` by `node tools/build-hints-doc.mjs`. Edit the data file, not this table.
Keys shown in the standard order (docs/HINT-BAR-ORDER.md). [pc] / [console] / [feature id] = only on that platform (data/platform.js).

| Screen | State | Id | Keys | Note |
|---|---|---|---|---|
| Intro |  | `intro` | B Quit [introQuit] |  |
| Login | Login | `login.login` | B Quit [introQuit] / A Select |  |
| Login | Sign up | `login.signup` | B Back / A Select |  |
| Character Select | Empty slot | `charselect.empty` | B Back / LT RT Character |  |
| Character Select | Character in slot | `charselect.filled` | B Back / X Remove / LT RT Character | keyboard shows I for Remove |
| Main Menu |  | `main` | B Back / A Confirm |  |
| Main Menu | Event card focused (joins the bar) | `main.eventCard` | LT RT Event |  |
| Main Menu | Mode card focused (joins the bar) | `main.modeCard` | LT RT Mode |  |
| Ultimate Fight |  | `career` | B Back / A Confirm |  |
| Ultimate Fight | Event card focused (joins the bar) | `career.eventCard` | LT RT Event |  |
| Ultimate Fight | Mode card focused (joins the bar) | `career.modeCard` | LT RT Mode |  |
| Mode card | Finding a match | `modeCard.finding` | B A Cancel match find |  |
| Mastery |  | `mastery` | B Back / A Confirm / LS Move |  |
| Tactical Style |  | `tactical` | B Back / A Choose / LS Move |  |
| Skill tree |  | `skilltree` | B Back / LT RT Level / LS Move |  |
| Attributes |  | `attributes` | B Back / Left Right Adjust |  |
| Quests |  | `quests` | B Back / A Track / LT RT Level / LS Move |  |
| Store |  | `store` | B Back / A Buy / LS Move | A label follows the tab: Buy / Unlock (Rewards) / Purchase (MTX Points) |
| Pack |  | `pack` | B Back / A Buy / LS Move |  |
| Rewards |  | `rewards` | B Back / A Unlock / LS Move |  |
| Management |  | `management` | B Back / LS Move |  |
| Management | Social card focused (joins the bar) | `management.socialCard` | A View Social |  |
| Management | Key under the focused card | `management.flip` | Y Flip |  |
| Collection |  | `collection` | B Back / A Flip / Y Compare / LT RT Tabs / LS Move |  |
| Collection | Compare | `collection.compare` | B Back / A Flip / Y Close |  |
| Collection | Random Event group | `collection.group` | B Back / Left Right Cards |  |
| Interview event |  | `event.interview` | A Hold Answer |  |
| Random event |  | `event.random` | A Hold Answer |  |
| Social post event |  | `event.socialPost` | A Hold Answer |  |
| Event details |  | `event.compare` | B Close / Left Right Other cards |  |
| Simulate Day Result |  | `event.result` | A Continue |  |
| Simulate Day Result | Playing | `event.resultPlaying` | A Skip |  |
| Offer page |  | `offer` | B Back / X Decline |  |
| Offer page | No offer | `offer.empty` | B Continue |  |
| Offer page | Keys under the selected card | `offer.card` | A Hold Choose / Y Flip |  |
| Social media |  | `media` | B Back / LS Scroll |  |
| Leaderboard | Personal tab (first tab) | `leaderboard.personal` | B Back / A Profile / LT RT Tabs / LS Move |  |
| Leaderboard | Top Rank / Friends tabs | `leaderboard` | B Back / A Profile / LT RT Tabs / LS Move |  |
| Match History |  | `history` | B Back / A Select / LT RT Filter / LS Move |  |
| Match Detail |  | `matchdetail` | B Back / LT RT Page / ZL ZR Round |  |
| Match Result |  | `matchResult` | A Skip / LB RB Tabs | A becomes [Next] / [Continue] when a page is done |
| Options |  | `options` | B Back / A Select / LS Move / Start Close / View Friends | before login: no Friends |
| Settings |  | `settings` | B Back / Y Restore / Start Save | A / Left Right follow the focused row (Toggle, Change, Adjust, Open); Start shows Saved (off) when nothing changed |
| Friends | Browse | `friends.browse` | B Back / A Select / X Invite platform friends [platformInvite] / Y Search / View Close |  |
| Friends | Player selected | `friends.selected` | B Deselect / A Confirm / LS Choose / View Close |  |
| Visual keyboard | Text | `vk.text` | B Cancel / A Select / X Delete / Y Space / LB Shift / Start Done |  |
| Visual keyboard | PIN | `vk.pin` | B Cancel / A Select / X Delete / Y Show PIN / Start Done | Y [Show PIN / Hide PIN] |
| Dialog |  | `dialog` | B Cancel / A Confirm | built from the dialog's own buttons (dialog.js open: primary / secondary) |
| Spotlight |  | `spotlight` | B Close / LB RB Slide | built in spotlight.js: B [closeHint], LB RB only with more than one slide, A [cta] when ctaInHints |
| Loadout | Hub | `loadout.hub` | B Close / A Select (off) / X Edit (off) / Y History / Start Options / View Friends | built in screen-loadout.js (Figma order, not the standard sort) |
| Loadout | Second page | `loadout.page` | B Close / A Select (off) / Start Options / View Friends | built in screen-loadout.js |
| Loadout | Card grid | `loadout.grid` | B Cancel / A Equip / Y Video / LT RT Level / D-pad Move / Start Options / View Friends | built in screen-loadout.js: Perk = LT RT Level; Moves = LT RT Tier (family) + Y Video / Hide video |
| Loadout | Group | `loadout.group` | B Close / A Open / D-pad Move / RS Save / Start Options / View Friends | built in screen-loadout.js: A Locked (off) on a locked style, Save off when nothing changed, + Style / Tab keys |
| Loadout | Slots | `loadout.slots` | B Back / A Select / X Remove / D-pad Move / RS Save / Start Options / View Friends | built in screen-loadout.js: keyboard adds 1-4 Slot |
| Lobby | Lobby list | `lobby.browse` | B Back / A Join / Y Create / LB Refresh / RB Find |  |
| Lobby | Room (player) | `lobby.room` | B Leave / A Actions / X Ready / Y Preset | X [Ready / Unready]; + the selection key of the focused zone; private room adds LB [Show PIN / Hide PIN] |
| Lobby | Room (host) | `lobby.room.host` | B Leave / A Actions / X Ready / Y Preset / RB Edit | same as lobby.room |
| Lobby | Room (spectating) | `lobby.room.spec` | B Leave / A Actions | host adds RB Edit |
| Lobby | Room (you are ready) | `lobby.room.ready` | X Unready |  |
| Lobby | Room (player menu open) | `lobby.room.menu` | B Close / A Confirm / LS Choose |  |
| Lobby | Create / edit / PIN modal | `lobby.modal` | B Cancel / A Confirm | built from the modal's buttons + Up Down Digit (PIN) or Right Keyboard on a text row |
| Lobby | Statistics | `lobby.stats` | A Continue / LB RB Round |  |
| Lobby | Standby (opponent) | `lobby.standby` | X Hold to ready / Y Player detail | your own card: no keys |
| Lobby | Player detail | `lobby.detail` | B Back / A Save / LB RB Change style |  |
| Tournament | Hub | `tournament.hub` | B Back / A Open / LS Move |  |
| Tournament | Browse | `tournament.browse` | B Back / A Open / X Filter / Y Watch / LB RB Tabs / LS Move |  |
| Tournament | Join as | `tournament.join` | B Back / A Confirm / Left Right Fighter / Spectator / LS Move |  |
| Tournament | Settings | `tournament.settings` | B Cancel / LT RT Column / Left Right Change / LS Move |  |
| Tournament | Settings (name row) | `tournament.settings.name` | B Cancel / LT RT Column / Right Edit / LS Move |  |
| Tournament | Waiting room | `tournament.wait` | B Leave / X Ready / Y Style |  |
| Tournament | Knocked out | `tournament.out` | B Leave / A Bracket |  |
| Tournament | Time picker | `tournament.time` | B Back / A Open / Up Down Change / Left Right Field | A [Save] when opened from the lobby |
| Tournament lobby | Entrants | `tournament.lobby` | B Back / A Actions / LB RB Board / LS Move / Start Hold to start |  |
| Tournament lobby | Start button | `tournament.lobby.start` | B Back / A Hold to start / LS Move |  |
| Tournament lobby | Board | `tournament.lobby.board` | B Back / X Remove / Y Random seed / LB RB Entrants / LS Move / RS Edit time / View Settings |  |
| Tournament lobby | Board (moving a player) | `tournament.lobby.carry` | B Cancel / A Place / LB RB Entrants / LS Move |  |
| Tournament lobby | Player menu | `tournament.lobby.menu` | B Close / A Select / LS Move |  |
| Tournament | Round over (owner) | `tournament.round` | B Back / A Watch replay / Y Pause / LS Move / Start Hold Next round | Start [Hold See winner] after the final |
| Tournament | Round running (owner) | `tournament.round.wait` | B Back / Y Pause |  |
| Tournament | Live bracket (owner) | `tournament.live.owner` | B Back / A Next round / Y Pause |  |
| Tournament | Live bracket (spectator) | `tournament.live.spect` | B Back / A Watch / Y Final / LB RB Streams / LS Move |  |
| Tournament | Payout (round) | `tournament.payout` | B Close / A Pay prize |  |
| Tournament | Payout (final) | `tournament.final` | B Close / A Pay prize / X Stats / Y Replays |  |
| Tournament | Match won | `tournament.won` | A Bracket |  |
| Tournament | Podium | `tournament.podium` | B Leave / Y Replays |  |
| Tournament | Live bracket (fighter) | `tournament.live.player` | B Back / A My match / LB RB Streams / LS Move |  |
