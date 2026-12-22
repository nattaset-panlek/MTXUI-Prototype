# Player data inventory (2026-12-22)

Every value that gates progress or an unlock, or shows player data, in the MTX controller-flow prototype.
Paths are under `mtx/js/`. "store" is the `api.store` helper in `app.js:18`: it reads and writes `localStorage` with the prefix `mtx.`.

Editor: Dev panel, tab **Player data** (`dev-player-data.js`, appended below the cards of `player.js`).

Columns:
- **Persists**: yes = saved in localStorage; no = in memory, lost on reload.
- **Live**: the screen picks up an edit without a reload.
- **Safe**: can a tester edit it without breaking the screen? Notes give the risk.

## 1. Core player save: `mtx.player` (player.js)

One JSON object. API `window.MTX_PLAYER`. Saved on every change, and every change re-renders the HUD and calls the `on()` listeners. Live: yes. Safe: yes through the API, which clamps (`player.js:142` `clampAll`).

| Value | Where | Read by | Persists | Editor |
|---|---|---|---|---|
| E level, E XP | `player.js:43` DEFAULTS `e`, curve `player-data.js` | HUD chips, Attributes (points = E level x 5, `player.js:333`), manager requirement "ELevel" (`data/mgmt-cards.js`) | yes, per style | Player card and every-style table |
| S level, S XP | `player.js:44` | HUD, Skill tree (S level up = +1 Skill point, `player.js:161`) | yes, per style | same |
| R level, R XP | `player.js:45` | HUD, Media, Rewards | yes, per style | same |
| Style level 1-5, quests done | `player.js:46` `styles[id]` | Quests (`screens/screen-quests.js:24`), Tactical caps, Attributes caps | yes, per style | same, plus "+1 quest" |
| Skill points earned `skillTotal` | `player.js:48` | Skill tree (`screens/screen-skilltree.js:115`), `app.js:844` | yes, per style | every-style table |
| Rank points `rp` | `player.js:49` | HUD rank badge through `leaderboard.rankOf` (`screens/screen-leaderboard.js:88`, Champion at 1000 RP, `:17`) | yes | Wallet card |
| MTX Credit `l` | `player.js:50` | HUD gold cell (icon-credit) | yes | Wallet card (label still "L") |
| Money `cash` | `player.js:51` | HUD, Store purchases (`spendCash`), manager hire cost check (`screens/screen-manager.js:737`) | yes | Wallet card |
| Personality answers | `player.js:47` | `components/personality.js` | yes | not in editor (dialog tone only, no gate) |
| Active style `active` + `mtx.style` | `player.js:67`, `screens/screen-tactical.js:101,160` | every per-style reader | yes | Style dropdown at the top of the Dev panel |
| Legacy `mtx.store_cash`, `mtx.skillTotal` | `player.js:109-112` | first run only, copied into `mtx.player` | yes | cleared by Reset |

Clamp note: `clampAll` (`player.js:142`) forces levels to 1..max and money to 0 or more. `load()` (`player.js:93`) does **not** clamp. A bad value saved in `mtx.player` stays until the next change. "Broken numbers test" uses this on purpose.
`setStyleProg` (`player.js:84`) does not clamp levels of a style that is not active. The editor clamps them itself.

## 2. Unlocks and other saves, one key per screen

