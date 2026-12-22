/* Hint bars of every screen, as data. One entry = one hint bar (or one state of it).
   Edit a label here and every place that uses the id follows. The table docs/HINTS.md is built from this file
   (node tools/build-hints-doc.mjs). Order on screen always follows docs/HINT-BAR-ORDER.md, whatever the order here.

   id: { screen, state, keys, note }
     keys   { key: label }  label = text or { label, off, only, attrs }
            only = "pc" | "console" | a MTX_PLATFORM feature id (data/platform.js): left out on the other platform
     note   what the code changes at run time (labels in [brackets] are set by the screen, the text here is the default)

   Use:  static   <nav class="hint-bar" data-hints="store"></nav>         (index.html, filled at startup)
                  <a data-nav data-focus-hints="main.modeCard">           (joins the bar while this item is focused)
         runtime  MTX_UI.hintBar("friends.browse", { cls })               MTX_UI.hintItems("dialog")
                  MTX_UI.hintBar("settings", { patch: { a: "Toggle" } })  patch: add / change keys, null = drop a key
   Every bar built from an id gets data-hint-set="<id>"; MTX_UI.hintAudit() lists the bars on screen and their ids. */
window.MTX_HINTS = {
  //#region Before the game
  "intro":              { screen: "Intro", keys: { b: { label: "Quit", only: "introQuit" } } },
  "login.login":        { screen: "Login", state: "Login", keys: { b: { label: "Quit", only: "introQuit" }, a: "Select" } },
  "login.signup":       { screen: "Login", state: "Sign up", keys: { b: "Back", a: "Select" } },
  "charselect.empty":   { screen: "Character Select", state: "Empty slot", keys: { b: "Exit", "lt+rt": "Character" } },
  "charselect.filled":  { screen: "Character Select", state: "Character in slot", keys: { b: "Exit", x: "Remove", "lt+rt": "Character" }, note: "keyboard shows I for Remove" },
  //#endregion

  //#region Main / Career
  "main":               { screen: "Main Menu", keys: { b: "Back", a: "Confirm" } },
  "main.eventCard":     { screen: "Main Menu", state: "Event card focused (joins the bar)", keys: { "lt+rt": "Event" } },
  "main.modeCard":      { screen: "Main Menu", state: "Mode card focused (joins the bar)", keys: { "lt+rt": "Mode" } },
  "career":             { screen: "Ultimate Fight", keys: { b: "Back", a: "Confirm" } },
  "career.eventCard":   { screen: "Ultimate Fight", state: "Event card focused (joins the bar)", keys: { "lt+rt": "Event" } },
  "career.modeCard":    { screen: "Ultimate Fight", state: "Mode card focused (joins the bar)", keys: { "lt+rt": "Mode" } },
  "modeCard.finding":   { screen: "Mode card", state: "Finding a match", keys: { "b+a": "Cancel match find" } },
  //#endregion

  //#region Fighter
  "mastery":            { screen: "Mastery", keys: { b: "Back", a: "Confirm", ls: "Move" } },
  "tactical":           { screen: "Tactical Style", keys: { b: "Back", a: "Choose", ls: "Move" } },
  "skilltree":          { screen: "Skill tree", keys: { b: "Back", "lt+rt": "Level", ls: "Move" } },   // no "A Details" (user 2026-12-04); A still opens the card
  "attributes":         { screen: "Attributes", keys: { b: "Back", y: "Details", "dl+dr": "Adjust" } },
  "quests":             { screen: "Quests", keys: { b: "Back", a: "Track", ls: "Move" } },
  //#endregion

  //#region Store
  "store":              { screen: "Store", keys: { b: "Back", a: "Buy", ls: "Move" }, note: "A label follows the tab: Buy / Unlock (Rewards) / Purchase (MTX Credit)" },
  "pack":               { screen: "Pack", keys: { b: "Back", a: "Buy", ls: "Move" } },
  "rewards":            { screen: "Rewards", keys: { b: "Back", a: "Unlock", ls: "Move" } },
  //#endregion

  //#region Management / Simulate day
  "management":         { screen: "Management", keys: { b: "Back", ls: "Move" } },
  "management.socialCard": { screen: "Management", state: "Social card focused (joins the bar)", keys: { a: "View Social" } },
  "management.flip":    { screen: "Management", state: "Key under the focused card", keys: { y: "Flip" } },
  "collection":         { screen: "Collection", keys: { b: "Back", a: "Flip", y: "Compare", ls: "Move" } },
  "collection.evt":     { screen: "Collection", state: "Random Event tab", keys: { b: "Back", ls: "Move" } },   // A Open comes from the pack focus hint
  "collection.compare": { screen: "Collection", state: "Compare", keys: { b: "Back", a: "Flip" } },
  "collection.group":   { screen: "Collection", state: "Random Event pack", keys: { b: "Back", y: "Flip", "dl+dr": "Cards" } },
  "event.interview":    { screen: "Interview event", keys: { a: "Answer (Hold)" } },   // Y Details off for now (user 2026-12-03)
  "event.random":       { screen: "Random event", keys: { a: "Answer (Hold)" } },   // Y Details off for now (user 2026-12-03)
  "event.socialPost":   { screen: "Social post event", keys: { a: "Answer (Hold)" } },   // Y Details off for now (user 2026-12-03)
  "event.compare":      { screen: "Event details", keys: { b: "Close", "dl+dr": "Other cards" } },
  "event.result":       { screen: "Simulate Day Result", keys: { a: "Continue" } },
  "event.resultPlaying": { screen: "Simulate Day Result", state: "Playing", keys: { a: "Skip" } },
  "offer":              { screen: "Offer page", keys: { b: "Decline", a: "Choose (Hold)" } },   // A moved here from under the card (user 2026-12-22)
  "offer.empty":        { screen: "Offer page", state: "No offer", keys: { b: "Continue" } },
  "offer.card":         { screen: "Offer page", state: "Keys under the selected card", keys: { y: "Flip" } },
  "media":              { screen: "Social media", keys: { b: "Back", ls: "Scroll" } },
  //#endregion

  //#region Records
  "leaderboard.personal": { screen: "Leaderboard", state: "Personal tab (first tab)", keys: { b: "Back", a: "Profile", "lt+rt": "Tabs", ls: "Move" } },
  "leaderboard":        { screen: "Leaderboard", state: "Top Rank / Friends tabs", keys: { b: "Back", a: "Profile", "lt+rt": "Tabs", ls: "Move" } },
  "history":            { screen: "Match History", keys: { b: "Back", a: "Select", ls: "Move" } },   // Q / E tabs: glyphs on the tab row only (user 2026-12-22)
  "matchdetail":        { screen: "Match Detail", keys: { b: "Back", "lt+rt": "Page", "zl+zr": "Round" } },
  "matchResult":        { screen: "Match Result", keys: { b: "Back", a: "Skip" }, note: "components/match-result.js: Space / A = Skip, then Next / Continue when a page is done; Esc / B = Back, only while the page before is Fighter Progression or later (user 2026-12-21: no tabs, no Q / E)" },
  //#endregion

  //#region Overlays
  "options":            { screen: "Options", keys: { b: "Back", a: "Select", ls: "Move", menu: "Close", view: "Friends" }, note: "before login: no Friends" },
  "settings":           { screen: "Settings", keys: { b: "Back", y: "Restore", menu: "Save" }, note: "A / Left Right follow the focused row (Toggle, Change, Adjust, Open); Start shows Saved (off) when nothing changed" },
  "friends.browse":     { screen: "Friends", state: "Browse", keys: { b: "Back", a: "Select", x: { label: "Invite platform friends", only: "platformInvite" }, y: "Search", view: "Close" } },
  "friends.selected":   { screen: "Friends", state: "Player selected", keys: { b: "Deselect", a: "Confirm", ls: "Choose", view: "Close" } },
  "vk.text":            { screen: "Visual keyboard", state: "Text", keys: { b: "Cancel", a: "Select", x: "Delete", y: "Space", lb: "Shift", menu: "Done" } },
  "vk.pin":             { screen: "Visual keyboard", state: "PIN", keys: { b: "Cancel", a: "Select", x: "Delete", y: "Show PIN", menu: "Done" }, note: "Y [Show PIN / Hide PIN]" },
  "dialog":             { screen: "Dialog", keys: { b: "Cancel", a: "Confirm" }, note: "built from the dialog's own buttons (dialog.js open: primary / secondary)" },
  "spotlight":          { screen: "Spotlight", keys: { b: "Close", "lb+rb": "Slide" }, note: "built in spotlight.js: B [closeHint], LB RB only with more than one slide, A [cta] when ctaInHints" },
  //#endregion

  //#region Loadout
  "loadout.hub":        { screen: "Loadout", state: "Hub", keys: { b: "Close", a: { label: "Select", off: true }, y: "History", x: { label: "Edit", off: true }, menu: "Options", view: "Friends" }, note: "built in screen-loadout.js (Figma order, not the standard sort)" },
  "loadout.profile":    { screen: "Loadout", state: "Profile tab", keys: { b: "Close", a: { label: "Select", off: true }, y: "History", x: "Edit Profile", menu: "Options", view: "Friends" }, note: "built in screen-profile-layout.js (Figma 1184:127234)" },
  "loadout.profile.choose": { screen: "Loadout", state: "Edit Profile menu", keys: { b: "Back", a: "Select" }, note: "screen-profile-layout.js: Layout or Manage content (look of Figma Encounter 1094:94387)" },
  "loadout.profile.content": { screen: "Loadout", state: "Manage content tabs", keys: { b: "Back", a: "Pin / Place / Use / Edit", y: "Owned only", "lb+rb": "Tab" }, note: "screen-profile-content.js (Figma section 1188:165074): Name card, Achievements, Belts, Walkout, Background, Stickers" },
  "loadout.profile.menu": { screen: "Loadout", state: "Profile slot actions", keys: { b: "Back", a: "Select" }, note: "screen-profile-layout.js: Change content, Move, Manage content, Remove (MTX / Player Actions rows)" },
  "loadout.profile.move": { screen: "Loadout", state: "Profile move slot", keys: { b: "Cancel", a: "Place", dall: "Move" }, note: "screen-profile-layout.js: held element follows focus / mouse, preview in real size, red = no space" },
  "loadout.profile.edit": { screen: "Loadout", state: "Profile Edit Layout", keys: { b: "Cancel", a: "Select", x: "Remove", y: "Reset", rs: "Save" }, note: "screen-profile-layout.js; pad Save = view (Figma 1184:127747)" },
  "loadout.profile.picker": { screen: "Loadout", state: "Profile slot picker", keys: { b: "Back", a: "Pick / Move", dlr: "Browse" }, note: "screen-profile-layout.js (Figma 1184:132995, Swap 1184:133924). A reads Swap on content already shown in another slot." },
  "loadout.page":       { screen: "Loadout", state: "Second page", keys: { b: "Close", a: { label: "Select", off: true }, menu: "Options", view: "Friends" }, note: "built in screen-loadout.js" },
  "loadout.inventory":  { screen: "Loadout", state: "Inventory", keys: { b: "Close", a: "Select", y: { label: "Info", off: true }, x: { label: "Filter", off: true }, "lb+rb": "Category", rs: { label: "Level", off: true }, menu: "Options", view: "Friends" }, note: "built in screen-loadout-inventory.js (Figma 787:77133 order): B Back in the detail panel, Y / X / RS not built yet (greyed), no LB RB with the mouse" },
  "loadout.customize":  { screen: "Loadout", state: "Customize tab", keys: { b: "Close", a: "Equip", x: "Reset", menu: "Options", view: "Friends", rs: "Rotate" }, note: "built in screen-customize-redesign.js (Figma 1296:158002): Gloves / Shorts / Prajied / Mongkol / Ankle / Hairstyle / Facial Hair / Tattoos (Hairstyle + Facial Hair moved from Customize Character 2026-12-15, Color row like the Tattoo Area row); Rotate = mouse drag / R-stick" },
  "loadout.customize.color": { screen: "Loadout", state: "Customize tab, colour picker", keys: { b: "Back", menu: "Options" }, note: "no A Select on the bar (user 2026-12-22). screen-customize-redesign.js (user 2026-12-21, Figma Head - Skin 1297:193113): Hairstyle / Facial Hair Color row, A opens the colour slots, A picks and goes back, B backs out unchanged" },
  "customize.character": { screen: "Customize Character", state: "Preset / Head / Body", keys: { b: "Back", rs: "Rotate" }, note: "built in screen-customize-redesign.js (Figma 1297:192495 ...): Z C Section works on Head, not shown; Rotate = mouse drag / R-stick / R 45 deg, hint on controller only (PC_HIDE); A Select, Q E Tab and X Reset work, not shown; no Randomize (user 2026-12-11)" },
  "loadout.grid":       { screen: "Loadout", state: "Card grid", keys: { b: "Cancel", a: "Equip", dall: "Move", "lt+rt": "Level", y: "Video", menu: "Options", view: "Friends" }, note: "built in screen-loadout.js: Perk = LT RT Level; Moves = LT RT Tier (family) + Y Video / Hide video" },
  "loadout.group":      { screen: "Loadout", state: "Group", keys: { b: "Close", dall: "Move", rs: "Save", menu: "Options", view: "Friends" }, note: "built in screen-loadout.js: A Locked (off) on a locked style, Save off when nothing changed, + Style / Tab keys" },
  "loadout.slots":      { screen: "Loadout", state: "Slots", keys: { b: "Back", dall: "Move", x: "Remove", rs: "Save", menu: "Options", view: "Friends" }, note: "built in screen-loadout.js: keyboard adds 1-4 Slot. No A Select, no Z / C Style on the bar (user 2026-12-22): A still works, the style keys sit on the slice row" },
  //#endregion

  //#region Create Lobby
  "lobby.browse":       { screen: "Lobby", state: "Lobby list", keys: { b: "Back", a: "Join", y: "Create", lb: "Refresh", rb: "Find" } },
  "lobby.room":         { screen: "Lobby", state: "Room (player)", keys: { b: "Leave", a: "Actions" }, note: "A follows the focus (user 2026-12-21): your own card A = Ready up (shown on the card, not in the bar); another seat / slot A = Actions if it has any; no X; no Y Preset; private room adds LB PIN" },
  "lobby.room.host":    { screen: "Lobby", state: "Room (host)", keys: { b: "Leave", a: "Actions", rb: "Edit" }, note: "same as lobby.room, + RB Edit" },
  "lobby.room.spec":    { screen: "Lobby", state: "Room (observer or spectator)", keys: { b: "Leave", a: "Actions" }, note: "no Ready; host adds RB Edit" },
  "lobby.room.ready":   { screen: "Lobby", state: "Room (you are ready)", keys: { a: "Unready" }, note: "host with both ready: hold Y (pad) or hold Enter (PC keyboard) is the Start CTA, shown only then; B Unready" },
  "lobby.room.menu":    { screen: "Lobby", state: "Room (player menu open)", keys: { b: "Close", a: "Confirm", ls: "Choose" } },
  "lobby.modal":        { screen: "Lobby", state: "Create / edit / PIN modal", keys: { b: "Cancel", a: "Confirm" }, note: "built from the modal's buttons + Up Down Digit (PIN) or Right Keyboard on a text row" },
  "lobby.stats":        { screen: "Lobby", state: "Statistics", keys: { a: "Continue", "lb+rb": "Round" } },
  "lobby.standby":      { screen: "Lobby", state: "Standby (opponent)", keys: { a: "Ready (Hold)", y: "Player detail" }, note: "your own card: no keys" },
  "lobby.detail":       { screen: "Lobby", state: "Player detail", keys: { b: "Back", a: "Save", "lb+rb": "Change style" } },
  //#endregion

  //#region Tournament
  "tournament.hub":     { screen: "Tournament", state: "Hub", keys: { b: "Back", a: "Open", ls: "Move" } },
  "tournament.browse":  { screen: "Tournament", state: "Browse", keys: { b: "Back", a: "Open", x: "Filter", y: "Watch", "lb+rb": "Tabs", ls: "Move" } },
  "tournament.join":    { screen: "Tournament", state: "Join as", keys: { b: "Back", a: "Confirm", "dl+dr": "Fighter / Spectator", ls: "Move" } },
  "tournament.settings": { screen: "Tournament", state: "Settings", keys: { b: "Cancel", "lt+rt": "Column", dlr: "Change", ls: "Move" } },
  "tournament.settings.name": { screen: "Tournament", state: "Settings (name row)", keys: { b: "Cancel", "lt+rt": "Column", dr: "Edit", ls: "Move" } },
  "tournament.wait":    { screen: "Tournament", state: "Waiting room", keys: { b: "Leave", x: "Ready", y: "Style" } },
  "tournament.out":     { screen: "Tournament", state: "Knocked out", keys: { b: "Leave", a: "Bracket" } },
  "tournament.time":    { screen: "Tournament", state: "Time picker", keys: { b: "Back", a: "Open", dud: "Change", dlr: "Field" }, note: "A [Save] when opened from the lobby" },
  "tournament.lobby":   { screen: "Tournament lobby", state: "Entrants", keys: { b: "Back", ls: "Move", a: "Actions", "lb+rb": "Board", menu: "Start (Hold)" } },
  "tournament.lobby.start": { screen: "Tournament lobby", state: "Start button", keys: { b: "Back", ls: "Move", a: "Start (Hold)" } },
  "tournament.lobby.board": { screen: "Tournament lobby", state: "Board", keys: { b: "Back", ls: "Move", x: "Remove", y: "Random seed", "lb+rb": "Entrants", rs: "Edit time", view: "Settings" } },
  "tournament.lobby.carry": { screen: "Tournament lobby", state: "Board (moving a player)", keys: { b: "Cancel", ls: "Move", a: "Place", "lb+rb": "Entrants" } },
  "tournament.lobby.menu":  { screen: "Tournament lobby", state: "Player menu", keys: { b: "Close", ls: "Move", a: "Select" } },
  "tournament.round":       { screen: "Tournament", state: "Round over (owner)", keys: { b: "Back", ls: "Move", a: "Watch replay", menu: "Next round (Hold)", y: "Pause" }, note: "Start [Hold See winner] after the final" },
  "tournament.round.wait":  { screen: "Tournament", state: "Round running (owner)", keys: { b: "Back", y: "Pause" } },
  "tournament.live.owner":  { screen: "Tournament", state: "Live bracket (owner)", keys: { b: "Back", a: "Next round", y: "Pause" } },
  "tournament.live.spect":  { screen: "Tournament", state: "Live bracket (spectator)", keys: { b: "Back", a: "Watch", ls: "Move", "lb+rb": "Streams", y: "Final" } },
  "tournament.payout":  { screen: "Tournament", state: "Payout (round)", keys: { b: "Close", a: "Pay prize" } },
  "tournament.final":   { screen: "Tournament", state: "Payout (final)", keys: { b: "Close", a: "Pay prize", x: "Stats", y: "Replays" } },
  "tournament.won":     { screen: "Tournament", state: "Match won", keys: { a: "Bracket" } },
  "tournament.podium":  { screen: "Tournament", state: "Podium", keys: { b: "Leave", y: "Replays" } },
  "tournament.live.player": { screen: "Tournament", state: "Live bracket (fighter)", keys: { b: "Back", a: "My match", ls: "Move", "lb+rb": "Streams" } },
  //#endregion
};
