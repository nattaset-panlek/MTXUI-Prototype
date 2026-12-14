/* Profile > Edit profile > Manage content: one tabbed screen (2026-12-08).
   Figma eKm2meOcqHG0cFBt4eoWQr, section "Profile Edit Layout - flow" 1188:165074: Name card 1188:121421, Achievements 1188:122567,
   Belts 1188:121994, Walkout 1188:165099, Background 1188:123140, Stickers 1188:123713. Coordinates below = Figma frame px.
   Opened by screen-profile-layout.js: edit menu card "Manage content" -> Name card tab; slot menu row "Manage content" -> tab of
   that block. Tabs: click or LB / RB (keyboard Q / E). B / Esc = back to where it was opened from.
   Grids scroll with the MTX scrollbar; empty slots are placeholders (not focusable). Focus (or mouse hover) drives the detail on
   the right (no card behind it: text on the detail gradient). In use = yellow chip (#f6df2f, dark text).
   Art: mtx/assets/img/profile/manage/ (exported from those frames; backgrounds reuse img/profile/bg-*.webp).
   API: MTX_PROFILE_CONTENT.open(tab, onBack), close(), isOpen(), html(ctx), hints(ctx), handle(a, ctx), click(e, ctx), after(view, ctx), wake() */
(function () {
  //#region [Data]
  const ART = "img/profile/manage/";
  // Name card tab removed (user 2026-12-08): name / AKA are not edited here
  const TABS = [
    { id: "ach", label: "Achievements", w: 317 }, { id: "belts", label: "Belts", w: 163 },
    { id: "walkout", label: "Walkout", w: 224 }, { id: "bg", label: "Background", w: 288 }, { id: "stickers", label: "Stickers", w: 224 }];
  const ACH = [
    ["wai-khru", "Wai Khru", "The entrance sequence is automatically shown the first time the player encounters this fight."],
    ["first-step", "First Step", "Win your first fight in the Campaign."],
    ["clinch-king", "Clinch King", "Land 50 knees from the clinch."],
    ["stadium-climber", "Stadium Climber", "Fight in every stadium of the Bangkok circuit."],
    ["stagger-specialist", "Stagger Specialist", "Stagger opponents 25 times.", 1],
    ["ranked-debut", "Ranked Debut", "Finish your first Ranked fight.", 1],
    ["first-blood", "First Blood, First Lesson", "Lose a fight by cut and come back to win the rematch.", 1],
    ["total-knockout", "Total Knockout", "Win 10 fights by K.O. in Round 1.", 1]
  ].map(([id, name, desc, locked]) => ({ id, name, desc, locked: !!locked, tier: "Bronze tier", img: `${ART}ach-${id}.svg`, rarity: "normal" }));
  const BELTS = [
    // art = Figma "Profile Content / L 200 / Championship belts" 1184:127159 belt-0..4 (user 2026-12-08); old belts + locked ones removed
    ["lumpinee", "Lumpinee Stadium", "legendary"], ["rajadamnern", "Rajadamnern Stadium", "legendary"], ["channel-7", "Channel 7 Stadium", "epic"],
    ["omnoi", "Omnoi Stadium", "rare"], ["isan", "Isan Regional", "standard"]
  ].map(([id, name, rarity, locked]) => ({ id, name, rarity, locked: !!locked, img: `${ART}belt-${id}.png?v=2` }));   // ?v: same file names as the old art, skip the cached copy
  const SONGS = [
    ["sarama", "Ram Muay - Sarama", "Traditional", "2:10", "The classic Ram Muay melody. Pi Java pipe and drums play as you walk to the ring."],
    ["last-bell", "Last Bell", "Drums", "2:24", "Slow temple drums that build up until the bell rings."],
    ["fast-feet", "Fast Feet", "Rock", "1:45", "Loud guitars and a fast beat for a fighter who never stops moving."],
    ["isan-storm", "Isan Storm", "Locked", "2:02", "Win the Isan Regional belt to unlock this song.", 1]
  ].map(([id, name, genre, time, desc, locked]) => ({ id, name, genre, time, desc, locked: !!locked, img: `${ART}song-${id}.${id === "isan-storm" ? "svg" : "png"}` }));
  const BGS = [
    ["street", "Street Fighter", "Graffiti walls, neon signs and motorbikes parked outside. The back streets where you first learned to fight."],
    ["locker", "Locker Room", "Benches, tape and the smell of liniment. The last quiet minutes before the walk out."],
    ["skatepark", "Skatepark", "Concrete ramps under the expressway where the neighbourhood kids train after school."],
    ["korat", "Korat Gym", "Win a fight in Korat to unlock this background.", 1]
  ].map(([id, name, desc, locked]) => ({ id, name, desc, locked: !!locked, img: `img/profile/bg-${id}.webp` }));
  const STICKERS = [
    ["nam-phrik", "Nam Phrik", "rare"], ["southpaw", "Southpaw", "standard"], ["mtx", "MTX", "normal"],
    ["mtx-gold", "MTX Gold", "legendary", 1], ["mtx-night", "MTX Night", "epic", 1], ["mtx-classic", "MTX Classic", "rare", 1]
  ].map(([id, name, rarity, locked]) => ({ id, name, rarity, locked: !!locked, img: `${ART}stk-${id}.${locked ? "svg" : "png"}` }));
  const PIN_MAX = 5, PLACE_MAX = 30;
  //#endregion

  //#region [State]
  // settings of this screen live in the player's profile data (MTX_PLAYER "profileContent"), so the Profile page reads them
  // (background + stickers, name card) and they stay across reloads
  const DEF = { name: "SX.MTX", aka: "Lumpinee Rookie",
    pinned: ["wai-khru", "first-step", "clinch-king", "stadium-climber", null],
    show: ["lumpinee", "rajadamnern", "channel-7", "omnoi", "isan"],   // [middle, 4 around it]
    song: "sarama", bg: "street", placed: {} };                          // placed: sticker id -> { x, y, s, r } on the Profile background (1920 x 1080 px; s = size 0.5-2, r = rotation deg)
  const PLAYER = () => window.MTX_PLAYER;
  const S = (() => { const o = JSON.parse(JSON.stringify(DEF)); try { Object.assign(o, PLAYER()?.get()?.profileContent || {}); } catch { /* */ } return o; })();
  const save = () => PLAYER()?.set?.({ profileContent: JSON.parse(JSON.stringify(S)) });
  let open = false, tab = "ach", onBack = null, owned = false, fx = "";
  let pick = null;            // Achievements / Belts: { slot } = showcase slot being changed; focus is in the grid until a pick
  let place = null;           // Stickers: { id, x, y } sticker being placed on the background (full screen)
  let render = () => {};      // last ctx.render (visual keyboard re-renders through it)
  const form = { v: { name: "", aka: "" }, vk: null };   // Name card: visual keyboard form (components/visual-keyboard.js)
  const PW = 240, PH = 135;   // placed sticker size on the background (at size 1)
  // size / rotation (user 2026-12-14): LT / RT (Z / C) = size 50-200 % in 10 % steps, LB / RB (Q / E) = rotate in 15 deg steps;
  // mouse: wheel = size, Shift + wheel = rotate. Kept per sticker in placed[id].s / .r
  const SZ_MIN = .5, SZ_MAX = 2, SZ_STEP = .1, ROT_STEP = 15;
  const stkXf = p => { const sz = p.s ?? 1, r = p.r ?? 0; return sz === 1 && !r ? "" : `;transform:rotate(${r}deg) scale(${sz})`; };
  const foc = {};             // tab -> focused stop key ("" = nothing, mouse entry)
  const scroll = {};          // tab -> grid scrollTop (kept across renders)
  let hov = null;             // mouse hover stop key (drives the detail)
  let bound = false;
  //#endregion

  //#region [Helpers]
  const ME = () => !!window.MTX_POINTER?.isMouse?.();
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const toast = t => window.MTX?.api?.toast?.(t);
  const UI = () => window.MTX_UI;
  const byId = (L, id) => L.find(o => o.id === id);
  const vis = L => owned ? L.filter(o => !o.locked) : L;
  // grids: 6 columns, pitch 168, 156 cards; at least `rows` rows (the rest = empty placeholders)
  const COLS = 6, PITCH = 168;
  const gridCells = (L, rows) => Math.max(rows * COLS, Math.ceil(L.length / COLS) * COLS);
  // focus stops of the current tab: { k, x, y, w, h, item?, kind } in Figma frame px (grid y without scroll)
  const SHOWCASE = t => t === "ach" || t === "belts";
  // Achievements / Belts: only the showcase is focusable until a showcase slot is picked, then only the grid
  const stops = (t = tab) => allStops(t).filter(s => !SHOWCASE(t) || (pick ? s.grid : !s.grid));
  function allStops(t = tab) {
    const out = [];
    const grid = (L, x0, y0) => vis(L).forEach((o, i) => out.push({ k: "g" + i, x: x0 + (i % COLS) * PITCH, y: y0 + Math.floor(i / COLS) * PITCH, w: 156, h: 156, item: o, grid: true }));
    if (t === "name") { out.push({ k: "name", x: 530, y: 568, w: 425, h: 120 }, { k: "aka", x: 965, y: 568, w: 425, h: 120 }); }
    else if (t === "ach") {
      for (let i = 0; i < PIN_MAX; i++) out.push({ k: "p" + i, x: 74 + i * PITCH, y: 186, w: 156, h: 156, item: byId(ACH, S.pinned[i]) || null, pin: true });
      grid(ACH, 74, 396);
    } else if (t === "belts") {
      // one row of 5 like Pinned achievements (user 2026-12-08); slot 1 = the belt shown large in the middle of the block
      for (let i = 0; i < 5; i++) out.push({ k: "s" + i, x: 74 + i * PITCH, y: 186, w: 156, h: 156, item: byId(BELTS, S.show[i]), show: true });
      grid(BELTS, 74, 396);
    } else if (t === "walkout") vis(SONGS).forEach((o, i) => out.push({ k: "g" + i, x: 74, y: 186 + i * 96, w: 1004, h: 88, item: o, grid: true }));
    else if (t === "bg") vis(BGS).forEach((o, i) => out.push({ k: "g" + i, x: 74 + (i % 2) * 436, y: 186 + Math.floor(i / 2) * 306, w: 420, h: 290, item: o }));
    else if (t === "stickers") grid(STICKERS, 74, 186);
    return out;
  }
  const cur = () => { const k = hov || foc[tab]; return stops().find(s => s.k === k) || null; };
  const isFoc = k => (hov || foc[tab]) === k;
  // directional move between stops (nearest in that direction, overlap on the other axis preferred)
  function move(a) {
    const L = stops(); if (!L.length) return;
    const c = L.find(s => s.k === foc[tab]);
    if (!c) { foc[tab] = L[0].k; return; }
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    let best = null, bs = Infinity;
    for (const s of L) {
      if (s === c) continue;
      const sx = s.x + s.w / 2, sy = s.y + s.h / 2, dx = sx - cx, dy = sy - cy;
      const ok = a === "left" ? dx < -4 : a === "right" ? dx > 4 : a === "up" ? dy < -4 : dy > 4;
      if (!ok) continue;
      const along = a === "left" || a === "right" ? Math.abs(dx) : Math.abs(dy), side = a === "left" || a === "right" ? Math.abs(dy) : Math.abs(dx);
      const sc = along + side * 2;
      if (sc < bs) { bs = sc; best = s; }
    }
    if (best) foc[tab] = best.k; else window.MTX_PAD?.rumble?.(40, .2);
  }
  const firstKey = t => stops(t)[0]?.k || "";
  //#endregion

  //#region [Builders]
  const chip = (x, y) => `<span class="pmc-chip" style="left:${x}px;top:${y}px">In use</span>`;
  const lbl = (x, y, txt, extra = "") => `<span class="pmc-lbl${extra}" style="left:${x}px;top:${y}px">${esc(txt)}</span>`;
  const lock = `<i class="pmc-lock" aria-hidden="true"></i>`;
  const empty = (x, y) => `<span class="tl-inv__cell is-empty pmc-empty" style="left:${x}px;top:${y}px" aria-hidden="true"></span>`;
  // item slot card (MTX / Item Slot Corner, components/item-card.js) at x, y, size s
  function slot(st, x, y, s, extra = "") {
    const o = st.item;
    const sel = pick && st.k === (tab === "ach" ? "p" : "s") + pick.slot;
    const card = UI().itemCard({ id: "pmc-" + o.id, name: o.name, rarity: o.rarity || "normal", img: o.img }, { label: "", cls: `${isFoc(st.k) ? "is-focused" : sel ? "is-focused is-sel" : ""}`, attrs: 'tabindex="-1"' });
    return `<span class="pmc-slot${o.locked ? " is-locked" : ""} pmc-k-${tab}${extra}" data-pmc-stop="${st.k}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;--k:${s / 156}">${card}${o.locked ? lock : ""}</span>`;
  }
  // empty showcase / pinned slot (Remove leaves one): + Add
  const emptySlot = s => `<span class="pmc-slot pmc-add focus-ring focus-ring--out${isFoc(s.k) ? " is-focused" : pick && pick.slot === +s.k.slice(1) ? " is-focused is-sel" : ""}" data-pmc-stop="${s.k}" style="left:${s.x}px;top:${s.y}px;width:156px;height:156px"><span class="tl-inv__cell is-empty"></span><i class="pmc-plus"></i><b>Add</b></span>`;
  // scrolling grid: view (mask) + cards + MTX scrollbar
  function gridHtml(L, y0, viewH, barY, barH) {
    const st = allStops().filter(s => s.grid), n = gridCells(vis(L), Math.ceil((viewH - 8) / PITCH));
    let cells = "";
    for (let i = 0; i < n; i++) {
      const x = 8 + (i % COLS) * PITCH, y = 8 + Math.floor(i / COLS) * PITCH, s = st[i];
      cells += s ? slot(s, x, y, 156) : empty(x, y);
    }
    const rows = Math.ceil(n / COLS);
    return `<div class="pmc-gv" data-pmc-gv style="top:${y0 - 8}px;height:${viewH}px"><div class="pmc-grid" style="height:${rows * PITCH + 4}px">${cells}</div></div>
      <div class="scrollbar pmc-sb" data-pmc-sb data-y="${barY}" data-h="${barH}" aria-hidden="true" data-figma="719:78179"><span class="scrollbar__thumb"></span></div>`;
  }
  function bodyHtml() {
    const L = allStops();
    if (tab === "name") {
      const pv = window.MTX_PROFILE_LAYOUT?.cardHtml?.("name") || "";
      const f = (k, x, label, val, cls, extra = "") => `<div class="pmc-field pmc-card focus-ring focus-ring--out${isFoc(k) ? " is-focused" : ""}" data-pmc-stop="${k}" style="left:${x}px"><i class="pmc-card__bg"></i>
        <span class="pmc-field__l">${label}</span><span class="pmc-field__v ${cls}">${esc(val)}</span>${extra}</div>`;
      return `${lbl(530, 350, "Preview")}<div class="pmc-preview" data-figma="1188:164980"><div class="pmc-preview__in">${pv}</div></div>
        ${f("name", 530, "Name", S.name, "is-display", `<span class="pmc-field__id">SXMTX#1111</span>`)}${f("aka", 965, "AKA", S.aka, "")}
        <p class="pmc-note">Stats, rank, belts and achievements are now set in Layout.</p>`;
    }
    if (tab === "ach") {
      const pins = L.filter(s => s.pin).map(s => s.item ? slot(s, s.x, s.y, 156, " is-pin") : emptySlot(s)).join("");
      return `${lbl(74, 160, "Pinned")}${pins}${lbl(74, 370, "All achievements")}${gridHtml(ACH, 396, 602, 396, 594)}`;
    }
    if (tab === "belts") {
      const sh = L.filter(s => s.show).map(s => s.item ? slot(s, s.x, s.y, s.w, " is-show") : emptySlot(s)).join("");   // removed belt = Add slot (user 2026-12-08)
      return `${lbl(74, 160, "Showcase")}${sh}${lbl(74, 370, "All belts")}${gridHtml(BELTS, 396, 602, 396, 594)}`;
    }
    if (tab === "stickers") return `${lbl(74, 160, "All stickers")}${lbl(670, 160, `Placed ${Object.keys(S.placed).length}/${PLACE_MAX}`, " is-r")}${gridHtml(STICKERS, 186, 812, 186, 804)}`;
    if (tab === "walkout") {
      const rows = L.map(s => { const o = s.item; return `<div class="pmc-song pmc-card focus-ring focus-ring--out${o.locked ? " is-locked" : ""}${isFoc(s.k) ? " is-focused" : ""}" data-pmc-stop="${s.k}" style="top:${s.y - 186 + 8}px"><i class="pmc-card__bg"></i>
        <span class="pmc-song__cover"><img src="mtx/assets/${o.img}" alt="">${o.locked ? lock : ""}</span><b class="pmc-song__n">${esc(o.name)}</b><span class="pmc-song__g">${esc(o.genre)}</span>
        ${S.song === o.id ? `<span class="pmc-chip is-row">In use</span>` : ""}<span class="pmc-song__t">${esc(o.time)}</span></div>`; }).join("");
      const blanks = Array.from({ length: Math.max(0, 7 - L.length) }, (_, i) => `<div class="pmc-song pmc-card is-empty" style="top:${(L.length + i) * 96 + 8}px"><i class="pmc-card__bg"></i></div>`).join("");
      return `${lbl(74, 160, "All songs")}<div class="pmc-gv pmc-gv--list" data-pmc-gv style="top:178px;height:680px"><div class="pmc-grid" style="height:${Math.max(7, L.length) * 96 + 8}px">${rows}${blanks}</div></div>
        <div class="scrollbar pmc-sb" data-pmc-sb data-y="186" data-h="664" aria-hidden="true"><span class="scrollbar__thumb"></span></div>`;
    }
    if (tab === "bg") {
      const tiles = L.map(s => { const o = s.item; return `<div class="pmc-bg pmc-card focus-ring focus-ring--out${o.locked ? " is-locked" : ""}${isFoc(s.k) ? " is-focused" : ""}" data-pmc-stop="${s.k}" style="left:${s.x}px;top:${s.y}px"><i class="pmc-card__bg"></i>
        <img class="pmc-bg__art" src="mtx/assets/${o.img}" alt="">${o.locked ? lock : ""}<b class="pmc-bg__n">${esc(o.name)}</b>${S.bg === o.id ? `<span class="pmc-chip" style="left:16px;top:15px">In use</span>` : ""}</div>`; }).join("");
      return `${lbl(74, 160, "All backgrounds")}${tiles}`;
    }
    return "";
  }
  function detailHtml() {
    const s = cur(); if (tab === "name" || !s) return "";
    const o = s.item;
    if (!o) return `<section class="pmc-detail" data-figma="detail"><b class="pmc-d-name" style="top:214px">Empty slot</b><p class="pmc-d-desc" style="top:254px">${tab === "belts" ? "Pick a belt below to show it here." : "Pick an achievement below to pin it here."}</p></section>`;
    const art = (cls, x, y, w, h) => `<img class="pmc-d-art ${cls}${o.locked ? " is-locked" : ""}" src="mtx/assets/${o.img}" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">`;
    let h = "";
    if (tab === "ach") {
      h = `${art("is-badge", 1277, 210, 160, 160)}<div class="pmc-d-head" style="left:1461px;top:214px;width:358px"><b class="pmc-d-name">${esc(o.name)}</b><span class="pmc-d-tier${o.locked ? " is-locked" : ""}">${o.locked ? "Locked" : esc(o.tier)}</span></div>
        <p class="pmc-d-desc" style="top:394px">${esc(o.desc)}</p>`;
    } else if (tab === "belts") {
      const k = S.show.indexOf(o.id);
      const desc = o.locked ? "Win this title to unlock it." : k === 0 ? "Shown large in the centre of your championship belts block." : k > 0 ? "Shown around the middle belt in your championship belts block." : "Press Place to show it in the middle of your championship belts block.";
      h = `${art("is-contain", 1402.5, 210, 291, 180)}<b class="pmc-d-name" style="top:408px">${esc(o.name)}</b><p class="pmc-d-desc" style="top:447px">${esc(desc)}</p>`;
    } else if (tab === "walkout") {
      h = playerHtml(o, art);
    } else if (tab === "bg") {
      h = `${art("is-cover", 1277, 209, 542, 307)}${S.bg === o.id ? chip(1293, 225) : ""}<b class="pmc-d-name" style="top:519px">${esc(o.name)}</b><p class="pmc-d-desc" style="top:559px">${esc(o.desc)}</p>`;
    } else if (tab === "stickers") {
      const pl = !!S.placed[o.id];
      h = `${art("is-contain", 1277, 210, 542, 237)}<b class="pmc-d-name" style="top:471px">${esc(o.name)}</b><span class="pmc-d-meta" style="top:511px">${o.locked ? "Locked" : pl ? "Placed" : "Not placed"}</span>
        <p class="pmc-d-desc" style="top:539px">${o.locked ? "Unlock it in the Store or from Quests." : pl ? "Press Move to stick it somewhere else, or Remove to take it off your profile." : "Press Place, then move it to a spot on your profile."}</p>`;
    }
    return `<section class="pmc-detail" data-pmc-detail>${h}</section>`;
  }
  function tabsHtml(ctx) {
    return `<nav class="tl-tabs pmc-tabs" role="tablist" data-figma="Tabs 1188:164339">${ctx.glyph("lt")}${TABS.map(t =>
      `<span class="tl-tab${t.id === tab ? " is-active" : ""}" data-pmc-tab="${t.id}" role="tab" aria-selected="${t.id === tab}" style="width:${t.w}px">${esc(t.label)}</span>`).join("")}${ctx.glyph("rt")}</nav>`;
  }
  function html(ctx) {
    if (!open) return "";
    if (!ME() && !foc[tab]) foc[tab] = firstKey(tab);
    render = ctx.render;
    const f = fx; fx = "";
    if (place) {   // Stickers > Place: the Profile background full screen with the stickers already on it; the new one follows the stick / pointer
      const o = byId(STICKERS, place.id), bg = byId(BGS, S.bg) || BGS[0];
      return `<section class="pmc pmc-place${f ? " " + f : ""}" data-figma="sticker place"><img class="pl-bg__img" src="mtx/assets/${bg.img}" alt=""><i class="pl-bg__tint"></i>
        ${stickersHtml(place.id)}<img class="pmc-stk pmc-place__new" src="mtx/assets/${o.img}" alt="" style="left:${place.x}px;top:${place.y}px${stkXf(place)}">
        <header class="pmc-place__head"><b>Place sticker</b><span>${esc(o.name)}</span><span class="pmc-place__xf">Size ${Math.round(place.s * 100)}%&nbsp;&nbsp;&nbsp;Rotate ${place.r}°</span></header></section>`;
    }
    return `<div class="pe-scrim pmc-scrim"></div><section class="pmc pmc--${tab}${pick ? " is-picking" : ""}${f ? " " + f : ""}" data-figma="1188:165074 Manage content">
      ${tab === "name" ? "" : `<i class="pmc-grad" aria-hidden="true"></i>`}<i class="pmc-tex" aria-hidden="true"></i>
      ${tabsHtml(ctx)}<div class="pmc-body">${bodyHtml()}</div>${detailHtml()}${tab === "name" ? VK().vkHtml(form) : ""}</section>`;
  }
  // A label + extra keys of the focused stop
  function aLabel() {
    const s = cur(), o = s?.item;
    if (tab === "name") return { label: "Edit", off: !s };
    if (SHOWCASE(tab) && !pick) return { label: o ? "Change" : "Pin", off: !s };
    if (!o) return { label: "Select", off: true };
    if (tab === "ach") return { label: "Pin", off: o.locked };
    if (tab === "belts") return { label: "Place", off: o.locked };
    if (tab === "stickers") return { label: S.placed[o.id] ? "Move" : "Place", off: o.locked };
    return { label: "Use", off: o.locked || (tab === "walkout" ? S.song : S.bg) === o.id };
  }
  function hints(ctx) {
    if (form.vk) return `<nav class="hint-bar tl-hints" data-hint-set="vk.text"></nav>`;   // the keyboard shows its own keys
    const s = cur(), o = s?.item;
    let h;
    if (place) h = [["b", "Cancel"], ["a", "Stick"], ["lb+rb", "Rotate"], ["zl+zr", "Size"], ["dall", "Move"]];
    else if (pick) h = [["b", "Cancel"], ["a", aLabel()], ["y", { label: owned ? "Show all" : "Owned only" }]];
    else {
      h = [["b", "Back"], ["a", aLabel()]];
      if (tab === "ach" || tab === "belts") h.push(["x", { label: "Remove", off: !o }]);
      if (tab === "stickers") h.push(["x", { label: "Remove", off: !(o && S.placed[o.id]) }]);
      if (tab === "walkout") h.push(["y", { label: song && o && song.id === o.id ? "Stop" : "Play", off: !o || o.locked }]);   // Y = play the song (user 2026-12-08)
      else if (!SHOWCASE(tab) && tab !== "name") h.push(["y", { label: owned ? "Show all" : "Owned only" }]);
      // no Q / E Tab hint (user 2026-12-08): the tab bar shows its own LB / RB glyphs
    }
    if (ctx.mouse) h = h.filter(([k]) => k !== "dall");
    return `<nav class="hint-bar tl-hints" data-hint-set="loadout.profile.content">${h.map(([k, v]) => UI().hintItem(k, v, { set: "loadout.profile.content" })).join("")}</nav>`;
  }
  //#endregion

  //#region [Actions]
  function setTab(id) { if (id === tab) return; const d = TABS.findIndex(t => t.id === id) - TABS.findIndex(t => t.id === tab); tab = id; hov = null; pick = null; stopSong(); fx = "fx-tab " + (d > 0 ? "fx-r" : "fx-l"); if (!ME() && !foc[tab]) foc[tab] = firstKey(tab); }
  const stepTab = d => setTab(TABS[(TABS.findIndex(t => t.id === tab) + d + TABS.length) % TABS.length].id);
  const slotArr = () => tab === "ach" ? S.pinned : S.show;
  const slotKey = i => (tab === "ach" ? "p" : "s") + i;
  // showcase slot -> grid: start on the item in that slot (or the first card)
  function startPick(i) {
    pick = { slot: i }; hov = null; fx = "fx-pick";
    const id = slotArr()[i], g = stops().find(x => x.item?.id === id);
    foc[tab] = ME() ? "" : (g || stops()[0])?.k || "";
  }
  function endPick() { const i = pick.slot; pick = null; hov = null; foc[tab] = slotKey(i); fx = "fx-pick"; }
  function setSlot(o, ctx) {
    const arr = slotArr(), i = pick.slot, j = arr.indexOf(o.id), old = arr[i];
    arr[i] = o.id; if (j >= 0 && j !== i) arr[j] = old;   // already in another slot: the two swap
    save(); ctx.rumble(40, .2); endPick();
  }
  function startPlace(o) {
    const p = S.placed[o.id] || { x: 960 - PW / 2, y: 540 - PH / 2 };
    place = { id: o.id, x: p.x, y: p.y, s: p.s ?? 1, r: p.r ?? 0 }; hov = null; fx = "fx-place";
  }
  // keep the scaled sticker on screen (centre stays put when it grows / shrinks; rotation ignored)
  const clampPlace = () => { const dx = PW * (place.s - 1) / 2, dy = PH * (place.s - 1) / 2;
    place.x = Math.max(dx, Math.min(1920 - PW - dx, place.x)); place.y = Math.max(dy, Math.min(1080 - PH - dy, place.y)); };
  function resize(d) { const v = Math.round((place.s + d * SZ_STEP) * 10) / 10; place.s = Math.max(SZ_MIN, Math.min(SZ_MAX, v)); clampPlace(); }
  function rotate(d) { place.r = ((place.r + d * ROT_STEP) % 360 + 540) % 360 - 180; }   // -180 .. 165
  function stick(ctx) { S.placed[place.id] = { x: Math.round(place.x), y: Math.round(place.y), s: place.s, r: place.r }; save(); place = null; fx = "fx-tab"; ctx.rumble(40, .2); }
  function act(ctx) {
    const s = cur(), o = s?.item;
    if (tab === "name") {
      if (!s) return;
      form.v = { name: S.name, aka: S.aka };
      VK().vkOpen(form, s.k === "name" ? { label: "Name", field: "name", max: 12 } : { label: "AKA", field: "aka", max: 20 });
      return;
    }
    if (SHOWCASE(tab) && !pick) { if (s) startPick(+s.k.slice(1)); return; }
    if (!o) { ctx.rumble(80, .4); return; }
    if (o.locked) { ctx.rumble(80, .4); toast(`${o.name} is locked`); return; }
    if (pick) { setSlot(o, ctx); return; }
    if (tab === "walkout") { if (S.song === o.id) return; S.song = o.id; }
    else if (tab === "bg") { if (S.bg === o.id) return; S.bg = o.id; }
    else if (tab === "stickers") { startPlace(o); return; }
    save(); ctx.rumble(40, .2);
  }
  function removeX(ctx) {
    const s = cur(), o = s?.item;
    if (tab === "ach" && !pick && o) { S.pinned[+s.k.slice(1)] = null; save(); ctx.rumble(40, .2); return; }
    if (tab === "belts" && !pick && o) { S.show[+s.k.slice(1)] = null; save(); ctx.rumble(40, .2); return; }   // belt showcase Remove (user 2026-12-08)
    if (tab === "stickers" && o && S.placed[o.id]) { delete S.placed[o.id]; save(); ctx.rumble(40, .2); return; }
    ctx.rumble(80, .4);
  }
  function close() { stopSong(); open = false; hov = null; pick = null; place = null; form.vk = null; const cb = onBack; onBack = null; cb && cb(); }
  //#endregion

  //#region [Name card keyboard]
  let vkCtl = null;
  const VK = () => vkCtl = vkCtl || UI().createVk({ host: () => open && tab === "name" ? form : null, render: () => render(), rumble: (...x) => window.MTX_PAD?.rumble?.(...x), esc, ico: () => "", pinShown: () => false, togglePin: () => {} });
  // after the keyboard closes with Done, the new text is in form.v: keep it
  function syncForm() {
    if (form.vk) return;
    const n = (form.v.name || "").trim(), k = (form.v.aka || "").trim();
    if ((n && n !== S.name) || (k && k !== S.aka)) { if (n) S.name = n; if (k) S.aka = k; form.v = { name: S.name, aka: S.aka }; save(); }
  }
  addEventListener("keydown", e => { if (open && form.vk) { VK().vkKey(e); syncForm(); } }, true);
  //#endregion

  //#region [Walkout player]
  // Y / the play button previews the song (user 2026-12-08). No audio files in the prototype: a WebAudio beat per song
  // (tempo + a short pentatonic line) stands in. One song at a time; a tab change or closing the screen stops it.
  const SONG_KIT = { sarama: { bpm: 104, mel: [0, 3, 5, 7, 10, 7, 5, 3], wave: "triangle", snare: 0 },
    "last-bell": { bpm: 76, mel: [0, null, 7, null, 5, null, 3, null], wave: "sine", snare: 1, bell: 1 },
    "fast-feet": { bpm: 152, mel: [0, 0, 3, 0, 5, 0, 7, 5], wave: "sawtooth", snare: 1 } };
  let song = null;   // { id, t0, secs, ac, timer, end }
  const secsOf = t => { const [m, x] = String(t).split(":").map(Number); return m * 60 + (x || 0); };
  const mmss = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
  const elapsed = () => song ? Math.min(song.secs, (performance.now() - song.t0) / 1000) : 0;
  function stopSong() { if (!song) return; fx = "fx-stop"; clearInterval(song.timer); clearTimeout(song.end); try { song.ac.close(); } catch (e) {} song = null; }
  function playSong(o) {
    stopSong();
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !o) return;
    const ac = new AC(), kit = SONG_KIT[o.id] || SONG_KIT.sarama, step = 60 / kit.bpm / 2, out = ac.createGain();
    out.gain.value = .22; out.connect(ac.destination);
    const hit = (t, f0, f1, dur, type, vol) => { const os = ac.createOscillator(), g = ac.createGain(); os.type = type; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); os.connect(g); g.connect(out); os.start(t); os.stop(t + dur + .02); };
    let n = 0, next = ac.currentTime + .06;
    const tick = () => {
      while (next < ac.currentTime + .2) {
        const st = n % 8, m = kit.mel[st];
        if (st % 4 === 0) hit(next, 140, 45, .35, "sine", 1);                              // kick
        if (kit.snare && st === 4) hit(next, 240, 120, .16, "triangle", .45);              // snare-ish
        if (!kit.bell && st % 2 === 1) hit(next, 7000, 5200, .035, "square", .05);         // hat
        if (m != null) { const f = 330 * Math.pow(2, m / 12); hit(next, f, f * .995, step * .9, kit.wave, .14); }
        if (kit.bell && n % 32 === 0) hit(next, 1320, 1300, 1.4, "sine", .25);             // ring bell
        next += step; n++;
      }
      const el = document.querySelector("[data-pmc-elapsed]"); if (el) el.textContent = mmss(elapsed());
    };
    const secs = secsOf(o.time);
    song = { id: o.id, t0: performance.now(), secs, ac, timer: setInterval(tick, 50) };
    fx = "fx-play";   // one-shot: the vinyl slides out once (a full re-render would else snap it out)
    song.end = setTimeout(() => { stopSong(); render(); }, secs * 1000);
    tick();
  }
  function toggleSong(o) { if (!o || o.locked) return; if (song && song.id === o.id) stopSong(); else playSong(o); }
  // play button / prev / next (mouse); prev / next move the focus to that song and play it
  function playerCmd(c) {
    const L = stops("walkout"), i = Math.max(0, L.findIndex(s => s.k === (hov || foc.walkout)));
    if (c === "toggle") return toggleSong(L[i]?.item);
    for (let k = 1; k <= L.length; k++) {
      const j = (i + (c === "next" ? k : -k) + L.length * 2) % L.length;
      if (!L[j].item.locked) { foc.walkout = L[j].k; hov = null; playSong(L[j].item); return; }
    }
  }
  const PLAYER_ICO = {
    prev: '<svg viewBox="0 0 24 24"><path d="M7 5h2v14H7zM20 5v14L10 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M15 5h2v14h-2zM4 5v14l10-7z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'
  };
  function playerHtml(o, art) {
    const on = !!song && song.id === o.id, secs = secsOf(o.time), t = on ? elapsed() : 0;
    const eq = `<span class="pmc-eq" aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
    return `<div class="pmc-player${on ? " is-playing" : ""}${o.locked ? " is-locked" : ""}">
      <img class="pmc-d-vinyl" src="mtx/assets/${ART}song-vinyl-hd.png" alt="" style="--spin-d:-${(t % 2.4).toFixed(2)}s">${art("pmc-player__cover", 1277, 210, 300, 300)}${o.locked ? `<i class="pmc-lock is-big" style="left:1277px;top:210px;width:300px;height:300px"></i>` : ""}${S.song === o.id ? chip(1293, 226) : ""}
      <span class="pmc-player__state" style="top:534px">${on ? eq + "Now playing" : "Preview"}</span>
      <b class="pmc-d-name" style="top:560px">${esc(o.name)}</b><span class="pmc-d-meta" style="top:600px">${esc(o.locked ? "Locked" : o.genre)}</span>
      <div class="pmc-prog" style="top:648px"><i class="pmc-prog__fill" style="animation-duration:${secs}s;animation-delay:-${t.toFixed(2)}s"></i></div>
      <span class="pmc-prog__t" style="top:662px" data-pmc-elapsed>${mmss(t)}</span><span class="pmc-prog__t is-r" style="top:662px">${esc(o.time)}</span>
      <div class="pmc-ctrl" style="top:700px">
        <span class="pmc-ctrl__b" data-pmc-play="prev" title="Previous">${PLAYER_ICO.prev}</span>
        <span class="pmc-ctrl__b is-main" data-pmc-play="toggle" title="${on ? "Stop" : "Play"}">${on ? PLAYER_ICO.stop : PLAYER_ICO.play}</span>
        <span class="pmc-ctrl__b" data-pmc-play="next" title="Next">${PLAYER_ICO.next}</span></div>
      <p class="pmc-d-desc" style="top:800px">${esc(o.desc)}</p></div>`;
  }
  //#endregion


  //#region [Input]
  function handle(a, ctx) {
    if (!open) return false;
    if (form.vk) { VK().vkInput(form, a); syncForm(); return true; }
    if (place) {
      if (a === "back") { place = null; fx = "fx-tab"; }
      else if (a === "a") stick(ctx);
      else if (a === "lb" || a === "rb") resize(a === "rb" ? 1 : -1);    // LT / RT, Z / C
      else if (a === "lt" || a === "rt") rotate(a === "rt" ? 1 : -1);    // LB / RB, Q / E
      else if (["up", "down", "left", "right"].includes(a)) { const d = 40; place.x += a === "left" ? -d : a === "right" ? d : 0; place.y += a === "up" ? -d : a === "down" ? d : 0; clampPlace(); }
      return true;
    }
    if (a === "back") { if (pick) endPick(); else close(); }
    else if (a === "lt" || a === "lb") stepTab(-1);
    else if (a === "rt" || a === "rb") stepTab(1);
    else if (["up", "down", "left", "right"].includes(a)) { hov = null; if (!foc[tab]) foc[tab] = firstKey(tab); else move(a); }
    else if (a === "a") { if (!cur()) foc[tab] = firstKey(tab); else act(ctx); }
    else if (a === "x") removeX(ctx);
    else if (a === "y" && tab === "walkout" && !pick) toggleSong(cur()?.item);
    else if (a === "y" && tab !== "name" && (pick || !SHOWCASE(tab))) { owned = !owned; foc[tab] = ME() ? "" : firstKey(tab); scroll[tab] = 0; }
    return true;   // everything else is swallowed while the screen is open
  }
  // mouse: pointer position in Figma frame px
  function framePt(e) { const r = document.querySelector(".pmc")?.getBoundingClientRect(); if (!r) return null; const k = r.width / 1920; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; }
  function click(e, ctx) {
    if (!open) return false;
    if (form.vk) {
      const b = e.target.closest("[data-vk-r]");
      if (b) { form.vk.row = +b.dataset.vkR; form.vk.col = +b.dataset.vkC; VK().vkPress(form, VK().vkRows(form.vk)[form.vk.row][form.vk.col]); syncForm(); }
      return true;
    }
    if (place) { const p = framePt(e); if (p) { place.x = p.x - PW / 2; place.y = p.y - PH / 2; clampPlace(); } stick(ctx); return true; }
    const t = e.target.closest("[data-pmc-tab]"); if (t) { setTab(t.dataset.pmcTab); return true; }
    const pc = e.target.closest("[data-pmc-play]"); if (pc) { playerCmd(pc.dataset.pmcPlay); return true; }
    const s = e.target.closest("[data-pmc-stop]");
    if (s && stops().some(x => x.k === s.dataset.pmcStop)) { foc[tab] = s.dataset.pmcStop; act(ctx); return true; }
    if (pick && !e.target.closest("[data-pmc-gv]")) endPick();   // click outside the grid while picking: cancel
    return true;
  }
  function wake() { if (open && !foc[tab]) foc[tab] = firstKey(tab); hov = null; }
  function after(view, ctx) {
    if (!open) return;
    render = ctx.render;
    const gv = view?.querySelector?.("[data-pmc-gv]") || document.querySelector(".pmc [data-pmc-gv]"), bar = document.querySelector(".pmc [data-pmc-sb]");
    if (gv) {
      gv.scrollTop = scroll[tab] || 0;
      // keys / pad: bring the focused card into view
      const s = !ME() && stops().find(x => x.k === foc[tab] && x.grid);
      if (s) {
        const el = gv.querySelector(`[data-pmc-stop="${s.k}"]`);
        if (el) { const top = el.offsetTop - 8, bot = el.offsetTop + el.offsetHeight + 8; if (top < gv.scrollTop) gv.scrollTop = top; else if (bot > gv.scrollTop + gv.clientHeight) gv.scrollTop = bot - gv.clientHeight; }
      }
      scroll[tab] = gv.scrollTop;
      const box = bar ? { top: +bar.dataset.y, height: +bar.dataset.h } : {};   // fixed Figma bar box; hidden when the grid fits
      UI().bindScrollbar(gv, bar, box);
      gv.addEventListener("scroll", () => { scroll[tab] = gv.scrollTop; UI().syncScrollbar(gv, bar, box); }, { passive: true });
    }
    if (bound) return;
    bound = true;
    const root = document.getElementById("tlOverlay");
    window.MTX_POINTER?.hoverPick?.(root, "[data-pmc-stop]", el => {
      const k = el.dataset.pmcStop;
      if (!stops().some(x => x.k === k)) return;   // showcase / grid not live in this step
      if (hov !== k) { hov = k; foc[tab] = k; render(); }
    }, { when: () => open && !place && !form.vk });
    // placing: the sticker follows the pointer
    root?.addEventListener("mousemove", e => {
      if (!open || !place) return;
      const p = framePt(e); if (!p) return;
      place.x = p.x - PW / 2; place.y = p.y - PH / 2; clampPlace();
      const el = document.querySelector(".pmc-place__new"); if (el) { el.style.left = place.x + "px"; el.style.top = place.y + "px"; }
    });
    // placing: wheel = size, Shift + wheel = rotate
    root?.addEventListener("wheel", e => {
      if (!open || !place) return;
      e.preventDefault();
      const d = (e.deltaY || e.deltaX) < 0 ? 1 : -1;
      if (e.shiftKey) rotate(d); else resize(d);
      render();
    }, { passive: false });
  }
  //#endregion

  // Profile page background: the Background tab's pick + the stickers stuck on it (screen-profile-layout.js draws it)
  function stickersHtml(skip) {
    return Object.entries(S.placed).filter(([id]) => id !== skip).map(([id, p]) => { const o = byId(STICKERS, id); return o ? `<img class="pmc-stk" src="mtx/assets/${o.img}" alt="" style="left:${p.x}px;top:${p.y}px${stkXf(p)}">` : ""; }).join("");
  }
  function profileBgHtml() {
    const o = byId(BGS, S.bg) || BGS[0];
    return `<div class="pl-bg" aria-hidden="true"><img class="pl-bg__img" src="mtx/assets/${o.img}" alt=""><i class="pl-bg__tint"></i>${stickersHtml()}</div>`;
  }

  window.MTX_PROFILE_CONTENT = {
    TABS: TABS.map(t => t.id),
    open(t, back) { open = true; tab = TABS.some(x => x.id === t) ? t : TABS[0].id; onBack = back || null; hov = null; pick = null; place = null; fx = "fx-in"; owned = false; foc[tab] = ME() ? "" : (foc[tab] || firstKey(tab)); },
    close, isOpen: () => open, html, hints, handle, click, after, wake, profileBgHtml,
    card: () => ({ name: S.name, aka: S.aka }),
    // Profile page Walkout block: A / Space plays the song in use (user 2026-12-09); onEnd re-renders the Profile page
    profileSong: () => { const o = byId(SONGS, S.song); return o ? { id: o.id, name: o.name, genre: o.genre, locked: o.locked, secs: secsOf(o.time), t: song && song.id === o.id ? elapsed() : 0, on: !!song && song.id === o.id } : null; },
    toggleProfileSong(onEnd) { const o = byId(SONGS, S.song); if (!o || o.locked) return; toggleSong(o); fx = ""; if (song) { clearTimeout(song.end); song.end = setTimeout(() => { stopSong(); fx = ""; onEnd?.(); }, song.secs * 1000); } },
    stopProfileSong: () => { stopSong(); fx = ""; },
    bgImg: () => "mtx/assets/" + (byId(BGS, S.bg) || BGS[0]).img,   // Loadout / Inventory background follows the Profile one
    // belt showcase for the Profile belts block: [middle, 4 around it]; null = removed (empty slot)
    pinned: () => S.pinned.map(id => { const a = byId(ACH, id); if (!a) return null; const hex = ["wai-khru", "first-step", "clinch-king", "stadium-climber"].includes(id); return { img: hex ? `mtx/assets/img/profile/content/ach-hex-${id}.webp` : "mtx/assets/" + a.img, name: a.name }; }),
    belts: () => S.show.map(id => { const b = byId(BELTS, id); return b ? { img: "mtx/assets/" + b.img, name: b.name } : null; }),
    state: () => ({ open, tab, foc: { ...foc }, hov, owned, pick, place, vk: !!form.vk, ...JSON.parse(JSON.stringify(S)) }),
    reset: () => { Object.assign(S, JSON.parse(JSON.stringify(DEF))); PLAYER()?.set?.({ profileContent: null }); }
  };
})();
