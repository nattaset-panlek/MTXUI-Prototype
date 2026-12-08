/* Tactical Loadout overlay, Profile tab (page 0): container layout + Edit Layout (2026-12-08).
   Figma eKm2meOcqHG0cFBt4eoWQr, group "Profile Edit Layout - flow" 1184:131999: 1 Normal 1184:127234, 2 Edit 1184:127747,
   3 Picker 1184:128260, 4 Mouse drag 1184:128773, 5 Empty Ghost edit 1184:129286, 6 Empty Ghost normal 1184:129799,
   7 Cancel 1184:130312, 8 Reset 1184:130825. Empty Ghost set 1184:131996.
   Panels 590 x 850 at x 77 / 1253, y 140, gap 10. S contents 90..132 tall, L contents 200.
   Name card + Fight record are fixed at the top of the left panel (user 2026-12-08: not editable).
   Art = Figma exports without the data texts (assets/img/profile/content/*.webp); texts come from PF data below.
   screen-loadout.js calls (page 0 only): html(ctx), hints(ctx), handle(a, ctx), click(e, ctx), after(view, ctx), wake(), editing().
   ctx = { glyph, esc, rumble, device, mouse, render }.
   Saved layout: localStorage "mtx.profile.layout.v1". Dev: MTX_PROFILE_LAYOUT.reset(). */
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
    mastery: ["Phra Nakorn", "Lv 12", "Combo Emblem x7"],
    best: [["Fastest K.O.", "0:42"], ["Win Streak", "9"], ["Highest Combo", "14"]]
  };
  // content catalogue: size class S / L, real height, fixed = never edited, ghost = may repeat
  const C = {
    name:     { label: "Name card", size: "S", h: 110, fixed: true },
    record:   { label: "Fight record", size: "S", h: 132, fixed: true },
    tactical: { label: "Tactical style", size: "S", h: 90 },
    ach:      { label: "Achievements", size: "S", h: 110 },
    walkout:  { label: "Walkout song", size: "S", h: 90 },
    rank:     { label: "Competitive rank", size: "S", h: 90 },
    mastery:  { label: "Style mastery", size: "S", h: 90 },
    belts:    { label: "Championship belts", size: "L", h: 200 },
    last:     { label: "Last fight", size: "L", h: 200 },
    best:     { label: "Career best", size: "L", h: 200 },
    ghostS:   { label: "Empty Ghost", size: "S", h: 90, ghost: true },
    ghostL:   { label: "Empty Ghost", size: "L", h: 200, ghost: true }
  };
  const FIXED = ["name", "record"];
  const DEFAULT = { L: ["tactical", "ach", "walkout"], R: ["belts", "last"] };
  const KEY = "mtx.profile.layout.v1";
  const PANEL_X = { L: 77, R: 1253 }, TOP = 140;
  //#endregion

  //#region [State]
  const clone = o => JSON.parse(JSON.stringify(o));
  let saved = clone(DEFAULT);
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Array.isArray(o.L) && Array.isArray(o.R) && valid(o)) saved = o; } catch { /* no storage */ }
  let work = clone(saved);
  let edit = false;
  let foc = null;           // { p: "L" | "R", i } focused slot (i = list length -> Add slot); null = nothing (opened by mouse)
  let picker = null;        // { p, i, size, row } while the content picker is open
  let drag = null;          // mouse drag { p, i, x0, y0, on, el, over }
  let skipClick = false, bound = false;
  //#endregion

  //#region [Helpers]
  const ME = () => !!window.MTX_POINTER?.isMouse?.();
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const listOf = (lay, p) => p === "L" ? [...FIXED, ...lay.L] : lay.R;
  const used = list => list.reduce((a, id) => a + C[id].h, 0) + Math.max(0, list.length - 1) * GAP;
  const freeOf = (lay, p) => { const l = listOf(lay, p); return PANEL_H - used(l) - (l.length ? GAP : 0); };
  function valid(lay) {
    const ids = [...lay.L, ...lay.R];
    if (ids.some(id => !C[id] || C[id].fixed)) return false;
    const real = ids.filter(id => !C[id].ghost);
    return new Set(real).size === real.length && used(listOf(lay, "L")) <= PANEL_H && used(listOf(lay, "R")) <= PANEL_H;
  }
  const dirty = () => JSON.stringify(work) !== JSON.stringify(saved);
  const hasAdd = p => freeOf(work, p) >= C.ghostS.h;
  const off = p => p === "L" ? FIXED.length : 0;                 // focus index -> editable list index
  const editable = p => p === "L" ? work.L : work.R;
  const count = p => editable(p).length + (hasAdd(p) ? 1 : 0);   // focus stops (slots + Add slot)
  const slotId = (p, i) => editable(p)[i];
  const where = id => { for (const p of ["L", "R"]) { const i = editable(p).indexOf(id); if (i >= 0) return { p, i }; } return null; };
  const toast = t => window.MTX?.api?.toast?.(t);
  //#endregion

  //#region [Content HTML]
  const t = (cls, x, y, txt, w) => `<span class="pl-t ${cls}" style="left:${x}px;top:${y}px${w ? `;width:${w}px` : ""}">${esc(txt)}</span>`;
  const head = txt => `<div class="pl-head"><b>${esc(txt)}</b><i></i></div>`;
  const box = (x, y, w, h, inner = "") => `<div class="pl-box" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${inner}</div>`;
  function contentHtml(id) {
    const c = C[id];
    switch (id) {
      case "name": return `<img class="pl-art" src="${PC}name.webp" alt="">${t("pl-name", 18, 13, D.name)}${t("pl-aka", 54, 72, D.title)}${t("pl-id is-r", 474, 74, D.tag, 100)}`;
      case "record": return `<img class="pl-art" src="${PC}record.webp" alt="">${t("pl-ovr is-c", 16, 66, D.overall, 121)}${t("pl-v40 is-c", 196, 74, D.record, 222)}${t("pl-v40 is-c", 483, 74, D.ko, 85)}`;
      case "tactical": return `<img class="pl-art" src="${PC}tactical.webp" alt="">${D.levels.map(([, v], i) => t("pl-lv", [132, 344, 550][i], 44, v)).join("")}`;
      case "ach": return `<img class="pl-art" src="${PC}ach.webp" alt="Achievements">`;
      case "walkout": return `${head("Walkout song")}<img class="pl-art is-body" src="${PC}walkout.webp" alt="">${t("pl-song", 125, 33, D.song[0])}${t("pl-song2", 125, 52, D.song[1])}`;
      case "belts": return `${head("Championship belts")}<img class="pl-art is-body" src="${PC}belts.webp" alt="Championship belts">`;
      case "last": { const L = D.last; return `<img class="pl-art" src="${PC}last.webp" alt="">${t("pl-win", 20, 45, L.result, 206)}${t("pl-mode", 22, 98, L.mode)}${t("pl-opp", 240, 38, L.opp, 200)}${t("pl-opp2", 240, 72, L.oppRank, 200)}${t("pl-time is-r", 440, 44, L.time, 130)}${t("pl-meth is-r", 440, 93, L.method, 130)}${L.slots.map(([, v], i) => t("pl-sv", Math.round(16 + i * 150.3), 166, v)).join("")}`; }
      case "rank": return `${head("Competitive rank")}${D.ranks.map(([img, n, s], i) => box(i * 300, 23, 290, 67, `<img class="pl-badge" src="${IMG}badges/${img}.webp" alt="">${t("pl-rk", 68, 15, n)}${t("pl-sub", 68, 38, s)}`)).join("")}`;
      case "mastery": return `${head("Style mastery")}${box(0, 23, PW, 67, `${t("pl-rk", 20, 14, D.mastery[0])}${t("pl-sub", 20, 38, D.mastery[2])}${t("pl-rk is-r", 390, 22, D.mastery[1], 180)}`)}`;
      case "best": return `${head("Career best")}${D.best.map(([l, v], i) => box(0, 23 + i * 60, PW, 52, `${t("pl-bl", 20, 16, l)}${t("pl-bv is-r", 390, 12, v, 180)}`)).join("")}`;
      default: return c.ghost ? `<div class="pl-ghost"><b>Empty Ghost</b><span>Space kept on purpose</span></div>` : "";
    }
  }
  //#endregion

  //#region [Builders]
  function panelHtml(p) {
    const list = listOf(work, p), o = off(p);
    const slots = list.map((id, k) => {
      const i = k - o, fixed = k < o;
      const cls = ["pl-slot", C[id].ghost ? "is-ghost" : "", fixed ? "is-fixed" : "",
        edit && !fixed && foc && foc.p === p && foc.i === i && !picker ? "is-focus" : "",
        edit && picker && picker.p === p && picker.i === i ? "is-sel" : "",
        drag?.on && drag.p === p && drag.i === i ? "is-src" : "",
        drag?.on && drag.over && drag.over.p === p && drag.over.i === i ? "is-drop" : ""].filter(Boolean).join(" ");
      return `<div class="${cls}" ${fixed ? "" : `data-pl-slot="${p}:${i}"`} style="height:${C[id].h}px" data-pl-id="${id}">${contentHtml(id)}${edit && !fixed ? `<i class="pl-outline"></i>` : ""}</div>`;
    }).join("");
    const free = freeOf(work, p), ai = editable(p).length;
    const add = edit && hasAdd(p) ? `<div class="pl-add${foc && foc.p === p && foc.i === ai && !picker ? " is-focus" : ""}${picker && picker.p === p && picker.i === ai ? " is-sel" : ""}${drag?.on && drag.over && drag.over.p === p && drag.over.i === ai ? " is-drop" : ""}" data-pl-slot="${p}:${ai}" style="height:${free}px"><b>+ Add slot</b></div>` : "";
    return `<div class="pl-panel" data-pl-panel="${p}" style="left:${PANEL_X[p]}px;top:${TOP}px">${slots}${add}</div>`;
  }
  // picker rows for a slot: Empty Ghost first, then every content of that size (NEW / IN USE / IN THIS SLOT)
  function rows() {
    if (!picker) return [];
    const cur = slotId(picker.p, picker.i);
    const ids = Object.keys(C).filter(id => !C[id].fixed && !C[id].ghost && C[id].size === picker.size);
    const mark = id => id === cur ? "In this slot" : where(id) ? "In use" : "New";
    return [{ id: picker.size === "S" ? "ghostS" : "ghostL", mark: "Keep space" }, ...ids.map(id => ({ id, mark: mark(id) }))];
  }
  function pickerHtml(ctx) {
    if (!picker) return "";
    const R = rows();
    const tab = (s, lab) => `<span class="pl-tab tl-tab${picker.size === s ? " is-active" : ""}${sizeFits(s) ? "" : " is-off"}" data-pl-size="${s}">${lab}</span>`;
    return `<section class="pl-picker" data-figma="1184:128260 Picker">
      <div class="pl-head"><b>Choose content</b><i></i></div>
      <nav class="pl-tabs">${ctx.glyph("lt")}${tab("S", "S 90")}${tab("L", "L 200")}${ctx.glyph("rt")}</nav>
      <div class="pl-rows">${R.map((r, i) => `<div class="pl-row${i === picker.row ? " is-focus" : ""}${r.mark === "In use" || r.mark === "In this slot" ? " is-used" : ""}" data-pl-row="${i}">
        <b>${esc(C[r.id].label)}</b><span class="pl-mark${r.mark === "New" ? " is-new" : ""}">${esc(r.mark)}</span></div>`).join("")}</div>
      <p class="pl-note">Picking an item in use swaps the two slots.</p></section>`;
  }
  function html(ctx) {
    return `<section class="pl${edit ? " is-edit" : ""}${drag?.on ? " is-drag" : ""}" data-figma="${edit ? "1184:127747" : "1184:127234"} Profile">
      <img class="pl-fighter" src="${IMG}cc-character.webp" alt="Fighter">${edit ? `<div class="pl-scrim"></div>` : ""}
      ${panelHtml("L")}${panelHtml("R")}${pickerHtml(ctx)}</section>`;
  }
  function hints(ctx) {
    const pad = ctx.device !== "kb";
    let h;
    if (!edit) h = [["b", "Close"], ["a", { label: "Select", off: true }], ["y", "History"], ["x", "Edit Layout"], ...(pad ? [] : [["menu", "Options"], ["view", "Friends"]])];
    else if (picker) h = [["b", "Back"], ["a", "Place"], ["dall", "Move"], ["lt+rt", "Size"]];
    else {
      const id = foc && slotId(foc.p, foc.i);
      h = [["b", "Cancel"], ["a", "Select"], ["dall", "Move"], ["x", { label: id && C[id].ghost ? "Remove slot" : "Remove", off: !id }], ["y", "Reset"], [pad ? "view" : "rs", { label: "Save", off: !dirty(), attrs: "data-pl-save" }]];
    }
    if (ctx.mouse) h = h.filter(([k]) => k !== "lt+rt" && k !== "dall");
    const set = !edit ? "loadout.profile" : picker ? "loadout.profile.picker" : "loadout.profile.edit";
    return `<nav class="hint-bar tl-hints" data-hint-set="${set}">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set })).join("")}</nav>`;
  }
  //#endregion

  //#region [Actions]
  function enter() { edit = true; work = clone(saved); picker = null; foc = ME() ? null : { p: "L", i: 0 }; }
  function leave() { edit = false; picker = null; foc = null; drag = null; work = clone(saved); }
  function save() { saved = clone(work); try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode */ } edit = false; picker = null; foc = null; toast("Layout saved"); }
  function tryApply(next, ctx) {
    if (!valid(next)) { ctx.rumble(80, .4); toast("Not enough space in that panel"); return false; }
    work = next; ctx.rumble(40, .2); return true;
  }
  // put content id into slot (p, i): i = list length -> new slot; in use elsewhere -> swap (or move when filling Add slot)
  function place(p, i, id, ctx) {
    const next = clone(work), L = p === "L" ? next.L : next.R, cur = L[i];
    if (cur === id) return true;
    const w = C[id].ghost ? null : where(id);
    if (w) {
      const W = w.p === "L" ? next.L : next.R;
      if (cur == null) W.splice(w.i, 1); else W[w.i] = cur;
    }
    if (cur == null) L.push(id); else L[i] = id;
    return tryApply(next, ctx);
  }
  function remove(p, i, ctx) {
    const id = slotId(p, i); if (!id) return;
    const next = clone(work), L = p === "L" ? next.L : next.R;
    if (C[id].ghost) L.splice(i, 1); else L[i] = C[id].size === "S" ? "ghostS" : "ghostL";
    if (tryApply(next, ctx)) foc = { p, i: Math.min(i, count(p) - 1) };
  }
  // size tab: the other size only when it fits that slot
  function sizeFits(s) {
    if (!picker) return false;
    const cur = slotId(picker.p, picker.i), list = listOf(work, picker.p);
    const h = s === "S" ? C.ghostS.h : C.ghostL.h;
    const without = cur ? used(list) - C[cur].h : used(list) + (list.length ? GAP : 0);
    return without + h <= PANEL_H;
  }
  function openPicker(p, i) {
    const cur = slotId(p, i);
    let size = cur ? C[cur].size : freeOf(work, p) >= C.ghostL.h ? "L" : "S";
    picker = { p, i, size, row: ME() ? -1 : 0 };
    if (!ME()) { const r = rows(), k = r.findIndex(x => x.id === cur); picker.row = k >= 0 ? k : 0; }
  }
  function choose(row, ctx) {
    const r = rows()[row]; if (!r) return;
    const { p, i } = picker;
    if (place(p, i, r.id, ctx)) { picker = null; foc = { p, i: Math.min(i, count(p) - 1) }; }
  }
  function askCancel(ctx) {
    if (!dirty() || !window.MTX_UI?.dialog) { leave(); return; }
    window.MTX_UI.dialog.open({ title: "Discard changes?", body: "Your layout changes are not saved. Leave Edit Layout and lose them?",
      primary: "Discard", secondary: "Keep editing", onPrimary: () => { leave(); ctx.render(); }, onSecondary: () => {}, onClose: () => {} });
  }
  function askReset(ctx) {
    if (JSON.stringify(work) === JSON.stringify(DEFAULT)) { ctx.rumble(40, .2); toast("Already the default layout"); return; }
    window.MTX_UI?.dialog?.open({ title: "Reset to default?", body: "Every slot goes back to the default layout. Nothing is saved until you press Save.",
      primary: "Reset", secondary: "Cancel", onPrimary: () => { work = clone(DEFAULT); foc = ME() ? null : { p: "L", i: 0 }; ctx.render(); }, onSecondary: () => {}, onClose: () => {} });
  }
  // left / right between panels: nearest slot by height
  function crossTo(p) {
    const yOf = (q, i) => { const l = listOf(work, q); let y = 0; for (let k = 0; k < off(q) + i && k < l.length; k++) y += C[l[k]].h + GAP; return y; };
    const y = yOf(foc.p, foc.i); let best = 0, d = 1e9;
    for (let i = 0; i < count(p); i++) { const e = Math.abs(yOf(p, i) - y); if (e < d) { d = e; best = i; } }
    foc = { p, i: best };
  }
  //#endregion

  //#region [Input]
  // returns true when the action was used here
  function handle(a, ctx) {
    if (!edit) {
      if (a === "x") { enter(); ctx.rumble(40, .2); return true; }
      return false;
    }
    if (picker) {
      const n = rows().length;
      if (a === "back") picker = null;
      else if (a === "up" || a === "down") picker.row = picker.row < 0 ? 0 : (picker.row + (a === "up" ? n - 1 : 1)) % n;
      else if (a === "lt" || a === "rt") { const s = picker.size === "S" ? "L" : "S"; if (sizeFits(s)) { picker.size = s; picker.row = 0; } else ctx.rumble(80, .4); }
      else if (a === "a") { if (picker.row >= 0) choose(picker.row, ctx); }
      return true;   // everything else is swallowed while the picker is open
    }
    if (a === "back") { askCancel(ctx); return true; }
    if (a === "view" || a === "rs") { if (dirty()) save(); else ctx.rumble(40, .2); return true; }
    if (a === "y") { askReset(ctx); return true; }
    if (a === "menu") return false;   // Options still opens
    if (!foc) { if (["up", "down", "left", "right", "a"].includes(a)) foc = { p: "L", i: 0 }; return true; }
    if (a === "up" || a === "down") { const n = count(foc.p); foc.i = (foc.i + (a === "up" ? n - 1 : 1)) % n; }
    else if (a === "left" || a === "right") { const q = a === "left" ? "L" : "R"; if (q !== foc.p && count(q)) crossTo(q); }
    else if (a === "a") openPicker(foc.p, foc.i);
    else if (a === "x") remove(foc.p, foc.i, ctx);
    return true;   // tabs (lt / rt), History (y) etc. are locked while editing
  }
  function click(e, ctx) {
    if (!edit) return false;
    if (skipClick) { skipClick = false; return true; }
    if (e.target.closest("[data-tl-tab]")) { ctx.rumble(80, .4); return true; }   // tabs locked in edit mode
    if (picker) {
      const s = e.target.closest("[data-pl-size]"), r = e.target.closest("[data-pl-row]");
      if (s) { if (sizeFits(s.dataset.plSize)) { picker.size = s.dataset.plSize; picker.row = -1; } else ctx.rumble(80, .4); return true; }
      if (r) { choose(+r.dataset.plRow, ctx); return true; }
      if (!e.target.closest(".pl-picker")) picker = null;   // click outside the picker closes it
      return true;
    }
    const sl = e.target.closest("[data-pl-slot]");
    if (sl) { const [p, i] = sl.dataset.plSlot.split(":"); foc = { p, i: +i }; openPicker(p, +i); return true; }
    return !!e.target.closest(".pl");
  }
  function wake() { if (edit && !picker && !foc) foc = { p: "L", i: 0 }; if (picker && picker.row < 0) picker.row = 0; }

  // mouse: hover picks (never scrolls), drag a slot onto another = swap, onto Add slot = move there
  function after(view, ctx) {
    if (bound) return;
    bound = true;
    const root = document.getElementById("tlOverlay");
    const live = () => window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 0 && edit;
    window.MTX_POINTER?.hoverPick?.(root, "[data-pl-slot],[data-pl-row]", el => {
      if (drag?.on) return;
      if (el.dataset.plRow != null) { if (picker && picker.row !== +el.dataset.plRow) { picker.row = +el.dataset.plRow; ctx.render(); } return; }
      if (picker) return;
      const [p, i] = el.dataset.plSlot.split(":");
      if (!foc || foc.p !== p || foc.i !== +i) { foc = { p, i: +i }; ctx.render(); }
    }, { when: live });
    root.addEventListener("pointerdown", e => {
      if (!live() || picker || e.button !== 0 || e.pointerType !== "mouse") return;
      const sl = e.target.closest(".pl-slot[data-pl-slot]"); if (!sl) return;
      const [p, i] = sl.dataset.plSlot.split(":");
      drag = { p, i: +i, x0: e.clientX, y0: e.clientY, on: false, el: null, over: null, src: sl };
    });
    addEventListener("pointermove", e => {
      if (!drag) return;
      const k = stageScale();
      if (!drag.on) {
        if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
        drag.on = true;
        const r = drag.src.getBoundingClientRect();
        drag.el = drag.src.cloneNode(true); drag.el.className = "pl-slot pl-dragging"; drag.el.removeAttribute("data-pl-slot");
        drag.dx = (e.clientX - r.left) / k; drag.dy = (e.clientY - r.top) / k;
        root.querySelector(".pl")?.appendChild(drag.el);
        ctx.render();
        root.querySelector(".pl")?.appendChild(drag.el);
      }
      const sr = root.getBoundingClientRect();
      drag.el.style.left = ((e.clientX - sr.left) / k - drag.dx) + "px"; drag.el.style.top = ((e.clientY - sr.top) / k - drag.dy) + "px";
      drag.el.hidden = true; const under = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-pl-slot]"); drag.el.hidden = false;
      const over = under ? (([p, i]) => ({ p, i: +i }))(under.dataset.plSlot.split(":")) : null;
      if (JSON.stringify(over) !== JSON.stringify(drag.over)) { drag.over = over; const el = drag.el; ctx.render(); root.querySelector(".pl")?.appendChild(el); }
    });
    addEventListener("pointerup", () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.on) return;   // a plain click: the click handler opens the picker
      skipClick = true; setTimeout(() => { skipClick = false; }, 0);
      d.el?.remove();
      const t = d.over;
      if (t && !(t.p === d.p && t.i === d.i)) {
        const id = slotId(d.p, d.i), other = slotId(t.p, t.i);
        if (other == null) {   // Add slot: move it to the end of that panel
          const next = clone(work); (d.p === "L" ? next.L : next.R).splice(d.i, 1); (t.p === "L" ? next.L : next.R).push(id);
          if (tryApply(next, ctx)) foc = { p: t.p, i: (t.p === "L" ? work.L : work.R).length - 1 };
        } else {
          const next = clone(work); (d.p === "L" ? next.L : next.R)[d.i] = other; (t.p === "L" ? next.L : next.R)[t.i] = id;
          if (tryApply(next, ctx)) foc = t;
        }
      }
      ctx.render();
    });
  }
  const stageScale = () => { const s = document.getElementById("stage"); return s ? s.getBoundingClientRect().width / 1920 : 1; };
  //#endregion

  window.MTX_PROFILE_LAYOUT = {
    html, hints, handle, click, after, wake,
    editing: () => edit,
    state: () => ({ edit, foc, picker, work: clone(work), saved: clone(saved), dirty: dirty() }),
    reset: () => { saved = clone(DEFAULT); work = clone(DEFAULT); try { localStorage.removeItem(KEY); } catch { /* */ } },
    data: { C, DEFAULT }
  };
})();
