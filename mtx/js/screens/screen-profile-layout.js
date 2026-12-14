/* Tactical Loadout overlay, Profile tab (page 0): container layout + Edit Layout (2026-12-08).
   Figma eKm2meOcqHG0cFBt4eoWQr, group "Profile Edit Layout - flow" 1184:131999: 1 Normal 1184:127234, 2 Edit 1184:127747,
   3 Picker 1184:128260, 4 Mouse and keyboard 1184:128773, 5 Empty Ghost edit 1184:129286, 6 Empty Ghost normal 1184:129799,
   7 Cancel 1184:130312, 8 Reset 1184:130825. Empty Ghost set 1184:131996.
   Panels 590 x 850 at x 77 / 1253, y 140, gap 10. S contents 90..132 tall, L contents 200.
   Identity (Name + Fight record + Tactical style, Figma 1191:165767, 590x290 = 3 S slots) is fixed at the top of the left panel
   (user 2026-12-08: not editable, not movable). It replaced the separate Name card / Fight record blocks; Tactical style left the picker.
   Art = Figma exports without the data texts (assets/img/profile/content/*.webp); texts come from PF data below.
   screen-loadout.js calls (page 0 only): html(ctx), hints(ctx), handle(a, ctx), click(e, ctx), after(view, ctx), wake(), editing().
   ctx = { glyph, esc, rumble, device, mouse, render }.
   Free placement (user 2026-12-08): each block has its own y; free space = S blocks; picked content is held and dropped.
   Saved layout: player profile data MTX_PLAYER.profileLayout (localStorage "mtx.player"); older "mtx.profile.layout.v2" is moved over once. Dev: MTX_PROFILE_LAYOUT.reset(). */
