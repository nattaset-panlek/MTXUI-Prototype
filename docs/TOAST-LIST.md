# MTX Toast list (prototype)

Updated 2026-12-16. Component: `mtx/js/components/toast.js` + `mtx/css/toast.css` (Figma group 1359:114699).

## Toast types

| Type | Figma | Size | Where on screen | Used by now | Hold |
|---|---|---|---|---|---|
| Reward Mail | 1358:114586 | 710 x 135 | top right, under the HUD | Toast menu in the top tools bar only | 5 s |
| Friend Invite | 1359:114606 | 710 x 135, keys B Close / X Accept | top right, under the HUD | Toast menu in the top tools bar only | 8 s |
| Item Received | 1359:114672 | 710 x 135, gold title | top right, under the HUD | Toast menu in the top tools bar only | 5 s |
| Mini | 1359:114698 | 52 high, width fits the text | bottom centre, above the hint bar | every `toast()` call below | 2.2 s |

## How to read the tables

- **Text** = what the toast says. `{name}` = a value filled in at run time (Parameters says where it comes from).
- `{a or b}` = one of two fixed words. `{s?}` = the letter s, only when plural (or the word is left out).
- A Text cell with 2 lines = 2 forms of the same toast; Parameters says what picks the form.
- **On screen**: Mini = shown as a Mini toast. Log only = messages that start with "Hold ..." (the hint bar already shows them). Every toast is also written to the Action log.
- **Icon !** = invalid action: the text starts with No / Not / Locked / Can't / Cannot / Unknown / Select at least / Fullscreen isn't.
- Cards show one at a time in a queue; the same Mini text again only restarts its timer.

## Game toasts (140)

