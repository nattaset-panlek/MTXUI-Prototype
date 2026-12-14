/* Tactical Loadout overlay, Inventory tab (page 1).
   Layout = Figma "TSP 01 · Hub · Style unlocked (Diamond V)" 1196:169826, Inventory Container 1196:169854 (2026-12-08), frame px:
     sub category rail 1196:169917: Z glyph 99.5,169 / 5 slots 72 px at 74, 202 + i * 84 / C glyph 99.5,622 (selected = yellow, rail focus = white 2 px),
     label 174,176, grid 1196:169857 174,202 6 x 4 visible cells 156 px, pitch 168, scrollbar 1194,202 7 x 594,
     detail 1196:169909: item card 1277,210 160 px, name 1461,214, rarity chip 1461,254, description 1277,394 542 px.
   Sub categories: L2 / R2 (Z / C) step them from anywhere, or the rail (left from the grid's first column, Up / Down, A picks).
   screen-loadout.js calls this for page 1 only: html(ctx), hints(ctx), handle(a, ctx), click(e, ctx), after(view, ctx), wake().
   ctx = { glyph, esc, rumble, device, mouse, enter, render }.
   Focus zones: rail | grid (the detail panel follows the picked item, never takes focus). Mouse (MTX_POINTER): hover picks a cell without scrolling, a click pins the cell.
   Items = existing MTX_ITEMS records, owned counts are mock data (replace with the real inventory). */
