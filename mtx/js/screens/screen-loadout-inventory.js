/* Tactical Loadout overlay, Inventory tab (page 1): scaffold, structure first (2026-12-04).
   Layout = Figma "Inventory option 1 Category tabs + detail right" 787:77060 (page Prototype, section 787:77059), frame px:
     category tabs 92,149 (LB 92 / Consumables 168 / Collectable 416 / RB 616), Filter row 92,212, divider 92,252 896 x 1,
     grid 92,276 6 x 4 visible cells 156 px, pitch 168, scrollbar 1112,272 7 x 664,
     detail sheet 1160,124 700 x 856: Preview 1184,148 156, Type / name / tier 1364, divider 1184,328,
     Description 1184,345 652 x 523, Footer 1184,884 652 x 72.
   screen-loadout.js calls this for page 1 only: html(ctx), hints(ctx), handle(a, ctx), click(e, ctx), after(view, ctx), wake().
   ctx = { glyph, esc, rumble, device, mouse, enter, render }.
   Focus zones: cat (category row) | grid | detail (right panel). Mouse (MTX_POINTER): hover picks a cell without scrolling,
   nothing is picked when the tab opens by mouse, a click pins the cell.
   Items = existing MTX_ITEMS records, owned counts are mock data (replace with the real inventory). */
