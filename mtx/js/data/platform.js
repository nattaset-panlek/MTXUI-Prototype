/* Platform preset: PC / Console (Dev > Input > Platform). Which features exist on which build.
   Separate from the glyph device (app.js setDevice: kb / xbox / ps): the platform says what exists, glyphs say which buttons to draw.
   Console also never draws keyboard glyphs (app.js maps kb -> the last pad, Xbox by default).

   Markup:   <a data-platform-only="pc">        hidden on Console by CSS (base.css "Platform preset"); [data-nav] skips it (offsetParent)
             <a data-platform-only="console">   hidden on PC
   Runtime:  MTX_PLATFORM.get()                 "pc" | "console"
             MTX_PLATFORM.set("console")        saves mtx.platform, sets body[data-platform], fires "mtx:platform" on document
             MTX_PLATFORM.has(x)                x = a FEATURES id, "pc" / "console", or an object with .only / .platform; unknown = true
             MTX_PLATFORM.filter(list, f?)      keeps the items that exist here (f(item) gives what to test; default the item)
             MTX_PLATFORM.text(key)             the wording for this platform (WORDING)
             MTX_PLATFORM.onChange(fn)          fn(platform) after each change
   Hint bars: a hint value { label, only: "pc" } is left out on Console (components/hint-bar.js). */
(function () {
  //#region [Data] feature list: id -> which platform has it. Edit here; the screens read it by id.
  const FEATURES = {
    // PC only
    exitGame:        { only: "pc", label: "Options: Exit game", where: "screen-options.js" },
    introQuit:       { only: "pc", label: "Intro / Login: B Quit hint", where: "app.js intro, screen-login.js" },
    loginStoreSso:   { only: "pc", label: "Login: Steam / Epic buttons + or line", where: "screen-login.js" },
    inputDevice:     { only: "pc", label: "Settings > Controls: Device (Controller / Mouse and Keyboard)", where: "screen-settings.js" },
    keyBindings:     { only: "pc", label: "Settings > Controls: Keyboard Bindings", where: "screen-settings.js" },
    mouseSens:       { only: "pc", label: "Settings > Controls: Mouse Sensitivity", where: "screen-settings.js" },
    iconStyle:       { only: "pc", label: "Settings > Controls: Button Icon Style", where: "screen-settings.js" },
    displayMode:     { only: "pc", label: "Settings > Graphics: Display Mode", where: "screen-settings.js" },
    resolution:      { only: "pc", label: "Settings > Graphics: Resolution", where: "screen-settings.js" },
    vsync:           { only: "pc", label: "Settings > Graphics: VSync", where: "screen-settings.js" },
    frameLimit:      { only: "pc", label: "Settings > Graphics: Frame Rate Limit", where: "screen-settings.js" },
    renderScale:     { only: "pc", label: "Settings > Graphics: Render Scale", where: "screen-settings.js" },
    qualityGroup:    { only: "pc", label: "Settings > Graphics: Quality group (Overall, Texture, Shadow, Effects, Crowd, Post, AA)", where: "screen-settings.js" },
    // Console only
    dynamicRes:      { only: "console", label: "Settings > Graphics: Dynamic Resolution", where: "screen-settings.js" },
    platformProfile: { only: "console", label: "Friends: View platform profile (gamercard)", where: "screen-friends.js" },
    platformInvite:  { only: "console", label: "Friends: Invite platform friends", where: "screen-friends.js" },
  };
  // Same place, different words
  const WORDING = {
    introPress:   { pc: "Press  any key to start", console: "Press  any button to start" },
    pointsPay:    { pc: "Pay with Steam", console: "Pay with platform store" },
    pointsBuyMsg: { pc: "Paid through Steam (prototype: no real payment)", console: "Paid through your platform store (prototype: no real payment)" },
  };
  // PC preset only: hints hidden from the hint bar (user 2026-12-04, docs/pc-hintbar-hide.md). Console shows every hint.
  // hint set id (data/hints.js) -> { key: true (always) | [labels] (only while the hint reads one of them) }.
  // To undo: delete the entry (or this whole list). Nothing on the screens has to change.
  const PC_HIDE = {
    "customize.character": { rs: true },                // Customize Character: Rotate is a controller hint (mouse drags the fighter) (user 2026-12-11)
    "loadout.customize":   { rs: true },                // Profile - Customize: same
    "main":        { a: true },                         // Main menu (after a character is picked): Space Confirm
    "career":      { a: true },                         // Ultimate Fight: Space Confirm
    "mastery":     { a: true },                         // Mode / Style hub (Attributes, Mastery, Reward, Quest cards): Space Confirm
    "attributes":  { "dl+dr": true },                   // Attributes: A/D Adjust
    "rewards":     { a: true },                         // Rewards page: Space Unlock
    "store":       { a: true },                         // Store (Buy), its Rewards tab (Unlock) and MTX Credit tab (Purchase)
    "quests":      { a: true },                         // Quests: Space Track
    "tactical":    { a: ["Choose", "Choose style"] },   // Change Style window: Space Choose style (Hold to enter / select stays)
    "collection":  { a: true },                         // Collection: Space Flip
    "leaderboard.personal": { a: true },                // Leaderboard, Personal tab: Profile
    "loadout.inventory": { a: true },
    "loadout.profile.edit": { a: true },                // Profile Edit Layout: Space Select (a click opens the picker)
    "loadout.profile.picker": { a: true },              // Profile content picker: Space Place (a click places)                    // Tactical Loadout, Inventory tab: Space Select (a click picks the item)
  };
  //#endregion

  //#region [State]
  const KEY = "mtx.platform", LIST = ["pc", "console"];
  let cur = "pc";
  try { const v = localStorage.getItem(KEY); if (LIST.includes(v)) cur = v; } catch (e) {}
  const subs = [];
  //#endregion

  //#region [API]
  function apply() { if (document.body) document.body.dataset.platform = cur; }
  function onOf(x) {
    if (x == null) return null;
    if (typeof x === "string") return LIST.includes(x) ? x : (FEATURES[x]?.only ?? null);
    return x.only ?? x.platform ?? null;
  }
  const has = x => { const o = onOf(x); return !o || o === cur; };
  function set(p) {
    if (!LIST.includes(p) || p === cur) return;
    cur = p; apply();
    try { localStorage.setItem(KEY, p); } catch (e) {}
    subs.forEach(fn => { try { fn(cur); } catch (e) { console.error(e); } });
    document.dispatchEvent(new CustomEvent("mtx:platform", { detail: cur }));
  }
  window.MTX_PLATFORM = {
    FEATURES, WORDING, get: () => cur, is: p => p === cur, set, has,
    filter: (list, f = x => x) => (list || []).filter(it => has(f(it))),
    text: k => WORDING[k]?.[cur] ?? "",
    onChange: fn => { subs.push(fn); },
    PC_HIDE,
    // true when PC_HIDE lists this hint (whatever the platform: CSS body[data-platform="pc"] hides it)
    pcHidden: (set, key, label) => { const r = PC_HIDE[set]?.[key]; return r === true || (Array.isArray(r) && r.includes(label)); },
  };
  apply();
  //#endregion

  //#region [Dev select] Dev > Input > Platform (#platform)
  function bindDev() {
    const sel = document.getElementById("platform"); if (!sel || sel.dataset.bound) return;
    sel.dataset.bound = "1"; sel.value = cur;
    sel.addEventListener("change", () => { set(sel.value); window.MTX?.api?.toast?.(`Platform: ${cur === "pc" ? "PC" : "Console"}`); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { apply(); bindDev(); });
  else bindDev();
  //#endregion
})();