(function () {
  //#region [Data]
  const ALL_CATS = [
    { id: "consumable", label: "Consumables", icon: "consumables", act: "Use", items: [["ticket_customize", 99], ["ticket_1", 3], ["ticket_5", 1], ["cash_pack", 2], ["pack_rookie", 1], ["pack_legend", 1], ["pack_gloves", 1],
      ["pack_ink", 2], ["pack_emote", 1], ["card_common", 6], ["card_rare", 4], ["card_epic", 2], ["card_legendary", 1]] },
    { id: "gloves", label: "Gloves", icon: "gloves", items: [["glove_mtx26", 1], ["glove_black", 1], ["glove_sakura", 1], ["glove_midnight", 1], ["glove_temple", 1], ["glove_shadow", 1],
      ["glove_golden", 1], ["glove_ironshin", 1], ["glove_ivory", 1], ["r0_0", 1], ["r0_1", 1], ["r1_1", 1], ["r2_1", 1]] },
    { id: "shorts", label: "Shorts", icon: "shorts", items: [["outfit_gold", 1], ["seux_shorts_item", 1], ["outfit_ringside", 1], ["outfit_camp", 1]] },
    { id: "icon", label: "Icon", icon: "icon", items: [["cos_avatar_1", 1], ["cos_avatar_2", 1], ["cos_badge_sorcerer", 1], ["cos_badge_beast", 1], ["r1_4", 1]] },
    { id: "tattoo", label: "Tattoo", icon: "tattoo", items: [["tattoo_skull", 1], ["rw_north_2_0", 1], ["rw_west_2_0", 1], ["rw_isan_2_0", 1], ["rw_south_2_0", 1], ["r0_4", 1], ["r2_0", 1],
      ["rw_north_0_4", 1], ["rw_west_0_4", 1], ["rw_isan_0_4", 1], ["rw_south_0_4", 1]] },
    { id: "others", label: "Others", icon: "others", items: [["emote_waikhru", 1], ["emote_rammuay", 1], ["emote_victory", 1],
      ["cos_vinyl", 1], ["cos_belt_1", 1], ["r1_2", 1], ["r2_4", 1], ["r2_2", 1], ["stage_mtx", 1]] }
  ];
  // Gloves / Shorts / Tattoo live in Profile > Customize now: hidden here for the time being (user 2026-12-11)
  const IN_CUSTOMIZE = new Set(["gloves", "shorts", "tattoo"]);
  const CATS = ALL_CATS.filter(c => !IN_CUSTOMIZE.has(c.id));
  const COLS = 6, PITCH = 168, CELL = 156, VIS_ROWS = 4;
  // Character Customize Ticket count survives a reload (mock inventory, user 2026-12-11)
  const TKEY = "mtx.ticket_customize";
  try { const n = localStorage.getItem(TKEY); if (n != null) CATS[0].items[0][1] = +n; } catch { /* no storage */ }
  //#endregion

  //#region [State]
  let cat = 0;            // CATS index (opens on Consumables; Gloves moved to Customize)
  let railF = 0;          // rail focus (zone rail)
  let zone = "grid";      // rail | grid
  let cell = 0;           // picked item (-1 = none: opened by mouse)
  let hov = -1;           // mouse hover cell
  let scroll = 0;         // grid scrollTop, kept across re-renders
  let bound = false;
  let hold = false;       // dev set(): keep that state when the tab opens next
  let sortI = 0;          // SORTS index; X steps it (user 2026-12-08: X = Sort, label top-right of the grid)
  let sortFx = false;     // play the label swap once after X
  //#endregion

  //#region [Helpers]
  const DB = () => window.MTX_ITEMS;
  // default sort (user 2026-12-04): rarity high to low (Legendary, Epic, Rare, Standard, Normal); same rarity keeps the list order
  const RARITY_RANK = { legendary: 0, epic: 1, rare: 2, standard: 3, normal: 4 };
  const rank = id => RARITY_RANK[DB().get(id).rarity] ?? 9;
  const nm = id => DB().get(id).name || "";
  // sort modes; ties keep the list order (i = order the item was added, higher = newer)
  const SORTS = [
    { label: "Rarity", cmp: (p, q) => rank(p[0][0]) - rank(q[0][0]) || p[1] - q[1] },      // default (user 2026-12-04): Legendary first
    { label: "Name A-Z", cmp: (p, q) => nm(p[0][0]).localeCompare(nm(q[0][0])) || p[1] - q[1] },
    { label: "Newest", cmp: (p, q) => q[1] - p[1] },
    { label: "Rarity low", cmp: (p, q) => rank(q[0][0]) - rank(p[0][0]) || p[1] - q[1] }
  ];
  const list = () => CATS[cat].items.filter(([id, n]) => DB()?.get(id) && n > 0).map((e, i) => [e, i]).sort(SORTS[sortI].cmp).map(([e]) => e);
  const shown = ctx => ctx.mouse && hov >= 0 ? hov : cell;          // the item the detail panel shows
  const item = i => { const e = list()[i]; return e ? { rec: DB().get(e[0]), qty: e[1] } : null; };
  function setCat(i) { cat = (i + CATS.length) % CATS.length; railF = cat; cell = window.MTX_POINTER?.isMouse?.() ? -1 : 0; hov = -1; scroll = 0; }
  //#endregion

  //#region [Builders]
  function railHtml(ctx) {
    const slots = CATS.map((c, i) => `<span class="tl-inv__rs${i === cat ? " is-active" : ""}${i === railF && zone === "rail" && !ctx.mouse ? " is-focus" : ""}" data-inv-cat="${i}" role="tab" aria-selected="${i === cat}" aria-label="${ctx.esc(c.label)}" title="${ctx.esc(c.label)}"><i class="tl-inv__ri" style="-webkit-mask-image:url('mtx/assets/img/inventory/cat-${c.icon}.svg');mask-image:url('mtx/assets/img/inventory/cat-${c.icon}.svg')" aria-hidden="true"></i></span>`).join("");
    return `<nav class="tl-inv__rail" role="tablist" aria-orientation="horizontal" data-figma="1196:169917"><span class="tl-inv__rk">${ctx.glyph("zl")}</span>${slots}<span class="tl-inv__rk">${ctx.glyph("zr")}</span></nav>`;
  }
  function gridHtml(ctx) {
    const L = list(), n = Math.max(COLS * VIS_ROWS, Math.ceil(L.length / COLS) * COLS), ring = zone === "grid" || ctx.mouse ? shown(ctx) : -1;
    let cells = "";
    for (let i = 0; i < n; i++) {
      const e = L[i];
      if (!e) { cells += `<span class="tl-inv__cell is-empty" aria-hidden="true"></span>`; continue; }
      const card = window.MTX_UI.itemCard(e[0], { label: CATS[cat].id === "consumable" ? window.MTX_UI.itemLabel("qty", e[1]) : "", cls: i === ring ? "is-focused" : "", attrs: "tabindex=\"-1\"" });   // selected = the card's own focus ring (global .focus-ring)
      cells += `<span class="tl-inv__cell" data-inv-cell="${i}">${card}</span>`;
    }
    const fx = sortFx; sortFx = false;
    return `<span class="tl-inv__lab tl-inv__t">${ctx.esc(CATS[cat].label)}</span><span class="tl-inv__sort" data-inv-sort role="button" aria-label="Sort by ${ctx.esc(SORTS[sortI].label)}, press to change"><span class="tl-inv__sl tl-inv__t">Sort</span><b class="tl-inv__sv tl-inv__t${fx ? " is-swap" : ""}">${ctx.esc(SORTS[sortI].label)}</b></span><div class="tl-inv__gv" data-inv-gv data-figma="1196:169857"><div class="tl-inv__grid" role="grid">${cells}</div></div>
      <div class="scrollbar tl-inv__sb" data-inv-sb aria-hidden="true" data-figma="1196:169908"><span class="scrollbar__thumb"></span></div>`;
  }
  function detailHtml(ctx) {
    const it = item(shown(ctx)), esc = ctx.esc, r = it?.rec;
    const rar = r ? DB().RARITY[r.rarity] : null;
    const desc = r ? r.desc || "Description not defined yet." : "Pick an item to see its details.";
    const card = r ? window.MTX_UI.itemCard(r.id, { label: "", cls: "tl-inv__dcard", attrs: "tabindex=\"-1\" aria-hidden=\"true\"" }) : `<span class="tl-inv__dcard is-empty" aria-hidden="true"></span>`;
    return `<section class="tl-inv__detail" data-inv-detail data-figma="1196:169909">
      ${card}
      <span class="tl-inv__name tl-inv__t">${esc(r ? r.name : "No item picked")}</span>
      ${rar ? `<span class="tl-inv__chip tl-inv__t${r.rarity === "standard" ? " is-dark" : ""}" style="--chip:${rar.color}" data-figma="1196:170345">${esc(rar.label)}</span>` : ""}
      <p class="tl-inv__p">${esc(desc)}</p>
    </section>`;
  }
  //#endregion

  //#region [API]
  function html(ctx) {
    const keep = hold; hold = false;
    if (ctx.enter && !keep) { zone = "grid"; cell = ctx.mouse ? -1 : 0; hov = -1; scroll = 0; }
    if (!ctx.mouse) hov = -1;
    return `<section class="tl-inv" data-figma="1196:169854">${railHtml(ctx)}${gridHtml(ctx)}${detailHtml(ctx)}</section>`;
  }

  // hint bar: B, A only for items you can use (CATS[].act, Consumables = Use), X Sort (cycles SORTS, label top-right of the grid). No Z / C hint (the rail shows its keys).
  // No A Select hint (user 2026-12-08); Info (Y) and Level (RS) removed (user 2026-12-08).
  // Not built yet = greyed. Options / Friends = social bar (hintItem drops them).
  function hints(ctx) {
    const none = cell < 0 && hov < 0 && zone === "grid";   // mouse: the hovered card counts (Space uses it)
    let h = [["b", "Close"], ...(CATS[cat].act && zone !== "rail" && !none ? [["a", CATS[cat].act]] : []),
      ["x", "Sort"], ["menu", "Options"], ["view", "Friends"]];
    // no Z / C Category hint: the rail shows its own Z / C keys (user 2026-12-08)
    if (ctx.device !== "kb") h = h.filter(([k]) => k !== "view");  // controller: Select never opens Friends in this overlay
    return `<nav class="hint-bar tl-hints" data-hint-set="loadout.inventory">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set: "loadout.inventory" })).join("")}</nav>`;
  }

  // true = the key was used here (the caller re-renders); false = the overlay handles it (tabs, close, Options, Friends)
  function handle(a, ctx) {
    const N = list().length, DIRS = ["up", "down", "left", "right"];
    if (a === "lb" || a === "rb") { setCat(cat + (a === "lb" ? -1 : 1)); if (cell < 0 && !window.MTX_POINTER?.isMouse?.()) cell = 0; ctx.rumble?.(30, .15); return true; }
    if (a === "x") { stepSort(); ctx.rumble?.(30, .15); return true; }   // Sort: next mode, back to the first item
    if (a === "y" || a === "rs") return true;               // Info / Level removed: swallow, no feedback
    // mouse + keyboard: Space uses the hovered card (user 2026-12-11)
    if (a === "a" && hov >= 0 && zone === "grid") {   /* hov is only set by the mouse (keys clear it) */ cell = hov; if (CATS[cat].act) { ctx.rumble?.(30, .15); use(list()[cell]); } return true; }
    if (cell < 0 && zone === "grid" && (DIRS.includes(a) || a === "a")) { cell = 0; hov = -1; zone = "grid"; return true; }   // nothing picked yet (mouse entry): a key picks the first
    if (zone === "rail") {
      // horizontal rail above the grid (user 2026-12-11): left/right move, down goes to the grid
      if (a === "left" || a === "right") { const n = railF + (a === "left" ? -1 : 1); if (n >= 0 && n < CATS.length) railF = n; return true; }
      if (a === "a") { if (railF !== cat) { setCat(railF); zone = "rail"; ctx.rumble?.(30, .15); } return true; }
      if (a === "down") { zone = "grid"; if (cell < 0) cell = 0; return true; }
      return DIRS.includes(a);
    }
    // grid
    hov = -1;
    if (a === "up") { if (cell >= COLS) cell -= COLS; else { zone = "rail"; railF = cat; } return true; }
    if (a === "down") { if (cell + COLS < N) cell += COLS; else if (Math.floor(cell / COLS) < Math.floor((N - 1) / COLS)) cell = N - 1; return true; }
    if (a === "left") { if (cell % COLS > 0) cell--; return true; }
    if (a === "right") { if (cell % COLS < COLS - 1 && cell + 1 < N) cell++; return true; }   // the detail panel is info only: focus never goes there (user 2026-12-08)
    if (a === "a") { if (CATS[cat].act) { ctx.rumble?.(30, .15); use(list()[cell]); } return true; }   // Use: only the Customize ticket is wired; other items have no A action
    return false;
  }

  // Use the Character Customize Ticket: Profile closes, Customize Character opens on the fighter's current look (edit mode);
  // Save there uses one ticket, Discard keeps it; either way Profile reopens on this Inventory cell
  function use(e) {
    if (!e || e[0] !== "ticket_customize" || !window.MTX_CUSTOMIZE) return;
    const back = () => { hold = true; window.MTX_LOADOUT?.open({ page: 1 }); };
    window.MTX_LOADOUT?.close();
    window.MTX_CUSTOMIZE.openCharacter({ mode: "edit",
      onDone: () => { e[1] = Math.max(0, e[1] - 1); try { localStorage.setItem(TKEY, e[1]); } catch { /* private mode */ } if (!list()[cell]) cell = 0; back(); },
      onCancel: back });
  }

  // first pad press after the mouse: bring the selection back
  function wake() { hov = -1; if (cell < 0 && zone === "grid") cell = 0; }

  function stepSort() { sortI = (sortI + 1) % SORTS.length; sortFx = true; scroll = 0; hov = -1; if (cell >= 0) cell = 0; }

  let lastClick = { i: -1, t: 0 };
  function click(e, ctx) {
    if (e.target.closest("[data-inv-sort]")) { stepSort(); return true; }
    const c = e.target.closest("[data-inv-cat]");
    if (c) { const i = +c.dataset.invCat; if (i !== cat) setCat(i); return true; }
    const g = e.target.closest("[data-inv-cell]");
    if (g) {
      e.preventDefault();
      const i = +g.dataset.invCell, now = performance.now();
      // double click = Use. Timed here, not with "dblclick": the first click re-renders the grid, so the browser never pairs the two clicks
      const dbl = lastClick.i === i && now - lastClick.t < 450;
      lastClick = dbl ? { i: -1, t: 0 } : { i, t: now };
      cell = i; hov = cell; zone = "grid";
      if (dbl && CATS[cat].act) { ctx.rumble?.(30, .15); use(list()[cell]); }
      return true;
    }
    return !!e.target.closest(".tl-inv");   // empty space on the tab: nothing to do, but it is ours
  }

  // after the HTML is in: keep the scroll, bring the picked row into view (keys / pad only), sync the scrollbar, bind hover once
  function after(view, ctx) {
    const gv = view.querySelector("[data-inv-gv]"), bar = view.querySelector("[data-inv-sb]");
    if (!gv) return;
    gv.scrollTop = scroll;
    const sync = () => {
      scroll = gv.scrollTop;
      window.MTX_UI?.syncScrollbar?.(gv, bar, { top: 202, height: 594 });   // Figma scrollbar box 1196:169908; hidden when the grid fits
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
    state: () => ({ cat, zone, cell, hov, scroll, sort: SORTS[sortI].label }),
    set: o => { if (!o) return; ({ cat = cat, zone = zone, cell = cell } = o); hov = -1; hold = true; if ("scroll" in o) scroll = o.scroll; }   // dev / compare captures
  };
  //#endregion
})();