| # | Screen | Text | Parameters | On screen | Icon | Source |
|---|---|---|---|---|---|---|
| 1 | System | Match find cancelled | - | Mini | - | `app.js:167, 305` |
| 2 | System | Main menu | - | Mini | - | `app.js:215` |
| 3 | System | Previous | - | Mini | - | `app.js:463` |
| 4 | System | Next | - | Mini | - | `app.js:464` |
| 5 | System | Fullscreen isn't available here | - | Mini | ! | `app.js:653, 654` |
| 6 | System | Unknown controller: learn its buttons in Dev > System > Input | - | Mini | ! | `app.js:667` |
| 7 | Main Menu | Quick Fight matchmaking starts here | - | Mini | - | `screens/screen-main.js:11` data-toast |
| 8 | Main Menu | Training Mode sparring & combo practice | - | Mini | - | `screens/screen-main.js:16` data-toast |
| 9 | Main Menu | Tutorial starts here | - | Mini | - | `screens/screen-main.js:21` data-toast |
| 10 | Main Menu | {toast} | {toast} = `QUICK_MODES[quickModeIdx].toast` | Mini | - | `screens/screen-main.js:107` |
| 11 | Main Menu | Match find cancelled | - | Mini | - | `screens/screen-main.js:109` |
| 12 | Main Menu | {title} selected | {title} = `data.title.replace("\n", " ")` | Mini | - | `screens/screen-main.js:131` |
| 13 | Ultimate Fight | Rank Mode active Earns Level XP, quest progress and rank points | - | Mini | - | `screens/screen-career.js:14` data-toast |
| 14 | Ultimate Fight | Casual Mode active Exhibition only, no XP or quest progress | - | Mini | - | `screens/screen-career.js:24` data-toast |
| 15 | Ultimate Fight | Match find cancelled | - | Mini | - | `screens/screen-career.js:103` |
| 16 | Ultimate Fight | {fightToast} | {fightToast} = `data.fightToast` | Mini | - | `screens/screen-career.js:113` |
| 17 | Ultimate Fight | Rank fight {Win or Loss} {strikes} strikes, +{fans} fans | {strikes} = `r.strikes`<br>{fans} = `r.fans` | Mini | - | `screens/screen-career.js:120` |
| 18 | Ultimate Fight | {toast} | {toast} = `data.toast` | Mini | - | `screens/screen-career.js:146` |
| 19 | Simulate Day | Hold to answer<br>Hold to select | 2 forms, picked by `HOLD_CARD.includes(active)` | Log only | - | `sim-events.js:122, 628` |
| 20 | Simulate Day | Hold to decline | - | Log only | - | `sim-events.js:129` |
| 21 | Simulate Day | {eventLabel} | {eventLabel} = `label` | Mini | - | `sim-events.js:172, 697` |
| 22 | Simulate Day | Normal training day: Recovery +5 Fitness | - | Mini | - | `sim-events.js:221` |
| 23 | Offer page (Manager / Sponsor) | Hold to choose | - | Log only | - | `components/offer-page.js:100, 265` |
| 24 | Offer page (Manager / Sponsor) | Hold to reroll | - | Log only | - | `components/offer-page.js:113` |
| 25 | Offer page (Manager / Sponsor) | Reroll already used this encounter | - | Mini | - | `components/offer-page.js:118` |
| 26 | Offer page (Manager / Sponsor) | No other sponsor to offer | - | Mini | ! | `components/offer-page.js:140` |
| 27 | Offer page (Manager / Sponsor) | Sponsor rerolled: {curName} to {nextName} | {curName} = `cur.name`<br>{nextName} = `next.name` | Mini | - | `components/offer-page.js:159` |
| 28 | Management | Career & simulation reset to Day 1 | - | Mini | - | `screens/screen-manager.js:177` |
| 29 | Management | {name}: challenges complete, bonus active for {days} days | {name} = `currentSponsor.name`<br>{days} = `currentSponsor.days` | Mini | - | `screens/screen-manager.js:276` |
| 30 | Management | Sponsor deadline missed: {name} withdrew the offer<br>Sponsor contract ended: {name} | 2 forms, picked by `failed`<br>{name} = `name` | Mini | - | `screens/screen-manager.js:294` |
| 31 | Management | Locked: {hire or sign} this {noun} from a Simulate day offer | {noun} = `noun (manager / sponsor)` | Mini | ! | `screens/screen-manager.js:366` data-toast |
| 32 | Management | Compare works on Personal and Sponsor cards | - | Mini | - | `screens/screen-manager.js:451` |
| 33 | Management | {toast} | {toast} = `card.dataset.toast \|\| "Locked"` | Mini | - | `screens/screen-manager.js:452` |
| 34 | Management | No {noun} {hired or signed} yet, nothing to compare | {noun} = `noun` | Mini | ! | `screens/screen-manager.js:456` |
| 35 | Management | This is your current {noun} | {noun} = `noun` | Mini | - | `screens/screen-manager.js:457` |
| 36 | Management | Locked - pick this card on a Simulate day | - | Mini | ! | `screens/screen-manager.js:612` data-toast |
| 37 | Management | Day simulated {dateStr} | {dateStr} = `dateStr` | Mini | - | `screens/screen-manager.js:835` |
| 38 | Management | No sponsor signed | - | Mini | ! | `screens/screen-manager.js:935` |
| 39 | Management | Select the manager or sponsor card | - | Mini | - | `screens/screen-manager.js:1082` |
| 40 | Campaign | Wishlist rewards claimed | - | Mini | - | `screens/screen-campaign.js:13` data-toast |
| 41 | Tactical Style | All Tactical styles unlocked<br>Tactical styles locked: Phranakhon only | 2 forms, picked by `unlockChk.checked` | Mini | - | `screens/screen-tactical.js:115` |
| 42 | Tactical Style | {title} style selected | {title} = `STYLES[selStyle].title` | Mini | - | `screens/screen-tactical.js:299` |
| 43 | Tactical Style | Locked | - | Mini | ! | `screens/screen-tactical.js:399, 404` |
| 44 | Tactical Style | Already your style | - | Mini | - | `screens/screen-tactical.js:400, 405` |
| 45 | Attributes | Attributes reset (this style) base values, {pts} points | {pts} = `pts()` | Mini | - | `screens/screen-attributes.js:197` |
| 46 | Attributes | Only unconfirmed points can be removed | - | Mini | - | `screens/screen-attributes.js:324` |
| 47 | Attributes | No points left | - | Mini | ! | `screens/screen-attributes.js:331` |
| 48 | Attributes | Overall is at {OVERALL_MAX} this style can't go higher | {OVERALL_MAX} = `OVERALL_MAX` | Mini | - | `screens/screen-attributes.js:332` |
| 49 | Attributes | {a} is at its max ({sm}) | {a} = `a.subs[i][0]`<br>{sm} = `sm` | Mini | - | `screens/screen-attributes.js:334` |
| 50 | Attributes | {attribute} is at its Max Stat ({max}) | {attribute} = `SHORT[tab]`<br>{max} = `a.max` | Mini | - | `screens/screen-attributes.js:336` |
| 51 | Attributes | {attribute} is at its Lv {styleLv} cap ({cap}) Style Lv {styleLv} raises it to {nextCap}<br>{attribute} is maxed ({hard}) | 2 forms, picked by `lv < 5`<br>{attribute} = `SHORT[tab]`<br>{styleLv} = `pad2(lv)`<br>{cap} = `cap`<br>{nextCap} = `a.caps[lv]`<br>{hard} = `a.hard` | Mini | - | `screens/screen-attributes.js:339` |
| 52 | Attributes | Attributes saved (+{count}) {pts} points left | {count} = `n`<br>{pts} = `pts()` | Mini | - | `screens/screen-attributes.js:366` |
| 53 | Attributes | VFX of this style back to preset | - | Mini | - | `screens/screen-attributes.js:405` |
| 54 | Attributes | Add points with A / D first | - | Mini | - | `screens/screen-attributes.js:583` |
| 55 | Skill Tree (Mastery) | Locked unlock a connected skill first | - | Mini | ! | `screens/screen-skilltree.js:427, 602` |
| 56 | Skill Tree (Mastery) | No skill points left<br>Shows as NOT ENOUGH SKILL POINTS | - | Mini | ! | `screens/screen-skilltree.js:433, 609` |
| 57 | Skill Tree (Mastery) | {name} Lv {lv} unlocked<br>{nodeLabel} unlocked | 2 forms, picked by `n.levels`<br>{name} = `n.name`<br>{lv} = `lv`<br>{nodeLabel} = `nodeLabel(n)` | Mini | - | `screens/screen-skilltree.js:566` |
| 58 | Skill Tree (Mastery) | {coreName} always unlocked | {coreName} = `coreName` | Mini | - | `screens/screen-skilltree.js:572, 1036` |
| 59 | Skill Tree (Mastery) | {name} passive, always active | {name} = `n.name` | Mini | - | `screens/screen-skilltree.js:576` |
| 60 | Skill Tree (Mastery) | Locked unlock Lv {lv} first | {lv} = `want - 1` | Mini | ! | `screens/screen-skilltree.js:596` |
| 61 | Skill Tree (Mastery) | Hold {glyph} for 1.75s to unlock | {glyph} = `glyph` | Log only | - | `screens/screen-skilltree.js:624` |
| 62 | Skill Tree (Mastery) | {nodeLabel} {down to Lv {lv} or removed} {pts} point{s?} refunded | {nodeLabel} = `nodeLabel(n)`<br>{lv} = `lv - 1`<br>{pts} = `pts` | Mini | - | `screens/screen-skilltree.js:640` |
| 63 | Skill Tree (Mastery) | ขั้น {thai_num} | {thai_num} = `THAI_NUM[g] \|\| g + 1` | Mini | - | `screens/screen-skilltree.js:828` |
| 64 | Skill Tree (Mastery) | No skill points left remove a skill<br>Shows as NOT ENOUGH SKILL POINTS | - | Mini | ! | `screens/screen-skilltree.js:1044` |
| 65 | Skill Tree (Mastery) | {nodeLabel}{Lv {lvOf}?} unlocked {skillPts} point{s?} left | {nodeLabel} = `nodeLabel(n)`<br>{lvOf} = `lvOf(id)`<br>{skillPts} = `skillPts` | Mini | - | `screens/screen-skilltree.js:1046` |
| 66 | Skill Tree (Mastery) | {title} core always unlocked | {title} = `styles[curStyle]?.title \|\| "Style"` | Mini | - | `screens/screen-skilltree.js:1054` |
| 67 | Quests | Style Level {lv} locked reach it to start these quests | {lv} = `pad(lv)` | Mini | - | `screens/screen-quests.js:383` |
| 68 | Quests | Reach Style Level {lv} to start this quest | {lv} = `pad(lv)` | Mini | - | `screens/screen-quests.js:390` |
| 69 | Quests | Quest already completed | - | Mini | - | `screens/screen-quests.js:391` |
| 70 | Quests | Tracking {MAX_TRACK}/{MAX_TRACK} quests untrack one first | {MAX_TRACK} = `MAX_TRACK` | Mini | - | `screens/screen-quests.js:393` |
| 71 | Quests | Tracking {name} {size}/{MAX_TRACK}<br>Stopped tracking {name} | 2 forms, picked by `on`<br>{name} = `q.name`<br>{size} = `tracked.size`<br>{MAX_TRACK} = `MAX_TRACK` | Mini | - | `screens/screen-quests.js:397` |
| 72 | Rewards | Rewards {pageName} ({subtitle}) | {pageName} = `PAGES[currentPage].pageName`<br>{subtitle} = `PAGES[currentPage].subtitle` | Mini | - | `screens/screen-rewards.js:77` |
| 73 | Rewards | {title} already unlocked | {title} = `it.title` | Mini | - | `screens/screen-rewards.js:112` |
| 74 | Rewards | Requires {lockText} {lockLevel} | {lockText} = `lockText(it)[1]`<br>{lockLevel} = `lockLevel(it)` | Mini | - | `screens/screen-rewards.js:113` |
| 75 | Rewards | Not enough R points, need {price} more | {price} = `fmt(price - have)` | Mini | ! | `screens/screen-rewards.js:125` |
| 76 | Rewards | Unlocked {title} for {price} R | {title} = `it.title`<br>{price} = `fmt(price)` | Mini | - | `screens/screen-rewards.js:141` |
| 77 | Store | {name} already owned | {name} = `item.name` | Mini | - | `screens/screen-store.js:487` |
| 78 | Store | {name} stack is full | {name} = `item.name` | Mini | - | `screens/screen-store.js:488` |
| 79 | Store | Not enough {Cash or R points}, need {price} more | {price} = `fmt(price - balance)` | Mini | ! | `screens/screen-store.js:530` |
| 80 | Store | +{grantsCash} Cash added<br>Bought {name} for {price} {Cash or R} | 2 forms, picked by `item.grantsCash`<br>{grantsCash} = `fmt(item.grantsCash)`<br>{name} = `item.name`<br>{price} = `fmt(price)` | Mini | - | `screens/screen-store.js:555` |
| 81 | Store | {name} already unlocked | {name} = `item.name` | Mini | - | `screens/screen-store.js:563` |
| 82 | Store | Requires {lockText} {need} | {lockText} = `lockText(item)[1]`<br>{need} = `need` | Mini | - | `screens/screen-store.js:565` |
| 83 | Store | Not enough R points, need {price} more | {price} = `fmt(price - rPoints)` | Mini | ! | `screens/screen-store.js:576` |
| 84 | Store | Unlocked {name} for {price} R | {name} = `item.name`<br>{price} = `fmt(price)` | Mini | - | `screens/screen-store.js:593` |
| 85 | Store | +{grantsCash} MTX Credit added<br>Purchased {name} | 2 forms, picked by `item.grantsCash`<br>{grantsCash} = `fmt(item.grantsCash)`<br>{name} = `item.name` | Mini | - | `screens/screen-store.js:615` |
| 86 | Profile | {name} is locked | {name} = `o.name` | Mini | - | `screens/screen-profile-content.js:300` |
| 87 | Profile layout | Layout saved | - | Mini | - | `screens/screen-profile-layout.js:331` |
| 88 | Profile layout | Not enough space there | - | Mini | ! | `screens/screen-profile-layout.js:333` |
| 89 | Profile layout | Not enough space here | - | Mini | ! | `screens/screen-profile-layout.js:344` |
| 90 | Profile layout | Already the default layout | - | Mini | - | `screens/screen-profile-layout.js:393` |
| 91 | Profile layout | {label} settings are not in this prototype yet | {label} = `MANAGE()[mgRow].label` | Mini | - | `screens/screen-profile-layout.js:420, 476` |
| 92 | Friends | {friendName} profile | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:97` |
| 93 | Friends | {friendName} - platform profile (system overlay) | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:98` |
| 94 | Friends | Lobby invite sent to {friendName} | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:99` |
| 95 | Friends | Spectate {friendName} not in this prototype | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:100` |
| 96 | Friends | {friendName} reported thanks | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:101` |
| 97 | Friends | Friend request sent to {friendName} | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:102` |
| 98 | Friends | Request to {friendName} cancelled | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:103` |
| 99 | Friends | {friendName} removed from friends | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:104` |
| 100 | Friends | {friendName} blocked | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:105` |
| 101 | Friends | {friendName} is now your friend | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:106` |
| 102 | Friends | Request from {friendName} declined | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:107` |
| 103 | Friends | {friendName} unblocked | {friendName} = `f.n` | Mini | - | `screens/screen-friends.js:108` |
| 104 | Friends | Search not in this prototype | - | Mini | - | `screens/screen-friends.js:182` |
| 105 | Friends | Invite platform friends - system overlay, not in this prototype | - | Mini | - | `screens/screen-friends.js:183` |
| 106 | Custom Lobby | Hold {KEYNAME} to {verb} | {KEYNAME} = `KEYNAME(ctx.key)`<br>{verb} = `ctx.verb` | Log only | - | `screens/screen-lobby.js:321` |
| 107 | Custom Lobby | {playerName} joined the lobby | {playerName} = `OPP.name` | Mini | - | `screens/screen-lobby.js:338` |
| 108 | Custom Lobby | Loadout saved | - | Mini | - | `screens/screen-lobby.js:531` |
| 109 | Custom Lobby | No {title} preset yet create it in Character Customization | {title} = `p.title` | Mini | ! | `screens/screen-lobby.js:551` |
| 110 | Custom Lobby | {title} preset selected | {title} = `p.title` | Mini | - | `screens/screen-lobby.js:552` |
| 111 | Custom Lobby | {playerName} is now the host | {playerName} = `OPP.name` | Mini | - | `screens/screen-lobby.js:580` |
| 112 | Custom Lobby | {playerName} is starting the match | {playerName} = `OPP.name` | Mini | - | `screens/screen-lobby.js:628` |
| 113 | Custom Lobby | No actions here | - | Mini | ! | `screens/screen-lobby.js:631` |
| 114 | Custom Lobby | Switch to a corner to fight | - | Mini | - | `screens/screen-lobby.js:634` |
| 115 | Custom Lobby | No style preset yet create one in Character Customization | - | Mini | ! | `screens/screen-lobby.js:636` |
| 116 | Custom Lobby | Lobby list refreshed | - | Mini | - | `screens/screen-lobby.js:645` |
| 117 | Tournament | Seat at least 2 fighters | - | Mini | - | `screens/screen-tournament.js:48` |
| 118 | Tournament | You are in the bracket<br>You are watching as host | 2 forms, picked by `fights` | Mini | - | `screens/screen-tournament.js:90` |
| 119 | Tournament | {simName} started | {simName} = `simName(S.sim.r)` | Mini | - | `screens/screen-tournament.js:97` |
| 120 | Tournament | Hold to continue | - | Log only | - | `screens/screen-tournament.js:105` |
| 121 | Tournament | {playerName} advances (bye) | {playerName} = `P[byes[0] % 16]` | Mini | - | `screens/screen-tournament.js:145` |
| 122 | Tournament | Create ticket bought | - | Mini | - | `screens/screen-tournament.js:298` |
| 123 | Tournament | DEV next step | - | Mini | - | `screens/screen-tournament.js:307` |
| 124 | Tournament | {Start time changed or Tournament opened} {whenText} | {whenText} = `whenText(S.time)` | Mini | - | `screens/screen-tournament.js:347` |
| 125 | Tournament | {entrantName} profile not in this prototype | {entrantName} = `e.n` | Mini | - | `screens/screen-tournament.js:359` |
| 126 | Tournament | X removes this fighter<br>Pick a player in Entrants first | 2 forms, picked by `S.seat[S.pick]` | Mini | - | `screens/screen-tournament.js:371` |
| 127 | Tournament | {fighterName} → slot {slot} | {fighterName} = `S.carry.n`<br>{slot} = `S.pick + 1` | Mini | - | `screens/screen-tournament.js:372` |
| 128 | Tournament | {fighterName} back to Entrants | {fighterName} = `prev.n` | Mini | - | `screens/screen-tournament.js:372` |
| 129 | Tournament | Removed from slot {slot} | {slot} = `S.pick + 1` | Mini | - | `screens/screen-tournament.js:373` |
| 130 | Tournament | Seeds shuffled, seated from slot 1 | - | Mini | - | `screens/screen-tournament.js:374` |
| 131 | Tournament | Replay {fighterA} vs {fighterB} | {fighterA} = `m.a.n`<br>{fighterB} = `m.b.n` | Mini | - | `screens/screen-tournament.js:381` |
| 132 | Tournament | Bracket paused | - | Mini | - | `screens/screen-tournament.js:382` |
| 133 | Tournament | Watching SX.MTX vs Rafael Costa | - | Mini | - | `screens/screen-tournament.js:383` |
| 134 | Tournament | Next stream | - | Mini | - | `screens/screen-tournament.js:385` |
| 135 | Tournament | Prize paid R 6,000 | - | Mini | - | `screens/screen-tournament.js:387` |
| 136 | Tournament | Filter applied | - | Mini | - | `screens/screen-tournament.js:398` |
| 137 | Tournament | Style not in this prototype | - | Mini | - | `screens/screen-tournament.js:400` |
| 138 | Tournament | Replays not in this prototype | - | Mini | - | `screens/screen-tournament.js:403` |
| 139 | Leaderboard | Season ends in {timeLeft} | {timeLeft} = `shown` | Mini | - | `screens/screen-leaderboard.js:242` |
| 140 | Leaderboard | {name} fighter profile is not in this prototype | {name} = `name` | Mini | - | `screens/screen-leaderboard.js:298` |

## Dev tool toasts (51)

From Dev panel settings and dev tools. They also show as Mini on screen.

| # | Screen | Text | Parameters | On screen | Icon | Source |
|---|---|---|---|---|---|---|
| 1 | Management | Dev: {name} is now {Inactive or Active} | {name} = `currentSponsor.name` | Mini | - | `screens/screen-manager.js:946` |
| 2 | Management | Dev: {hired or signed} {name} (Tier {tier}) | {name} = `c.name`<br>{tier} = `c.tier` | Mini | - | `screens/screen-manager.js:965` |
| 3 | Management | Dev: {name} unlocked in the Collection | {name} = `c.name` | Mini | - | `screens/screen-manager.js:973` |
| 4 | Management | Dev: all managers and sponsors unlocked | - | Mini | - | `screens/screen-manager.js:980` |
| 5 | Dev tools | HUD & Tools hidden (Press H to restore)<br>HUD & Tools restored | 2 forms, picked by `uiHidden` | Mini | - | `app.js:360` |
| 6 | Dev tools | Lobby video: {on or off} | - | Mini | - | `app.js:856` |
| 7 | Dev tools | Random standby values: {on or off} - next match | - | Mini | - | `app.js:862` |
| 8 | Dev tools | Lobby video position reset | - | Mini | - | `app.js:874` |
| 9 | Dev tools | Mastery unlock: {modal confirm or hold} | - | Mini | - | `app.js:882` |
| 10 | Dev tools | Equipped tag: {edge} | {edge} = `({ edge: "edge label", none: "none" })[equipTagSel.value] \|\| "flag"` | Mini | - | `app.js:894` |
| 11 | Dev tools | Skill video: {side panel or popup} | - | Mini | - | `app.js:904` |
| 12 | Dev tools | Tree glow: {on or off} | - | Mini | - | `app.js:916` |
| 13 | Dev tools | Tree VFX {vfxName}: {on or off} | {vfxName} = `k` | Mini | - | `app.js:924` |
| 14 | Dev tools | Rumble: {on or off} | - | Mini | - | `app.js:940` |
| 15 | Dev tools | Unlock rule: {all parents or any parent}{- {removed} skills refunded?} | {removed} = `removed` | Mini | - | `app.js:957` |
| 16 | Dev tools | Ratio {value} | {value} = `e.target.value` | Mini | - | `app.js:962` |
| 17 | Dev tools | Skip locked: {on or off} | - | Mini | - | `app.js:977` |
| 18 | Dev tools | Locked rewards: {shown or hidden} | - | Mini | ! | `app.js:987` |
| 19 | Dev tools | Edit mode: click any text to change it<br>Edit mode off | 2 forms, picked by `editing` | Mini | - | `app.js:1001` |
| 20 | Dev tools | Select at least 2 elements to group (Ctrl+G) | - | Mini | ! | `app.js:1356` |
| 21 | Dev tools | Grouped {length} items | {length} = `items.length` | Mini | - | `app.js:1400` |
| 22 | Dev tools | Ungrouped selected group(s) | - | Mini | - | `app.js:1432` |
| 23 | Dev tools | No groups in current selection | - | Mini | ! | `app.js:1435` |
| 24 | Dev tools | All custom wires cleared | - | Mini | - | `app.js:1467` |
| 25 | Dev tools | Reset to default: {sourceId} ({dir}) | {sourceId} = `sourceId`<br>{dir} = `dir` | Mini | - | `app.js:1548` |
| 26 | Dev tools | Set position: ({x}px, {y}px) | {x} = `x`<br>{y} = `y` | Mini | - | `app.js:1683` |
| 27 | Dev tools | Anchor changed: {anchor_names} | {anchor_names} = `ANCHOR_NAMES[newAnchor]` | Mini | - | `app.js:1719` |
| 28 | Dev tools | Pin target: {Screen / Stage or Safe Area} | - | Mini | - | `app.js:1739` |
| 29 | Dev tools | Reset elements to default position | - | Mini | - | `app.js:1789` |
| 30 | Dev tools | Connected: {sId} ({wireDir}) ➔ {tId} | {sId} = `sId`<br>{wireDir} = `wireDir`<br>{tId} = `tId` | Mini | - | `app.js:2002` |
| 31 | Dev tools | Position saved | - | Mini | - | `app.js:2025` |
| 32 | Dev tools | No layout adjustments to export | - | Mini | ! | `app.js:2031` |
| 33 | Dev tools | Exported & copied {count} element positions | {count} = `count` | Mini | - | `app.js:2041` |
| 34 | Dev tools | Selections reset - manager, sponsor & Day 1 | - | Mini | - | `app.js:2049` |
| 35 | Dev tools | Layout & selections reset | - | Mini | - | `app.js:2067` |
| 36 | Dev tools | All layout overrides, custom wires & groups reset | - | Mini | - | `app.js:2092` |
| 37 | Dev tools | Layout editor on: drag or right-click to set X, Y<br>Layout editor off | 2 forms, picked by `layoutEditing` | Mini | - | `app.js:2099` |
| 38 | Dev tools | Constraint pins visible<br>Constraint pins hidden | 2 forms, picked by `e.target.checked` | Mini | - | `app.js:2152` |
| 39 | Dev tools | Safe Area: Fluid (Expands on 21:9)<br>Safe Area: Fixed 1920 (Centered) | 2 forms, picked by `e.target.value === "fluid"` | Mini | - | `app.js:2157` |
| 40 | Dev: pad learn | Plug in the pad and press any button first | - | Mini | - | `components/pad-learn.js:76` |
| 41 | Dev: pad learn | Pad learned: it now works like a controller | - | Mini | - | `components/pad-learn.js:83` |
| 42 | Dev: pad learn | Pad map reset | - | Mini | - | `components/pad-learn.js:133` |
| 43 | Dev: Ribbon VFX | Ribbon VFX: defaults | - | Mini | - | `dev-silk.js:61` |
| 44 | Dev: Ribbon VFX | Skill tree look: {new}<br>WebGL not available: Old look | 2 forms, picked by `ok`<br>{new} = `{ new: "New Astral Silk", mix: "Old + Astral", oldplus: "Old A+" }[val…` | Mini | - | `dev-silk.js:87` |
| 45 | Dev: Ribbon VFX | Ribbon VFX stopped (WebGL): Old look | - | Mini | - | `dev-silk.js:90` |
| 46 | Dev: Style Presets | Style: {textContent} | {textContent} = `sel.selectedOptions[0]?.textContent \|\| sel.value` | Mini | - | `style-dev.js:133` |
| 47 | Dev: Style Presets | {copy} copied to all styles | {copy} = `b.dataset.copy` | Mini | - | `style-dev.js:171` |
| 48 | Dev: Style Presets | {reset} back to preset | {reset} = `b.dataset.reset` | Mini | - | `style-dev.js:172` |
| 49 | Dev: Style Presets | Styles JSON copied - paste into style-presets.js | - | Mini | - | `style-dev.js:176` |
| 50 | Dev: Style Presets | Styles JSON in console | - | Mini | - | `style-dev.js:176` |
| 51 | Dev: Style Presets | All styles back to style-presets.js | - | Mini | - | `style-dev.js:178` |

Not listed: `dev-comments.js` has its own comment toast (not this component). Pass-throughs (`toast(v)`, `toast(d.toast)`) show the data-toast texts listed above.