(function () {
  //#region [Data]
  const IMG = "mtx/assets/img/", PC = IMG + "profile/content/";
  const PANEL_H = 850, GAP = 10, PW = 590;
  const D = {
    name: "SX.MTX", title: "Lumpinee Rookie", tag: "SXMTX#1111",
    overall: 88, record: "20-15-12", ko: "80%",
    levels: [["E", 24], ["S", 18], ["R", 31]],
    song: ["Ram Muay - Sarama", "Sarama"],
    last: { result: "WIN", mode: "Ranked", opp: "NAK.MUAY", oppRank: "Ring Warrior III", time: "1:42", method: "K.O. Round 2",
      slots: [["Strikes", "64/101"], ["Accuracy", "63%"], ["Knockdowns", "2"], ["Date", "24 Nov"]] },
    ranks: [["ring-warrior-3", "Ring Warrior III", "Current"], ["muay-thai-god", "Muay Thai God", "Highest"]],
    mastery: ["Phra Nakorn", "Lv 12", "Combo Emblem x7"], style: "phranakhon",   // Style mastery icon follows the player's style
    best: [["Fastest K.O.", "0:42"], ["Win Streak", "9"], ["Highest Combo", "14"]]
  };
  // content catalogue: real height (S = 90..132, L = 200), fixed = never edited
  const C = {
    identity: { label: "Identity", size: "L", h: 290, fixed: true },
    name:     { label: "Name card", size: "S", h: 110, fixed: true },   // kept for the Manage content preview (cardHtml)
    record:   { label: "Fight record", size: "S", h: 132, fixed: true },
    tactical: { label: "Tactical style", size: "S", h: 90 },
    ach:      { label: "Achievements", size: "S", h: 90 },   // was 110 and took 2 slots (user 2026-12-08): header gap 15 -> 5
    walkout:  { label: "Walkout song", size: "S", h: 90 },
    rank:     { label: "Competitive rank", size: "S", h: 90 },
    mastery:  { label: "Style mastery", size: "S", h: 90 },
    belts:    { label: "Championship belts", size: "L", h: 190 },
    last:     { label: "Last fight", size: "L", h: 190 },
    best:     { label: "Career best", size: "L", h: 190 }
  };
  // free placement (user 2026-12-08): every block has its own y in the panel (no vertical auto layout, no Empty Ghost).
  // Free space shows as S blocks (90 tall) in edit mode; a picked element is held and dropped where it fits.
  const FIXED = [{ id: "identity", y: 0 }];
  const DEFAULT = { L: [{ id: "ach", y: 300 }, { id: "walkout", y: 400 }], R: [{ id: "belts", y: 0 }, { id: "last", y: 200 }] };
  const KEY = "mtx.profile.layout.v2";
  const PANEL_X = { L: 77, R: 1253 }, TOP = 140, SH = 90;   // SH = one free-space block
  //#endregion

  //#region [State]
  const clone = o => JSON.parse(JSON.stringify(o));
  // the saved layout lives in the player's profile data (MTX_PLAYER "profileLayout", user 2026-12-08), so it stays across
  // reloads and prototype updates; an older layout kept on its own in localStorage (KEY) is moved over once
  const PLAYER = () => window.MTX_PLAYER;
  const ok = o => o && Array.isArray(o.L) && Array.isArray(o.R) && valid(o);
  // Tactical style now lives inside Identity: drop it from a layout saved before 2026-12-08
  // L blocks are 190 (2 x 90 + 10) since 2026-12-08, so every block sits on the 100 px grid: snap a layout saved with 200 px L blocks
  const snap = a => a.filter(x => x?.id !== "tactical").map(x => ({ ...x, y: Math.round(x.y / (SH + GAP)) * (SH + GAP) }));
  const strip = o => (o && Array.isArray(o.L) && Array.isArray(o.R) ? { L: snap(o.L), R: snap(o.R) } : o);
  function loadSaved() {
    const own = strip(PLAYER()?.get().profileLayout);
    if (ok(own)) return clone(own);
    try { const o = strip(JSON.parse(localStorage.getItem(KEY) || "null")); if (ok(o)) { PLAYER()?.set({ profileLayout: o }); localStorage.removeItem(KEY); return o; } } catch { /* no storage */ }
    return clone(DEFAULT);
  }
  let saved = clone(DEFAULT);   // loaded below, once the helpers exist (calling valid() here hit them before they were defined,
                                // so a saved layout was never read back after a reload)
  let work = clone(saved);
  let edit = false;
  let foc = null;           // { p: "L" | "R", y } focused block or free-space block (by its y); null = nothing (opened by mouse)
  let picker = null;        // { p, y, row, x, change } content picker; change = id being replaced (Change content), else picking for free space
  let hold = null;          // { id, from: { p, y } | null } element following the focus / mouse until A drops it
  let tgt = null;           // { p, y } where the held element would land
  let bound = false;
  // Edit menu (user 2026-12-08): X first opens a chooser (look of Figma Encounter 1094:94387): Layout = the layout editor below,
  // Manage content = a list of what each block shows. mode = "choose" | "manage" | null; chRow / mgRow = focused card / row.
  let mode = null, chRow = 0, mgRow = 0;
  // A on a block opens a context menu (MTX / Player Actions 239:78396): Change content, Move, Manage content, Remove
  let menu = null;          // { row }
  // one-shot transition for the next render only: fx = class on .pl, fxIds = blocks that just landed, pkOut = picker kept to fade out
  let fx = "", fxIds = new Set(), pkOut = "", lastX = 0;
  let leaving = [];          // [{ p, y, id }] blocks that just left a spot: drawn one more render to fade out
  let pvLast = null;         // { p, y } where the held preview was drawn last (it slides from there)
  function closePicker() { keep = null; pkOut = pickerHtml(true).replace('class="plk-scrim"', 'class="plk-scrim is-out"').replace('class="plk"', 'class="plk is-out"'); picker = null; }
  //#endregion

  //#region [Helpers]
  const ME = () => !!window.MTX_POINTER?.isMouse?.();
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const itemsOf = (lay, p, skip) => [...(p === "L" ? FIXED : []), ...lay[p]].filter(o => o.id !== skip).sort((a, b) => a.y - b.y);
  // can id sit at y in panel p (skip = a block to ignore, e.g. the one being moved or replaced)
  function fits(lay, p, id, y, skip) {
    const h = C[id].h;
    if (y < 0 || y + h > PANEL_H) return false;
    return itemsOf(lay, p, skip).every(o => y >= o.y + C[o.id].h + GAP || o.y >= y + h + GAP);
  }
  function valid(lay) {
    const ids = [...lay.L, ...lay.R].map(o => o && o.id);
    if (ids.some(id => !C[id] || C[id].fixed)) return false;
    if (new Set(ids).size !== ids.length) return false;
    return ["L", "R"].every(p => lay[p].every(o => Number.isFinite(o.y) && fits(lay, p, o.id, o.y, o.id)));
  }
  const dirty = () => JSON.stringify(work) !== JSON.stringify(saved);
  // free gaps of panel p: [{ start, end }] (end = where the next block or the panel bottom begins)
  function gaps(lay, p, skip) {
    const out = []; let start = 0;
    for (const o of [...itemsOf(lay, p, skip), { y: PANEL_H + GAP, id: null }]) {
      const end = o.y - GAP;
      if (end > start) out.push({ start, end });
      if (o.id) start = Math.max(start, o.y + C[o.id].h + GAP);
    }
    return out;
  }
  // free space of panel p as S blocks (top-aligned in each gap)
  function blocks(lay, p, skip) {
    const out = [];
    for (const g of gaps(lay, p, skip)) for (let y = g.start; y + SH <= g.end; y += SH + GAP) out.push(y);
    return out;
  }
  // focus stops of panel p, top to bottom: { y, id } (id null = free space)
  function stops(p) {
    const its = work[p].map(o => ({ y: o.y, id: o.id }));
    return [...its, ...blocks(work, p).map(y => ({ y, id: null }))].sort((a, b) => a.y - b.y);
  }
  // while holding: landing spots = free-space blocks without the held element + where it came from
  function spots(p) {
    const h = C[hold.id].h, set = new Set();
    // spots stay on the + Add grid: an L block takes the slot tops it fully covers; a slot top it would hang past is skipped
    // (no extra off-grid spot at the bottom, user 2026-12-08). A gap with no grid spot that fits still shows its tops (faded = no space)
    for (const g of gaps(work, p, hold.id)) {
      const tops = []; for (let y = g.start; y + SH <= g.end; y += SH + GAP) tops.push(y);
      const fit = tops.filter(y => y + h <= g.end);
      (fit.length ? fit : tops).forEach(y => set.add(y));
    }
    const ys = [...set];
    if (hold.from && hold.from.p === p && !ys.includes(hold.from.y)) ys.push(hold.from.y);
    return ys.sort((a, b) => a - b);
  }
  const at = (p, y) => work[p].find(o => o.y === y);
  const where = id => { for (const p of ["L", "R"]) { const o = work[p].find(o => o.id === id); if (o) return { p, y: o.y }; } return null; };
  const focId = () => foc && at(foc.p, foc.y)?.id;
  const nearest = (ys, y) => ys.reduce((b, v) => Math.abs(v - y) < Math.abs(b - y) ? v : b, ys[0]);
  const toast = t => window.MTX?.api?.toast?.(t);
  saved = loadSaved(); work = clone(saved);
  //#endregion

  //#region [Content HTML]
  const t = (cls, x, y, txt, w) => `<span class="pl-t ${cls}" style="left:${x}px;top:${y}px${w ? `;width:${w}px` : ""}">${esc(txt)}</span>`;
  const head = txt => `<div class="pl-head"><b>${esc(txt)}</b><i></i></div>`;
  const box = (x, y, w, h, inner = "") => `<div class="pl-box" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${inner}</div>`;
  function contentHtml(id) {
    const c = C[id];
    switch (id) {
      case "identity": { const N = window.MTX_PROFILE_CONTENT?.card?.() || { name: D.name, aka: D.title };   // Figma 1191:165767 (char select card look)
        return `<img class="pl-art" src="${PC}identity.webp?v=5" alt="">${t("pl-name42", 27, 26, N.name)}${t("pl-aka", 67, 74, N.aka)}${t("pl-id is-r", 463, 84, D.tag, 100)}` +
          `${t("pl-ovr50 is-c", 22, 165, D.overall, 121)}${t("pl-v26 is-c", 184, 177, D.record, 222)}${t("pl-v26 is-c", 465, 177, D.ko, 85)}` +
          D.levels.map(([, v], i) => t("pl-lv pl-lv-w", [164.7, 360.6, 553.4][i], 249, v)).join(""); }
      case "name": { const N = window.MTX_PROFILE_CONTENT?.card?.() || { name: D.name, aka: D.title }; return `<img class="pl-art" src="${PC}name.webp" alt="">${t("pl-name", 18, 13, N.name)}${t("pl-aka", 54, 72, N.aka)}${t("pl-id is-r", 474, 74, D.tag, 100)}`; }
      case "record": return `<img class="pl-art" src="${PC}record.webp" alt="">${t("pl-ovr is-c", 16, 66, D.overall, 121)}${t("pl-v40 is-c", 196, 74, D.record, 222)}${t("pl-v40 is-c", 483, 74, D.ko, 85)}`;
      case "tactical": return `<img class="pl-art" src="${PC}tactical.webp" alt="">${D.levels.map(([, v], i) => t("pl-lv", [132, 344, 550][i], 44, v)).join("")}`;
      case "ach": { const P = window.MTX_PROFILE_CONTENT?.pinned?.() || [];
        return `<img class="pl-art" src="${PC}ach-base.webp" alt="Achievements">` +
          [0, 125.9, 251.9, 377.8, 503.8].map((x, i) => P[i] ? `<img class="pl-belt" src="${P[i].img}" alt="${esc(P[i].name)}" style="left:${x}px;top:18px;width:72.2px;height:72.2px">` : "").join(""); }
      case "walkout": {   // player line + play / pause = Figma 1180:95518 (art = 1180:95550 with text, line and triangle hidden, 2x); A / Space toggles it (user 2026-12-09)
        const P = MC()?.profileSong?.(), on = !!P?.on, run = on ? `;animation-duration:${P.secs}s;animation-delay:-${P.t.toFixed(2)}s` : "";
        return `${head("Walkout song")}<img class="pl-art is-body" src="${PC}walkout.webp?v=2" alt="">${t("pl-song", 125, 33, D.song[0])}${t("pl-song2", 125, 52, D.song[1])}` +
          `<div class="pl-wk-bar${on ? " is-on" : ""}"><i class="pl-wk-bar__fill" style="${run}"></i><i class="pl-wk-bar__dot" style="${run}"></i></div>` +
          `<div class="pl-wk-btn${on ? " is-on" : ""}" data-pl-play title="${on ? "Pause" : "Play"}"><svg viewBox="0 0 24 24">${on ? '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>' : '<path d="M7 4v16l13-8z"/>'}</svg></div>`; }
      case "belts": {   // follows the Manage content belt showcase (user 2026-12-08); boxes = Figma 1180:95543 img belt-0..4
        const B = window.MTX_PROFILE_CONTENT?.belts?.() || [], R = [[182.7, 24.2, 224.5, 101.2], ...[18.3, 168.6, 318.9, 469.2].map(x => [x, 139.9, 104, 46.2])];
        return `${head("Championship belts")}<img class="pl-art is-body" src="${PC}belts-base.webp?v=190" alt="">` +
          R.map(([x, y, w, h], i) => B[i] ? `<img class="pl-belt" src="${B[i].img}" alt="${esc(B[i].name)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">` : "").join(""); }
      case "last": { const L = D.last; return `<img class="pl-art" src="${PC}last.webp?v=190" alt="">${t("pl-win", 20, 45, L.result, 206)}${t("pl-mode", 22, 98, L.mode)}${t("pl-opp", 240, 38, L.opp, 200)}${t("pl-opp2", 240, 72, L.oppRank, 200)}${t("pl-time is-r", 440, 44, L.time, 130)}${t("pl-meth is-r", 440, 93, L.method, 130)}${L.slots.map(([, v], i) => t("pl-sv", Math.round(16 + i * 150.3), 161, v)).join("")}`; }
      // no background boxes, as Figma 1180:95547 (user 2026-12-09)
      case "rank": return `${head("Competitive rank")}${D.ranks.map(([img, n, s], i) => { const x = i * 236; return `<img class="pl-badge is-bare" src="${IMG}badges/${img}.webp" alt="" style="left:${x}px">${t("pl-rk15", x + 76, 38, n)}${t("pl-sub13", x + 76, 60, s)}`; }).join("")}`;
      case "mastery": return `${head("Style mastery")}${box(0, 23, PW, 67, `${t("pl-rk", 20, 14, D.mastery[0])}${t("pl-sub", 20, 38, D.mastery[2])}${t("pl-rk is-r", 390, 22, D.mastery[1], 180)}`)}`;
      case "best": return `${head("Career best")}${D.best.map(([l, v], i) => box(0, 23 + i * 60, PW, 52, `${t("pl-bl", 20, 16, l)}${t("pl-bv is-r", 390, 12, v, 180)}`)).join("")}`;
      default: return "";
    }
  }
  //#region [Builders]
  function panelHtml(p) {
    const its = itemsOf(work, p);
    const slots = its.map(o => {
      const fixed = !!C[o.id].fixed, isF = edit && !fixed && !hold && foc && foc.p === p && foc.y === o.y && !picker;
      const lifted = hold && hold.from && hold.from.p === p && hold.from.y === o.y;
      const cls = ["pl-slot", fixed ? "is-fixed" : "", edit && !fixed ? "focus-ring" : "", isF ? "is-focused" : "", lifted ? "is-carry" : ""].filter(Boolean).join(" ");
      return `<div class="${cls}"${fxIds.has(o.id) ? " data-pl-fx" : ""}${fixed ? "" : ` data-pl-stop="${p}:${o.y}"`} style="top:${o.y}px;height:${C[o.id].h}px;--sy:${o.y}" data-pl-id="${o.id}">${contentHtml(o.id)}</div>`;   // --sy staggers the page-enter transition
    }).join("");
    // free space as S blocks (edit mode only); hidden under the held element's preview
    const over = (q, y0, y) => q && q.p === p && y < y0 + C[hold.id].h && y0 < y + SH;
    const under = y => hold && (over(tgt, tgt && tgt.y, y) || over(hold.from, hold.from && hold.from.y, y));   // no + Add drawn under the held element or its old spot
    const free = edit ? blocks(work, p, hold ? hold.id : null).filter(y => !under(y)).map(y => {
      const isF = !hold && foc && foc.p === p && foc.y === y && !picker;
      return `<div class="pl-add focus-ring${isF ? " is-focused" : ""}" data-pl-stop="${p}:${y}" style="top:${y}px;height:${SH}px"><b>+ Add</b></div>`;
    }).join("") : "";
    const gone = leaving.filter(o => o.p === p).map(o => `<div class="pl-slot is-leaving" style="top:${o.y}px;height:${C[o.id].h}px">${contentHtml(o.id)}</div>`).join("");
    let pv = "";
    if (hold && tgt && tgt.p === p) {
      // slide from where the preview is on screen now (mid-slide on fast presses); a new panel or a new hold fades in
      const live = document.querySelector(`.pl [data-pl-panel="${p}"] .pl-hold`);
      const y0 = live && pvLast && pvLast.p === p ? pvLast.y + new DOMMatrix(getComputedStyle(live).transform).m42 : null;
      var slide = y0 != null && Math.round(y0) !== tgt.y ? ` is-slide" style="--y0:${Math.round(y0 - tgt.y)}px;` : (y0 == null ? ` is-in" style="` : `" style="`);
      pvLast = { p, y: tgt.y };
      const ok = fits(work, p, hold.id, tgt.y, hold.id), h = C[hold.id].h;
      // just the focus ring + the element faded (user 2026-12-08: no coloured outline, no tags)
      pv = `<div class="pl-hold focus-ring is-focused${ok ? "" : " is-bad"}${slide}top:${tgt.y}px;height:${h}px"><div class="pl-hold__art">${contentHtml(hold.id)}</div></div>`;
    }
    return `<div class="pl-panel" data-pl-panel="${p}" style="left:${PANEL_X[p]}px;top:${TOP}px">${free}${gone}${slots}${pv}</div>`;
  }
  // ---- Edit menu + block context menu ----
  const MANAGEABLE = { ach: "Pick the 5 badges you pin", belts: "Pick the belt in the middle", walkout: "Pick your ring walk song" };   // block -> Manage content tab (Rank dropped: dynamic)
  const MC = () => window.MTX_PROFILE_CONTENT;   // Manage content tabbed screen (screen-profile-content.js)
  const CHOICES = () => [
    { id: "layout", title: "Layout", body: "Add, move or remove the blocks on your profile. Name, fight record and tactical style stay at the top.",
      stats: [["Left panel", `${itemsOf(saved, "L").length} blocks`], ["Right panel", `${itemsOf(saved, "R").length} blocks`]] },
    { id: "manage", title: "Manage content", body: "Choose what each block shows: pinned achievements, title belts, walkout song, background and stickers.",
      stats: [["Achievements", "5 pinned"], ["Walkout", D.song[1]], ["Rank", "Both"]] }];
  const MANAGE = () => Object.keys(MANAGEABLE).map(id => ({ id, label: C[id].label, note: MANAGEABLE[id] }));
  const SVG = d => `<svg class="fz-ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICO = {
    change: SVG(`<path d="M4 7h13l-3-3M20 17H7l3 3"/>`),
    move: SVG(`<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>`),
    manage: SVG(`<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>`),
    remove: SVG(`<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>`)
  };
  function menuRows() {
    const id = focId(); if (!id) return [];
    return [{ id: "change", label: "Change content" }, { id: "move", label: "Move" },
      ...(MANAGEABLE[id] ? [{ id: "manage", label: "Manage content" }] : []), { id: "remove", label: "Remove", warn: true }];
  }
  function menuHtml() {
    if (!menu || !focId()) return "";
    const M = menuRows(), right = foc.p === "L", sy = TOP + foc.y, y = Math.min(sy, 1000 - (M.length * 58 + 18));
    const x = right ? PANEL_X.L + PW + 18 : PANEL_X.R - 18 - 400;
    return `<div class="fz-menu pl-menu${right ? "" : " fz-menu--left"}" role="menu" style="left:${x}px;top:${y}px;--ptr:${Math.max(16, sy - y + 16)}px">${M.map((r, k) =>
      `<div class="fz-act focus-ring${k === menu.row ? " is-focused" : ""}${r.warn ? " fz-act--warn" : ""}" data-pl-act="${k}" role="menuitem">${ICO[r.id]}<span>${esc(r.label)}</span></div>`).join("")}</div>`;
  }

  function chooserHtml() {
    if (!mode) return "";
    const head = (t, sub) => `<header class="pe-head"><h1 class="pe-title">${esc(t)}</h1><p class="pe-sub">${esc(sub)}</p></header>`;
    if (mode === "choose") return `<div class="pe-scrim"></div><section class="pe" data-figma="1094:94387 Encounter look">${head("Edit Profile", "Choose what you want to change.")}
      <div class="pe-cards">${CHOICES().map((c, k) => `<div class="mode-card tex focus-ring focus-ring--out pe-card pe-card--${c.id}${k === chRow ? " is-focused" : ""}" data-pe-card="${k}">
        <h3 class="mode-card__title">${esc(c.title)}</h3><p class="mode-card__sub">${esc(c.body)}</p><span class="mode-card__fx"><i class="pe-card__art"></i></span>
        </div>`).join("")}</div></section>`;   // MTX Mode Card + art icon (Figma frame 9 1184:135736, 2026-12-11)
    return `<div class="pe-scrim"></div><section class="pe">${head("Manage content", "Pick a block to choose what it shows.")}
      <div class="fz-menu pe-list" role="menu">${MANAGE().map((r, k) => `<div class="fz-act focus-ring${k === mgRow ? " is-focused" : ""}" data-pe-row="${k}" role="menuitem">${ICO.manage}<span>${esc(r.label)}</span><small>${esc(r.note)}</small></div>`).join("")}</div></section>`;
  }
  // picker cards (Figma 1184:132995 / Swap 1184:133924). Free space: every element (one already shown gets picked up from
  // its block). Change content: elements that fit where the block is.
  const ORDER = ["rank", "ach", "mastery", "walkout", "best", "belts", "last"];   // tactical is inside Identity
  const PIC = "../assets/img/profile/icons/";   // resolved from the stylesheet (the mask url is read in CSS)
  const ICON = id => id === "mastery" ? `style-${D.style}-mark` : ({ walkout: "walkout", tactical: "tactical", ach: "ach", rank: "rank", belts: "belts", last: "last", best: "best" })[id];
  const DESC = {
    rank: () => [`${D.ranks[0][1]} current`, `${D.ranks[1][1]} highest`, "Size S"],
    ach: () => ["5 pinned badges", "Picked from your career", "Size S"],
    mastery: () => [`${D.mastery[0]} ${D.mastery[1]}`, D.mastery[2], "Size S"],
    walkout: () => [D.song[0], D.song[1], "Size S"],
    tactical: () => [D.levels.map(([k, v]) => `${k} Lv ${v}`).join(" | "), "Levels of your styles", "Size S"],
    belts: () => ["Your title belts", "Biggest one in the middle", "Size L"],
    last: () => [`${D.last.result} vs ${D.last.opp}`, `${D.last.method} ${D.last.time}`, "Size L"],
    best: () => [...D.best.slice(0, 2).map(([l, v]) => `${l} ${v}`), "Size L"]
  };
  function rows() {
    if (!picker) return [];
    const ch = picker.change;
    const ids = ch ? ORDER.filter(id => id === ch || fits(work, picker.p, id, picker.y, ch) || (where(id) && (() => { const w = clone(work); w[picker.p] = w[picker.p].filter(o => o.id !== ch && o.id !== id); return fits(w, picker.p, id, picker.y); })())) : ORDER;
    return ids.map(id => ({ id, shown: !!where(id), here: id === ch }));
  }

  const PITCH = 397, VIEW = 1779 - 16;   // card 380 + gap 17; clip box minus padding
  function scrollTo(i, n) {
    const left = i * PITCH, right = left + 380, max = Math.max(0, n * PITCH - 17 - VIEW);
    if (left < picker.x) picker.x = left; else if (right > picker.x + VIEW) picker.x = right - VIEW;
    picker.x = Math.max(0, Math.min(max, picker.x));
  }
  // browsing keeps the same card row element across renders (user 2026-12-08: holding A / D or the wheel stuttered and
  // snapped back because every step rebuilt the row and restarted its slide): html() leaves a placeholder, after() puts the
  // live row back and glides it from where it is on screen to the new x
  let keep = null;   // { node, x } live .plk section + its on-screen x when the render started
  function pickerHtml(fresh) {
    if (!picker) return "";
    const liveSec = !fresh && fx !== "fx-pk-in" && document.querySelector(".pl .plk:not(.is-out)");
    if (liveSec) {
      keep = { node: liveSec, x: liveSec.scrollLeft };
      return `<div class="plk-scrim"></div><i data-plk-keep></i>`;
    }
    const R = rows();
    const card = (r, i) => {
      const lines = DESC[r.id]();
      return `<div class="plk-card focus-ring${i === picker.row ? " is-focused" : ""}${r.shown ? " is-shown" : ""}" data-pl-row="${i}" data-pl-id="${r.id}" style="--k:${Math.min(6, Math.max(0, i - Math.floor(picker.x / PITCH)))}">
        <i class="plk-ic${r.id === "tactical" ? " is-tall" : ""}" style="--ic:url(${PIC}${ICON(r.id)}.svg)"></i>
        <div class="plk-ct"><b>${esc(C[r.id].label)}</b><span>${lines.map(esc).join("<br>")}</span></div></div>`;
    };
    return `<div class="plk-scrim"></div><section class="plk" data-figma="1184:132995 Slot picker">
      <div class="plk-row">${R.map(card).join("")}</div></section>`;   // a plain scroll box (user 2026-12-09: no fake gradient fade)
  }
  function html(ctx) {
    const f = fx, out = pkOut;
    const body = `${panelHtml("L")}${panelHtml("R")}${menuHtml()}${pickerHtml()}${out}${chooserHtml()}${MC()?.isOpen() ? MC().html(ctx) : ""}`;
    fx = ""; fxIds.clear(); pkOut = "";
    if (leaving.length) { leaving = []; setTimeout(() => document.querySelectorAll(".pl .is-leaving").forEach(n => n.remove()), 240); }
    if (!hold) pvLast = null;
    if (out) setTimeout(() => document.querySelectorAll(".pl .is-out").forEach(n => n.remove()), 200);
    return `<section class="pl${edit ? " is-edit" : ""}${mode || MC()?.isOpen() ? " is-menu" : ""}${hold ? " is-moving" : ""}${f ? " " + f : ""}" data-figma="${edit ? "1184:127747" : "1184:127234"} Profile">
      ${MC()?.profileBgHtml?.() || ""}<i data-pl-char></i>${edit ? `<div class="pl-scrim"></div>` : ""}
      ${body}</section>`;
  }
  function hints(ctx) {
    if (MC()?.isOpen()) return MC().hints(ctx);
    const pad = ctx.device !== "kb";
    let h;
    if (mode) h = [["b", "Back"], ["a", "Select"]];
    else if (!edit) h = [["b", "Close"], ...(hasSong() ? [["a", MC().profileSong().on ? "Pause" : "Play"]] : []), ["y", "History"], ["x", "Edit Profile"], ...(pad ? [] : [["menu", "Options"], ["view", "Friends"]])];
    else if (menu) h = [["b", "Back"], ["a", "Select"]];
    else if (hold) h = [["b", "Cancel"], ["a", { label: "Place", off: !(tgt && fits(work, tgt.p, hold.id, tgt.y, hold.id)) }], ["dall", "Move"]];
    else if (picker) { const r = rows()[picker.row]; h = [["b", "Back"], ["a", { label: !r ? "Pick" : picker.change ? (r.here ? "Keep" : "Place") : r.shown ? "Move" : "Pick", off: !r }], ["dlr", "Browse"]]; }
    else h = [["b", "Cancel"], ["a", "Select"], ["dall", "Move"], ["x", { label: "Remove", off: !focId() }], ["y", "Reset"], [pad ? "menu" : "rs", { label: "Save", off: !dirty(), attrs: "data-pl-save" }]];
    if (ctx.mouse) h = h.filter(([k]) => k !== "dlr" && k !== "dall");
    const set = mode === "choose" ? "loadout.profile.choose" : mode === "manage" ? "loadout.profile.manage" : !edit ? "loadout.profile"
      : menu ? "loadout.profile.menu" : hold ? "loadout.profile.move" : picker ? "loadout.profile.picker" : "loadout.profile.edit";
    return `<nav class="hint-bar tl-hints" data-hint-set="${set}">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set })).join("")}</nav>`;
  }
  //#endregion

  //#region [Actions]
  const firstFoc = () => { const s = stops("L"); return s.length ? { p: "L", y: s[0].y } : null; };
  function enter() { fx = "fx-edit-in"; mode = null; menu = null; hold = null; tgt = null; edit = true; work = clone(saved); picker = null; foc = ME() ? null : firstFoc(); }
  function leave() { fx = "fx-edit-out"; menu = null; hold = null; tgt = null; edit = false; picker = null; foc = null; work = clone(saved); }
  function save() { fx = "fx-edit-out"; menu = null; hold = null; tgt = null; saved = clone(work); if (PLAYER()) PLAYER().set({ profileLayout: clone(saved) }); else try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode */ } edit = false; picker = null; foc = null; toast("Layout saved"); }
  function tryApply(next, ctx) {
    if (!valid(next)) { ctx.rumble(80, .4); toast("Not enough space there"); return false; }
    work = next; ctx.rumble(40, .2); return true;
  }
  function removeAt(p, y, ctx) {
    const o = at(p, y); if (!o) return;
    const next = clone(work); next[p] = next[p].filter(x => x.y !== y);
    if (tryApply(next, ctx)) { foc = { p, y }; leaving.push({ p, y, id: o.id }); fx = "fx-free"; }   // the space it leaves is a free block at the same y
  }
  // drop the held element at tgt (only where it fits)
  function drop(ctx) {
    if (!hold || !tgt) return;
    if (!fits(work, tgt.p, hold.id, tgt.y, hold.id)) { ctx.rumble(80, .4); toast("Not enough space here"); return; }
    const next = clone(work);
    for (const p of ["L", "R"]) next[p] = next[p].filter(o => o.id !== hold.id);
    next[tgt.p].push({ id: hold.id, y: tgt.y });
    if (tryApply(next, ctx)) { fxIds.add(hold.id); if (hold.from) leaving.push({ ...hold.from, id: hold.id }); foc = { ...tgt }; hold = null; tgt = null; }
  }
  function cancelHold() { if (hold && hold.from) foc = { ...hold.from }; else if (tgt) foc = { ...tgt }; hold = null; tgt = null; }
  function startHold(id, p, y) { hold = { id, from: where(id) }; const ys = spots(p); tgt = { p, y: ys.length ? nearest(ys, y) : y }; menu = null; }
  function runMenu(row, ctx) {
    const r = menuRows()[row]; if (!r) return;
    const { p, y } = foc, id = focId(); menu = null;
    if (r.id === "change") openPicker(p, y, id);
    else if (r.id === "move") { startHold(id, p, y); ctx.rumble(40, .2); }
    else if (r.id === "manage") { const back = { p, y }; MC().open(id, () => { foc = back; }); }   // back = layout editor, same block focused
    else if (r.id === "remove") removeAt(p, y, ctx);
  }
  // A on a stop: block -> context menu; free space -> picker
  function selectStop(p, y) { foc = { p, y }; if (at(p, y)) { menu = { row: ME() ? -1 : 0 }; fx = "fx-menu"; } else openPicker(p, y, null); }
  function focusChoice(row) {
    if (chRow === row) return;
    chRow = row;
    document.querySelectorAll("#tlOverlay .pe-cards [data-pe-card]").forEach(card => {
      card.classList.toggle("is-focused", +card.dataset.peCard === row);
    });
  }
  function chooseEdit(k, ctx) {
    if (k === 0) { enter(); ctx.rumble(40, .2); }
    else { mode = null; MC().open("ach", () => { mode = "choose"; chRow = 1; fx = "fx-pe"; }); }   // first tab (Achievements; Name card tab removed 2026-12-08); back = edit menu
  }
  function openPicker(p, y, change) {
    picker = { p, y, change, row: ME() ? -1 : 0, x: 0 }; fx = "fx-pk-in";
    if (!ME()) { const r = rows(), k = r.findIndex(x => x.here); picker.row = k >= 0 ? k : 0; scrollTo(picker.row, r.length); }
  }
  function choose(row, ctx) {
    const r = rows()[row]; if (!r) return;
    const { p, y, change } = picker;
    if (!change) { closePicker(); startHold(r.id, p, y); ctx.rumble(40, .2); return; }   // free space: hold it, the player picks the spot
    if (r.here) { closePicker(); return; }
    const next = clone(work);
    for (const q of ["L", "R"]) next[q] = next[q].filter(o => o.id !== r.id && o.id !== change);
    next[p].push({ id: r.id, y });
    if (tryApply(next, ctx)) { fxIds.add(r.id); leaving.push({ p, y, id: change }); closePicker(); foc = { p, y }; }
  }
  function askCancel(ctx) {
    if (!dirty() || !window.MTX_UI?.dialog) { leave(); return; }
    window.MTX_UI.dialog.open({ title: "Discard changes?", body: "Your layout changes are not saved. Leave Edit Layout and lose them?",
      primary: "Discard", secondary: "Keep editing", onPrimary: () => { leave(); ctx.render(); }, onSecondary: () => {}, onClose: () => {} });
  }
  function askReset(ctx) {
    if (JSON.stringify(work) === JSON.stringify(DEFAULT)) { ctx.rumble(40, .2); toast("Already the default layout"); return; }
    window.MTX_UI?.dialog?.open({ title: "Reset to default?", body: "Every block goes back to the default layout. Nothing is saved until you press Save.",
      primary: "Reset", secondary: "Cancel", onPrimary: () => { work = clone(DEFAULT); fx = "fx-reset"; foc = ME() ? null : firstFoc(); ctx.render(); }, onSecondary: () => {}, onClose: () => {} });
  }
  //#endregion

  //#region [Input]
  // true requests a redraw; "in-place" consumes input with the existing DOM.
  const hasSong = () => !!where("walkout") && !!MC()?.profileSong?.() && !MC().profileSong().locked;
  function playSong(ctx) { MC()?.toggleProfileSong?.(() => ctx.render()); ctx.rumble?.(30, .15); ctx.render(); }
  function handle(a, ctx) {
    if (MC()?.isOpen()) return MC().handle(a, ctx);
    if (!edit) {
      if (mode === "choose") {
        if (a === "back") mode = null;
        else if (a === "a" && chRow >= 0) chooseEdit(chRow, ctx);
        else {
          if (a === "left" || a === "right") focusChoice(a === "left" ? 0 : 1);
          else if (a === "a") focusChoice(0);
          return "in-place";
        }
        return true;
      }
      if (mode === "manage") {
        const n = MANAGE().length;
        if (a === "back") { mode = "choose"; fx = "fx-pe"; }
        else if (a === "up" || a === "down") mgRow = mgRow < 0 ? 0 : (mgRow + (a === "up" ? n - 1 : 1)) % n;
        else if (a === "a" && mgRow >= 0) toast(`${MANAGE()[mgRow].label} settings are not in this prototype yet`);
        return true;
      }
      if (a === "a" && hasSong()) { playSong(ctx); return true; }   // A / Space = play / pause the Walkout song (user 2026-12-09)
      if (a === "x") { MC()?.stopProfileSong?.(); mode = "choose"; chRow = ME() ? -1 : 0; fx = "fx-pe"; ctx.rumble(40, .2); return true; }
      return false;
    }
    if (picker) {
      const n = rows().length;
      if (a === "back") closePicker();
      else if (a === "left" || a === "right") { picker.row = picker.row < 0 ? 0 : Math.max(0, Math.min(n - 1, picker.row + (a === "left" ? -1 : 1))); scrollTo(picker.row, n); }
      else if (a === "a") { if (picker.row >= 0) choose(picker.row, ctx); }
      return true;   // everything else is swallowed while the picker is open
    }
    if (menu) {
      const n = menuRows().length;
      if (a === "back") menu = null;
      else if (a === "up" || a === "down") menu.row = menu.row < 0 ? 0 : (menu.row + (a === "up" ? n - 1 : 1)) % n;
      else if (a === "a" && menu.row >= 0) runMenu(menu.row, ctx);
      return true;
    }
    if (hold) {
      if (a === "back") cancelHold();
      else if (a === "a") drop(ctx);
      else if (a === "up" || a === "down") { const ys = spots(tgt.p), k = ys.indexOf(tgt.y), j = k < 0 ? ys.indexOf(nearest(ys, tgt.y)) : k + (a === "up" ? -1 : 1); if (ys[j] != null) tgt = { p: tgt.p, y: ys[j] }; }
      else if (a === "left" || a === "right") { const q = a === "left" ? "L" : "R", ys = spots(q); if (q !== tgt.p && ys.length) tgt = { p: q, y: nearest(ys, tgt.y) }; }
      return true;   // Save, Reset, Remove wait until it is placed
    }
    if (a === "back") { askCancel(ctx); return true; }
    // Save = Start on the controller (Tab / R on keyboard); Options and Friends stay shut while editing (user 2026-12-08)
    if (a === "menu" || a === "rs") { if (dirty()) save(); else ctx.rumble(40, .2); return true; }
    if (a === "view") return true;
    if (a === "y") { askReset(ctx); return true; }
    if (!foc) { if (["up", "down", "left", "right", "a"].includes(a)) foc = firstFoc(); return true; }
    if (a === "up" || a === "down") { const s = stops(foc.p).map(o => o.y), k = s.indexOf(foc.y), j = k < 0 ? s.indexOf(nearest(s, foc.y)) : Math.max(0, Math.min(s.length - 1, k + (a === "up" ? -1 : 1))); if (s[j] != null) foc = { p: foc.p, y: s[j] }; }
    else if (a === "left" || a === "right") { const q = a === "left" ? "L" : "R", s = stops(q).map(o => o.y); if (q !== foc.p && s.length) foc = { p: q, y: nearest(s, foc.y) }; }
    else if (a === "a") selectStop(foc.p, foc.y);
    else if (a === "x") removeAt(foc.p, foc.y, ctx);
    return true;   // tabs (lt / rt), History (y) etc. are locked while editing
  }
  // mouse: pointer inside a panel -> landing spot for the held element
  function mouseTarget(e) {
    const pn = e.target.closest?.("[data-pl-panel]") || document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset?.plPanel);
    if (!pn) return null;
    const r = pn.getBoundingClientRect(), k = r.height / PANEL_H, h = C[hold.id].h;
    // snap to the + Add block nearest the pointer (user 2026-12-08), same spots as the controller
    const p = pn.dataset.plPanel, ys = spots(p);
    if (!ys.length) return null;
    return { p, y: nearest(ys, (e.clientY - r.top) / k - Math.min(h, SH) / 2) };
  }
  function click(e, ctx) {
    if (MC()?.isOpen()) return MC().click(e, ctx);
    if (!edit && mode) {
      const c = e.target.closest("[data-pe-card]"), r = e.target.closest("[data-pe-row]");
      if (c) { chRow = +c.dataset.peCard; chooseEdit(chRow, ctx); }
      else if (mode === "choose") return "in-place";
      else if (r) { mgRow = +r.dataset.peRow; toast(`${MANAGE()[mgRow].label} settings are not in this prototype yet`); }
      return true;
    }
    if (!edit && e.target.closest("[data-pl-play]")) { playSong(ctx); return true; }
    if (!edit) return false;
    if (e.target.closest("[data-tl-tab]")) { ctx.rumble(80, .4); return true; }   // tabs locked in edit mode
    if (picker) {
      const r = e.target.closest("[data-pl-row]");
      if (r) { choose(+r.dataset.plRow, ctx); return true; }
      if (!e.target.closest(".plk")) closePicker();   // click outside the card row closes it
      return true;
    }
    if (menu) {
      const r = e.target.closest("[data-pl-act]");
      if (r) runMenu(+r.dataset.plAct, ctx); else menu = null;   // click outside closes it
      return true;
    }
    if (hold) { const t = mouseTarget(e); if (t) { tgt = t; drop(ctx); } else cancelHold(); return true; }
    const st = e.target.closest("[data-pl-stop]");
    if (st) { const [p, y] = st.dataset.plStop.split(":"); selectStop(p, +y); return true; }
    return !!e.target.closest(".pl");
  }
  function wake() {
    if (MC()?.isOpen()) { MC().wake(); return; }
    if (mode === "choose") { if (chRow < 0) focusChoice(0); return true; }
    if (mode === "manage" && mgRow < 0) mgRow = 0; if (menu && menu.row < 0) menu.row = 0;
    if (edit && !picker && !hold && !foc) foc = firstFoc();
    if (picker && picker.row < 0) { picker.row = 0; scrollTo(0, rows().length); }
  }

  // mouse: hover picks (never scrolls); the held element follows the pointer
  // Fighter: the same character as every screen (Dev > 3D mode: 2D art | 3D model | video clip, components/character3d.js).
  // One host node lives across renders: it goes back into each new render in the same task, so the clip never pauses.
  let charHost = null;
  function mountChar(view) {
    const slot = view.querySelector("[data-pl-char]");
    if (!slot) return;
    if (!charHost) {
      charHost = document.createElement("div");
      charHost.className = "pl-fighter pl-char";
      charHost.setAttribute("aria-hidden", "true");
      charHost.innerHTML = `<img class="pl-char__2d" src="${IMG}char-lobby.webp" alt="">`;
    }
    slot.replaceWith(charHost);
    window.MTX_CHARACTER3D?.attach?.(charHost, null, { video: true });
  }
  // (was a second "leave": it overrode the Edit Layout leave() above, so Cancel / Discard never left edit mode)
  function leaveChar() { if (charHost) window.MTX_CHARACTER3D?.detach?.(); }
  function restorePicker(view) {
    const slot = view?.querySelector?.("[data-plk-keep]"); if (!slot || !keep) { keep = null; syncPickerScroll(view); return; }
    const { node, x } = keep; keep = null;
    slot.replaceWith(node);
    node.querySelectorAll("[data-pl-row]").forEach(c => c.classList.toggle("is-focused", +c.dataset.plRow === picker.row));
    node.scrollLeft = x;   // re-attaching resets the scroll box: put it back where it was on screen
    lastX = picker.x; glide();
  }
  // follow the focused card at once on every A / D step (user 2026-12-09: holding A / D only scrolled after release: a native
  // smooth scroll restarted on every key repeat and barely moved). Own glide: each frame closes 30% of the gap to picker.x, so
  // it starts moving on the first frame and simply retargets when the focus moves again
  let glideRaf = 0;
  function glide() {
    if (glideRaf) return;
    const step = () => {
      const sec = document.querySelector(".pl .plk:not(.is-out)");
      if (!sec || !picker) { glideRaf = 0; return; }
      const d = picker.x - sec.scrollLeft;
      if (Math.abs(d) < 1) { sec.scrollLeft = picker.x; glideRaf = 0; return; }
      sec.scrollLeft += Math.sign(d) * Math.max(1, Math.abs(d) * .3); glideRaf = requestAnimationFrame(step);
    };
    glideRaf = requestAnimationFrame(step);
  }
  // a freshly built picker (or the one fading out) starts at its scroll x
  function syncPickerScroll(view) {
    view?.querySelectorAll?.(".pl .plk").forEach(sec => { sec.scrollLeft = sec.classList.contains("is-out") ? lastX : (picker ? picker.x : 0); });
  }
  function after(view, ctx) {
    restorePicker(view);
    mountChar(view);
    MC()?.after(view, ctx);
    const enteringCards = view?.querySelector(".pl.fx-pe .pe-cards");
    if (enteringCards) window.MTX_UI?.motion?.enterRow(enteringCards, view.closest("#tlOverlay"));
    if (bound) return;
    bound = true;
    const root = document.getElementById("tlOverlay");
    const live = () => window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 0 && (edit || !!mode) && !MC()?.isOpen();
    window.MTX_POINTER?.hoverPick?.(root, "[data-pl-stop],[data-pl-row],[data-pl-act],[data-pe-card],[data-pe-row]", el => {
      const d = el.dataset;
      if (d.peCard != null) { focusChoice(+d.peCard); return; }
      if (d.peRow != null) { if (mgRow !== +d.peRow) { mgRow = +d.peRow; ctx.render(); } return; }
      if (d.plAct != null) { if (menu && menu.row !== +d.plAct) { menu.row = +d.plAct; ctx.render(); } return; }
      if (menu || hold) return;
      if (d.plRow != null) { if (picker && picker.row !== +d.plRow) { picker.row = +d.plRow; ctx.render(); } return; }
      if (picker) return;
      const [p, y] = d.plStop.split(":");
      if (!foc || foc.p !== p || foc.y !== +y) { foc = { p, y: +y }; ctx.render(); }
    }, { when: live });
    root?.addEventListener("mousemove", e => {
      if (!live() || !hold || menu || picker) return;
      const t = mouseTarget(e);
      if (t && (!tgt || t.p !== tgt.p || t.y !== tgt.y)) { tgt = t; ctx.render(); }
    });
    // mouse wheel scrolls the card row (hover never scrolls it)
    root?.addEventListener("wheel", e => {
      if (!live() || !picker || !e.target.closest(".plk")) return;
      e.preventDefault();
      const sec = e.target.closest(".plk"), max = sec.scrollWidth - sec.clientWidth;   // vertical wheel scrolls the row sideways
      picker.x = lastX = Math.max(0, Math.min(max, picker.x + (e.deltaY || e.deltaX))); sec.scrollLeft = picker.x;
    }, { passive: false });
    // scrollbar drag: the box is the truth while the pointer holds it (a glide from A / D never writes back, so it can not lag)
    let dragPk = false;
    root?.addEventListener("pointerdown", e => { dragPk = !!e.target.closest?.(".plk"); });
    window.addEventListener("pointerup", () => { dragPk = false; });
    root?.addEventListener("scroll", e => { if (dragPk && picker && e.target.classList?.contains("plk") && !e.target.classList.contains("is-out")) picker.x = lastX = e.target.scrollLeft; }, true);
  }
  //#endregion

  // Reset player (dev panel) or another change to the player's layout: pick it up when not editing
  PLAYER()?.on((st, ch) => { if (edit) return; const l = ok(st.profileLayout) ? st.profileLayout : DEFAULT; if (JSON.stringify(l) !== JSON.stringify(saved)) { saved = clone(l); work = clone(l); } });
  window.MTX_PROFILE_LAYOUT = {
    html, hints, handle, click, after, wake, leave: () => { MC()?.stopProfileSong?.(); leaveChar(); },
    editing: () => edit || !!mode || !!MC()?.isOpen(),
    cardHtml: id => `<div class="pl-slot is-fixed" style="position:relative;height:${C[id].h}px">${contentHtml(id)}</div>`,
    state: () => ({ edit, foc, picker, hold, tgt, menu, work: clone(work), saved: clone(saved), dirty: dirty() }),
    reset: () => { saved = clone(DEFAULT); work = clone(DEFAULT); PLAYER()?.set({ profileLayout: null }); try { localStorage.removeItem(KEY); } catch { /* */ } },
    data: { C, DEFAULT }
  };
})();