(function () {
  //#region [Data]
  const CATS = [
    { id: "consumable", label: "Consumables", items: [["ticket_1", 3], ["ticket_5", 1], ["cash_pack", 2], ["pack_rookie", 1], ["pack_legend", 1], ["pack_gloves", 1],
      ["pack_ink", 2], ["pack_emote", 1], ["card_common", 6], ["card_rare", 4], ["card_epic", 2], ["card_legendary", 1]] },
    { id: "collectable", label: "Collectable", items: [["glove_mtx26", 1], ["glove_black", 1], ["glove_sakura", 1], ["glove_midnight", 1], ["glove_temple", 1], ["glove_shadow", 1],
      ["glove_golden", 1], ["glove_ironshin", 1], ["glove_ivory", 1], ["r0_0", 1], ["r0_1", 1], ["r1_1", 1], ["r2_1", 1], ["r0_4", 1], ["r2_0", 1], ["tattoo_skull", 1],
      ["cos_vinyl", 1], ["cos_avatar_1", 1], ["cos_avatar_2", 1], ["cos_badge_sorcerer", 1], ["cos_badge_beast", 1], ["cos_belt_1", 1], ["emote_waikhru", 1],
      ["emote_rammuay", 1], ["emote_victory", 1], ["stage_mtx", 1], ["r1_2", 1], ["r1_4", 1], ["r2_4", 1]] }
  ];
  const COLS = 6, PITCH = 168, CELL = 156, VIS_ROWS = 4;
  //#endregion

  //#region [State]
  let cat = 0;            // CATS index
  let zone = "grid";      // cat | grid | detail
  let cell = 0;           // picked item (-1 = none: opened by mouse)
  let hov = -1;           // mouse hover cell
  let scroll = 0;         // grid scrollTop, kept across re-renders
  let bound = false;
  let hold = false;       // dev set(): keep that state when the tab opens next
  //#endregion

  //#region [Helpers]
  const DB = () => window.MTX_ITEMS;
  // default sort (user 2026-12-04): rarity high to low (Legendary, Epic, Rare, Standard, Normal); same rarity keeps the list order
  const RARITY_RANK = { legendary: 0, epic: 1, rare: 2, standard: 3, normal: 4 };
  const rank = id => RARITY_RANK[DB().get(id).rarity] ?? 9;
  const list = () => CATS[cat].items.filter(([id]) => DB()?.get(id)).map((e, i) => [e, i]).sort((p, q) => rank(p[0][0]) - rank(q[0][0]) || p[1] - q[1]).map(([e]) => e);
  const shown = ctx => ctx.mouse && hov >= 0 ? hov : cell;          // the item the detail panel shows
  const item = i => { const e = list()[i]; return e ? { rec: DB().get(e[0]), qty: e[1] } : null; };
  function setCat(i) { cat = (i + CATS.length) % CATS.length; cell = window.MTX_POINTER?.isMouse?.() ? -1 : 0; hov = -1; scroll = 0; if (zone === "detail") zone = "grid"; }
  //#endregion

  //#region [Builders]
  function tabsHtml(ctx) {
    const tabs = CATS.map((c, i) => `<span class="tl-inv__cat tl-inv__t${i === cat ? " is-active" : ""}${i === cat && zone === "cat" && !ctx.mouse ? " is-focus" : ""}" data-inv-cat="${i}" role="tab" aria-selected="${i === cat}">${ctx.esc(c.label)}</span>`).join("");
    return `<nav class="tl-inv__cats" role="tablist" data-figma="787:80690">${ctx.glyph("lb")}${tabs}${ctx.glyph("rb")}</nav>`;
  }
  function gridHtml(ctx) {
    const L = list(), n = Math.max(COLS * VIS_ROWS, Math.ceil(L.length / COLS) * COLS), ring = zone === "grid" || ctx.mouse ? shown(ctx) : -1;
    let cells = "";
    for (let i = 0; i < n; i++) {
      const e = L[i];
      if (!e) { cells += `<span class="tl-inv__cell is-empty" aria-hidden="true"></span>`; continue; }
      const card = window.MTX_UI.itemCard(e[0], { label: CATS[cat].id === "consumable" ? window.MTX_UI.itemLabel("qty", e[1]) : window.MTX_UI.itemLabel("name", DB().get(e[0]).name), cls: i === ring ? "is-focused" : "", attrs: "tabindex=\"-1\"" });   // selected = the card's own focus ring (global .focus-ring)
      cells += `<span class="tl-inv__cell" data-inv-cell="${i}">${card}</span>`;
    }
    return `<div class="tl-inv__gv" data-inv-gv><div class="tl-inv__grid" role="grid">${cells}</div></div>
      <div class="scrollbar tl-inv__sb" data-inv-sb aria-hidden="true" data-figma="787:80041"><span class="scrollbar__thumb"></span></div>`;
  }
  function detailHtml(ctx) {
    const it = item(shown(ctx)), esc = ctx.esc, r = it?.rec;
    const rar = r ? DB().RARITY[r.rarity]?.label || "" : "";
    const kind = r ? String(r.type || "").split(",")[0] : "Type";
    const desc = r ? r.desc || "Description not defined yet." : "Pick an item to see its details.";
    const source = r ? (r.prices?.length ? "Store" : "Reward") : "Source";
    const usage = r ? (CATS[cat].id === "consumable" ? "Used up on use" : "Equip in Customize") : "Usage";
    const art = r ? `<img class="tl-inv__art" src="${DB().src(r.hero || r.img)}" alt="">` : "";
    return `<section class="tl-inv__detail focus-ring focus-ring--out${zone === "detail" && !ctx.mouse ? " is-focused" : ""}" data-inv-detail data-figma="787:80721">
      <div class="tl-inv__prev">${art}<span class="tl-inv__lbl tl-inv__t">Preview</span></div>
      <span class="tl-inv__kind tl-inv__t">${esc(kind)}</span>
      <span class="tl-inv__name tl-inv__t">${esc(r ? r.name : "No item picked")}</span>
      <span class="tl-inv__tier tl-inv__t">${r ? `${esc(rar)} | Owned <b>${it.qty}</b>` : "Rarity | Owned"}</span>
      <i class="tl-inv__div tl-inv__div--d" aria-hidden="true"></i>
      <div class="tl-inv__desc"><span class="tl-inv__lbl tl-inv__t">Effect / description</span><p class="tl-inv__p">${esc(desc)}</p></div>
      <div class="tl-inv__foot"><span class="tl-inv__lbl tl-inv__t">Source | Usage</span><span class="tl-inv__fv tl-inv__t">${esc(source)} | ${esc(usage)}</span></div>
    </section>`;
  }
  //#endregion

  //#region [API]
  function html(ctx) {
    const keep = hold; hold = false;
    if (ctx.enter && !keep) { zone = "grid"; cell = ctx.mouse ? -1 : 0; hov = -1; scroll = 0; }
    if (!ctx.mouse) hov = -1;
    const filter = `<div class="tl-inv__filter" data-figma="787:80691">${ctx.glyph("x")}<span class="tl-inv__t">Filter</span></div>`;
    return `<section class="tl-inv" data-figma="787:77060">${tabsHtml(ctx)}${filter}<i class="tl-inv__div" aria-hidden="true"></i>${gridHtml(ctx)}<div class="tl-inv__sheet" aria-hidden="true"></div>${detailHtml(ctx)}</section>`;
  }

  // hint bar = Figma cc-hints 787:77133 order (B A Y X LB/RB RS); not built yet = greyed. Options / Friends = social bar (hintItem drops them).
  function hints(ctx) {
    const none = cell < 0 && zone !== "cat";
    let h = [["b", zone === "detail" ? "Back" : "Close"], ["a", { label: "Select", off: zone === "detail" || none }], ["y", { label: "Info", off: true }],
      ["x", { label: "Filter", off: true }], ["lb+rb", "Category"], ["rs", { label: "Level", off: true }], ["menu", "Options"], ["view", "Friends"]];
    if (ctx.mouse) h = h.filter(([k]) => k !== "lb+rb");          // mouse: no bumper hint (the category row is clickable), like Q / E on the other tabs
    if (ctx.device !== "kb") h = h.filter(([k]) => k !== "view");  // controller: Select never opens Friends in this overlay
    return `<nav class="hint-bar tl-hints" data-hint-set="loadout.inventory">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set: "loadout.inventory" })).join("")}</nav>`;
  }

  // true = the key was used here (the caller re-renders); false = the overlay handles it (tabs, close, Options, Friends)
  function handle(a, ctx) {
    const N = list().length, DIRS = ["up", "down", "left", "right"];
    if (a === "lb" || a === "rb") { setCat(cat + (a === "lb" ? -1 : 1)); if (cell < 0 && !window.MTX_POINTER?.isMouse?.()) cell = 0; ctx.rumble?.(30, .15); return true; }
    if (a === "x" || a === "y" || a === "rs") { ctx.rumble?.(80, .4); return true; }   // Filter / Info / Level: not defined yet
    if (cell < 0 && zone !== "cat" && (DIRS.includes(a) || a === "a")) { cell = 0; hov = -1; zone = "grid"; return true; }   // nothing picked yet (mouse entry): a key picks the first
    if (zone === "cat") {
      if (a === "left" || a === "right") { setCat(cat + (a === "left" ? -1 : 1)); cell = -1; return true; }
      if (a === "down" || a === "a") { zone = "grid"; if (cell < 0) cell = 0; return true; }
      return DIRS.includes(a);
    }
    if (zone === "detail") {
      if (a === "left" || a === "back") { zone = "grid"; return true; }
      return DIRS.includes(a) || a === "a";
    }
    // grid
    hov = -1;
    if (a === "up") { if (cell >= COLS) cell -= COLS; else zone = "cat"; return true; }
    if (a === "down") { if (cell + COLS < N) cell += COLS; else if (Math.floor(cell / COLS) < Math.floor((N - 1) / COLS)) cell = N - 1; return true; }
    if (a === "left") { if (cell % COLS > 0) cell--; return true; }
    if (a === "right") { if (cell % COLS < COLS - 1 && cell + 1 < N) cell++; else zone = "detail"; return true; }
    if (a === "a") { zone = "detail"; return true; }
    return false;
  }

  // first pad press after the mouse: bring the selection back
  function wake() { hov = -1; if (cell < 0) { cell = 0; zone = "grid"; } }

  function click(e, ctx) {
    const c = e.target.closest("[data-inv-cat]");
    if (c) { const i = +c.dataset.invCat; if (i !== cat) setCat(i); return true; }
    const g = e.target.closest("[data-inv-cell]");
    if (g) { e.preventDefault(); cell = +g.dataset.invCell; hov = cell; zone = "grid"; return true; }
    return !!e.target.closest(".tl-inv");   // empty space on the tab: nothing to do, but it is ours
  }

  // after the HTML is in: keep the scroll, bring the picked row into view (keys / pad only), sync the scrollbar, bind hover once
  function after(view, ctx) {
    const gv = view.querySelector("[data-inv-gv]"), bar = view.querySelector("[data-inv-sb]");
    if (!gv) return;
    gv.scrollTop = scroll;
    const sync = () => {
      scroll = gv.scrollTop;
      window.MTX_UI?.syncScrollbar?.(gv, bar);
      if (!bar.hidden) { bar.style.top = "272px"; bar.style.height = "664px"; }   // Figma scrollbar box (4 px taller than the grid)
    };
    gv.addEventListener("scroll", sync, { passive: true });
    if (!ctx.mouse && zone === "grid" && cell >= 0) {
      // the viewport has room for the focus ring all round (padding = --focus-w + --focus-gap): bring the row in with its ring
      const room = parseFloat(getComputedStyle(gv).paddingTop) || 0, top = Math.floor(cell / COLS) * PITCH, h = CELL + room * 2;
      const want = top < gv.scrollTop ? top : top + h > gv.scrollTop + gv.clientHeight ? top + h - gv.clientHeight : gv.scrollTop;
      if (want !== gv.scrollTop) gv.scrollTo({ top: want, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    sync();
    if (!bound) {
      bound = true;
      const root = document.getElementById("tlOverlay");
      // hover picks a cell (never scrolls the grid); the panel follows it
      window.MTX_POINTER?.hoverPick?.(root, "[data-inv-cell]", el => { const i = +el.dataset.invCell; if (i !== hov) { hov = i; ctx.render(); } },
        { when: () => window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 1 });
    }
  }

  window.MTX_LOADOUT_INV = {
    html, hints, handle, click, after, wake,
    state: () => ({ cat, zone, cell, hov, scroll }),
    set: o => { if (!o) return; ({ cat = cat, zone = zone, cell = cell } = o); hov = -1; hold = true; if ("scroll" in o) scroll = o.scroll; }   // dev / compare captures
  };
  //#endregion
})();