| Key (`mtx.` + ...) | Where | Read by | Persists | Live | Safe | Editor |
|---|---|---|---|---|---|---|
| `styleUnlockAll` "0"/"1" | `screens/screen-tactical.js:27,60,69` | Tactical lock on the 4 other styles | yes | yes, through `tactical.setUnlockAll` | yes | checkbox |
| `store_r` R points | `screens/screen-store.js:224,353,539`, `screens/screen-rewards.js:102,129` | Store R Shop, Rewards buy | yes | read on Store / Rewards enter | yes; `0` falls back to the old value in Store `init` (`|| rPoints`, `:224`) | number |
| `store_owned` JSON id list | `screens/screen-store.js:225,540` | Store owned state, Customize | yes | no, read at init | yes | All / None |
| `store_stacks` JSON | `screens/screen-store.js:226` | Store pack stacks | yes | no | yes | cleared with None |
| `rewards_claimed` CSV ids | `screens/screen-rewards.js:160,165`, `screens/screen-store.js:77,105,580` | Rewards claimed tiles, Store owned | yes | Store live, Rewards at init | yes | All / None |
| `rewards_fig1` "1" | `screens/screen-rewards.js:159`, `screens/screen-store.js:350` | one-time seed of 4 claimed rewards | yes | - | yes | set by the editor so the seed does not overwrite an edit |
| `ticket_customize` | `screens/screen-loadout-inventory.js:30,31,151` | Character Customize Ticket count | yes | no, read when the script loads | negative shows as is | number |
| `social_followers` fans | `screens/screen-media.js:99,158,281,308` | Media stats, Sim result Fans | yes | yes, through `media.addFollowers` | `0` cannot be stored: `+v || followers` (`:158`) falls back to 125,420 | number |
| `social_my_posts` | `screens/screen-media.js:159` | Media posts | yes | no | yes | cleared by Reset |
| `fitness` | `screens/screen-manager.js:188,850` | Management Simulate Day | yes | no, `loadState` at init (`:92`) | negative not checked | number |
| `simDayCount` | `screens/screen-manager.js:189,871` | manager requirement "Total Simulated day > 365" | yes | no | NaN not checked | number |
| `simDate` | `screens/screen-manager.js:185,839` | calendar | yes | no | invalid date falls back (`:186`) | cleared by Reset |
| `sponsorDaysLeft`, `sponsorStage`, `sponsorDeadlineLeft`, `sponsorProgress`, `sponsorSignedDate` | `screens/screen-manager.js:187,204-206,228-231` | sponsor contract run | yes | no | `0` days expires the sponsor on load (`:208`) | days only |
| `mtx_personal_manager` id | `screens/screen-manager.js:190,884` | hired manager, buffs | yes | no | unknown id = none | select |
| `managerHiredDate` | `screens/screen-manager.js:193` | manager days | yes | no | yes | cleared by Reset |
| `mtx_sponsor` "id|tier|level" | `screens/screen-manager.js:14,15,192,245` | current sponsor contract | yes | no | yes | select, tier 1 |
| `mtx_collection` {mgr, spon, evt, evv, scn, sponCt} | `screens/screen-manager.js:195,215,244` | Collection unlocks | yes | no | unknown ids are filtered (`:197`) | All / None |
| `col_tab` | `screens/screen-manager.js:200` | Collection tab | yes | - | - | UI only, not in editor |
| `attr_state` invested attributes | `screens/screen-attributes.js:23,117,124` | Attributes, Loadout | yes | no | spending more than E level x 5 gives negative free points | read only, cleared by New player |
| `skills.v1` Skill tree nodes | `skill-state.js:6` | Skill tree, Loadout, Attributes feed | yes | - | yes | read only, cleared by New player |
| `unlockRule`, `unlockInput` | `screens/screen-skilltree.js:169,410` | Skill tree unlock rule and input | yes | - | - | dev setting, existing Dev controls |
| `charSlots`, `character` | `screens/screen-charselect.js:20,23,37,109,124` | Character Select slots | yes | - | - | read only count |
| `mtx_match_history_v2` | `screens/screen-history.js:16,156,161` | Match History, Match Detail; win / loss / KO | yes, after the first Career fight | no | - | read only W L D and KO rate; cleared by Reset |
| `login`, `campaign` | `screens/screen-login.js:10`, `screens/screen-campaign.js:9` | remembered login, campaign seen | yes | - | - | not in editor |
| `quick_mode`, `career_mode` | `screens/screen-main.js:34`, `screens/screen-career.js:46` | last mode picked | yes | - | - | UI only |
| `lb_season_end` | `screens/screen-leaderboard.js:211` | season timer | yes | - | - | not player data |

## 3. In memory only (not saved)

| Value | Where | Note |
|---|---|---|
| Tournament state: ticket bought, role, round, wins | `screens/screen-tournament.js:189` (`S`) | Lost on reload. A bought Create ticket is not kept anywhere. Read only. |
| Tracked quests | `screens/screen-quests.js:31` | UI pin only |
| Leaderboard win rate, KO, fights | `screens/screen-leaderboard.js:43,44,188` | Random for each load, from RP. Not linked to Match History. |
| Store pending pack, Rewards page | `screens/screen-store.js`, `rewards_page` | UI state |

## 4. Findings

1. **No single save.** Progress lives in about 25 keys owned by 10 screens, and most screens read them once at load. An edit outside `MTX_PLAYER` needs a reload. The editor shows "Reload to apply", and the presets reload by themselves.
2. **Zero is lost** in `social_followers` (`screen-media.js:158`) and in `store_r` at Store init (`screen-store.js:224`): `+v || default` treats 0 as missing. A new player with 0 fans shows 125,420.
3. **`load()` does not clamp** `mtx.player`. Negative levels and NaN reach the HUD until the next change.
4. **Win / loss / KO** has three sources that do not agree: Match History (saved rows), Leaderboard (random), Tournament (memory). No value gates on them yet.
5. **The HUD premium currency is "L"** in the save and in the Dev labels, but the icon and the Tournament shop call it MTX Credit.
6. **Manager requirements** (E level, Gym level, simulated days, Fanbase) are checked only for days and money (`screen-manager.js:737`). Gym level and Fanbase pass.

## 5. Presets in the editor

| Preset | E / S / R | Style level | Skill points | RP | MTX Credit | Money | R points | Unlocks |
|---|---|---|---|---|---|---|---|---|
| New player | 1 / 1 / 1 | 1 | 0 | 0 | 0 | 0 | 0 | none; Skill tree and Attributes cleared |
| Mid game | 30 / 20 / 15 | 3 | 25 | 450 | 1,200 | 250,000 | 5,000 | all styles; 40% of store items, rewards, collection |
| End game, all unlocked | 100 / 100 / 100 | 5 | 300 | 1,200 | 99,999 | 99,999,999 | 999,999 | everything; 400 simulated days |
| Broken numbers test | -5 / 1e9 / 0, XP NaN | kept | -3 | NaN | 1e15 | -500 | NaN | fitness -50, days NaN, tickets -3, fans 1e15 |
| Reset to defaults | removes every key in sections 1 and 2 (not dev or layout settings), then reloads |
