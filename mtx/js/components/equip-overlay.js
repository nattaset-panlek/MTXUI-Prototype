/* Equip overlay (Skill Tree, Figma "Equip Overlay - Special Move / Decisive Move / Signature Move / Perk"
   1290:126519 / 1290:127206 / 1290:127893 / 1290:128711, user 2026-12-11).
   Equip on an owned move / perk no longer opens the Tactical Loadout: the Skill Tree blurs and dims, the group of the
   skill (its 4 Loadout slots) shows, the player picks the slot, and the overlay confirms "Skill Equipped" (the skill that
   was in that slot is named as replaced). Equip closes it at once (fade out); one skill sits in one slot only: a perk at another level or a decisive tier leaves its old slot.
   Keys: arrows / WASD / D-pad = slot, A (Enter / Space / click) = equip, then continue; B (Esc) = back.
   Y = Compare: two skill info panels (MTX_UI.nodeDetail), the skill in the selected slot left, the new skill right;
   R3 (keyboard R) = bring the other panel to the front. The selected slot's focus ring ripples on a loop.
   Compare open: the front panel is live, Y = its Video (moves) in the usual side panel, the other card hides;
   B closes the video, then the compare, then the overlay.
   The D-pad hint shows on a controller only (keyboard players know the arrows, user 2026-12-11).
   MTX_EQUIP.open({ style, node, lv, onClose }) / close() / isOpen() / pad(key, action) */
(function () {
  const LO = () => window.MTX_LOADOUT;
  const SF = () => window.MTX_SKILL_FRAME;
  const api = () => window.MTX?.api;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // slot positions round the cluster centre, in slot order (Loadout: moves = left, up, right, down; perk = top, right, left, bottom)
  const POS = {
    move: [[-1, 0], [0, -1], [1, 0], [0, 1]],
    perk: [[0, -1], [1, 0], [-1, 0], [0, 1]]
  };
  const STEP = 150, ART = 150;
  const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right",
    Enter: "a", " ": "a", Escape: "back", Backspace: "back", y: "y", r: "rs" };
  const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  let root = null, body = null, st = null;   // st: { style, node, lv, info, sel, phase: "pick" | "done", replaced, onClose }

  const isPerk = () => st.info.tid === "perk";
  const posOf = k => POS[isPerk() ? "perk" : "move"][k];
  const device = () => api()?.getDevice?.() || "kb";
  const mouse = () => document.body.classList.contains("input-mouse");

  function slotHtml(k) {
    const s = st.info.slots[k], [dx, dy] = posOf(k);
    const shown = st.phase === "done" && k === st.sel ? { name: st.info.name, lv: st.lv } : s;
    const tid = st.info.tid;
    const art = SF().html(tid === "perk"
      ? { type: "perk", state: shown ? "filled" : "empty", tier: Math.min(3, shown?.lv || 1), size: ART, icon: shown ? "mtx/assets/svg/loadout/pf2-icon-" + ((k % 15) + 1) + ".svg" : undefined }
      : { type: tid, state: shown ? "filled" : "empty", size: ART });
    // pick: the slot this skill sits in now (another level / tier) dims; it empties when the skill goes to another slot
    const leaving = st.phase === "pick" && s?.self && k !== st.sel;
    const cls = ["eqo__slot", k === st.sel ? "is-sel" : "", st.phase === "done" && k === st.sel ? "is-new" : "", leaving ? "is-leaving" : ""].filter(Boolean).join(" ");
    return `<button type="button" class="${cls}" data-k="${k}" data-tier="${tid === "perk" && shown ? Math.min(3, shown.lv || 1) : 0}" style="left:${960 + dx * STEP}px;top:${540 + dy * STEP}px" aria-label="${esc(shown ? shown.name : "Empty slot")}"><span class="eqo__art">${art}</span>${k !== st.sel ? "" : st.phase === "done"
      ? `<i class="eqo__ring eqo__ring--lock"></i>`   // lock-in: the ring closes onto the slot (no white flash, user 2026-12-11)
      : `<i class="eqo__ring"></i><i class="eqo__ring eqo__ring--ripple"></i>`}</button>`;   // no name label under the slots here (user 2026-12-11)
  }

  function hints() {
    const UI = window.MTX_UI;
    const h = st.phase === "pick"
      ? [["b", st.video ? "Close video" : st.compare ? "Close compare" : "Back"], ...(st.compare ? [] : [["a", "Equip"]]), ...(device() !== "kb" && !mouse() ? [["dall", "Select slot"]] : []),
        ...(!st.compare ? [["y", "Compare"]] : hasVideo() ? [["y", st.video ? "Close video" : "Video"]] : []),
        ...(st.compare && curSlot() ? [["rs", "Switch panel"]] : [])]
      : [];   // equipped: closes by itself
    return UI?.hintBar ? UI.hintBar(h, { cls: "eqo__hints" }) : "";   // standard bar: bottom left, keys in docs/HINT-BAR-ORDER.md order
  }

  // anim = the one-shot motion of this render (data-anim on the root, css/equip-overlay.css); later renders drop it, so nothing replays
  // perk level / decisive tier: its own line under the name (user 2026-12-11)
  function stepOf() {
    if (st.info.tid === "perk") return "Lv " + st.lv;
    const n = window.MTX_SKILLS?.styles?.[st.style]?.nodes.find(x => x.id === st.node);
    return n?.kind === "decisive" && !n.granted && n.tier ? "Tier " + n.tier : "";
  }
  function render(anim = "") {
    if (!root) return;
    const done = st.phase === "done", cur = st.info.slots[st.sel];
    const replaced = done ? st.replaced : cur && !cur.self ? cur.name : null;
    body.innerHTML =
      `<h2 class="eqo__title">${done ? "Skill Equipped" : "Equip " + esc(st.info.label)}</h2>` +
      `<p class="eqo__name">${esc(st.info.name)}${stepOf() ? `<span class="eqo__step">${stepOf()}</span>` : ""}</p>` +
      `<div class="eqo__cluster">${[0, 1, 2, 3].map(slotHtml).join("")}</div>` +
      `<p class="eqo__replaced"${replaced ? "" : " hidden"}>${done ? "Replaced" : "Replaces"} ${esc(replaced || "")}</p>` +
      hints() + cardsHtml();
    root.classList.toggle("is-done", done);
    root.dataset.anim = anim;
    root.dataset.tid = st.info.tid;   // focus ring shape: perk base / move outline
    root.classList.toggle("has-video", !!st.video);
    root.classList.toggle("is-single", !curSlot());
    root.classList.toggle("is-compare", !!st.compare && st.phase === "pick");
    fillCards();
  }

  // Compare (Y): left = the skill in the selected slot (when there is one), right = the new skill
  const curSlot = () => { const c = st.info.slots[st.sel]; return c && !c.self ? c : null; };
  function cardsHtml() {
    if (!st.compare || st.phase !== "pick") return "";
    const ND = window.MTX_UI?.nodeDetail;
    if (!ND) return "";
    const one = (side, tag) => `<div class="eqo__cmp eqo__cmp--${side} focus-ring${st.active === side ? " is-active is-focused" : ""}" data-eqo-side="${side}">` +
      `<p class="eqo__cmp-tag">${tag}</p>${ND.html({ cls: "eqo__card", attrs: `data-eqo-card="${side}"` })}</div>`;
    return (curSlot() ? one("cur", "Equipped") : "") + one("new", "New");
  }
  function fillCards() {
    const ND = window.MTX_UI?.nodeDetail;
    if (!ND || !root) return;
    const put = (side, id, lv) => {
      const el = root.querySelector(`[data-eqo-card="${side}"]`);
      const m = el && ND.model(st.style, id, { lv, tierTabs: true, hints: [] });
      if (m) { m.cta = null; m.hints = []; ND.render(el, m); el.hidden = false; }
    };
    const c = curSlot();
    if (c) put("cur", c.id, c.lv || 0);
    put("new", st.info.id || st.node, st.info.tid === "perk" ? st.lv : 0);
  }

  const MOVES = ["special", "decisive", "signature"];
  const activeId = () => st.active === "cur" && curSlot() ? curSlot().id : st.info.id || st.node;
  const activeNode = () => { const id = activeId(), S = window.MTX_SKILLS?.styles?.[st.style];
    return S?.nodes.find(n => n.id === id) || S?.nodes.find(n => n.family === id); };
  const hasVideo = () => st.compare && MOVES.includes(st.info.tid);
  function videoOn() {
    const n = activeNode(), V = window.MTX_UI?.nodeDetail?.video;
    if (!n || !V) return;
    V.open(root, { name: n.name, kind: st.info.tid, label: st.info.label, src: n.video || "" });
    st.video = true;
  }
  function videoOff() { window.MTX_UI?.nodeDetail?.video?.close?.(); st.video = false; }

  // R3 / click: only the focus ring moves (classes on the cards already there, no re-render, so nothing flickers)
  function swapTo(side) {
    st.active = side;
    body.querySelectorAll(".eqo__cmp").forEach(c => { const on = c.dataset.eqoSide === side; c.classList.toggle("is-active", on); c.classList.toggle("is-focused", on); });
    if (st.video) videoOn();
  }

  function move(dir) {
    const [mx, my] = DIR[dir];
    const [cx, cy] = posOf(st.sel);
    const k = [0, 1, 2, 3].find(i => { const [x, y] = posOf(i); return x === cx + mx && y === cy + my; })
      ?? [0, 1, 2, 3].filter(i => i !== st.sel).sort((a, b) => {   // nearest slot that way (e.g. up from left = top)
        const d = i => { const [x, y] = posOf(i); return (x - cx) * mx + (y - cy) * my > 0 ? Math.hypot(x - cx, y - cy) : 1e9; };
        return d(a) - d(b);
      })[0];
    const [x, y] = posOf(k), ok = (x - cx) * mx + (y - cy) * my > 0;
    if (ok && k !== st.sel) { st.sel = k; if (!curSlot()) st.active = "new"; if (st.video) videoOn(); render("move"); }
  }

  function confirm() {
    if (st.phase === "done") { close(); return; }
    const r = LO()?.equipNodeAt?.(st.style, st.node, st.sel, st.lv);
    if (r === undefined) { api()?.toast?.("Can't equip this skill"); return; }
    if (st.video) videoOff();
    st.replaced = r; st.phase = "done";
    // one skill, one slot: re-read the slots so the old slot of this skill shows empty
    st.info = LO()?.slotsFor?.(st.style, st.node) || st.info;
    render("lock");
    // short lock-in sequence (user 2026-12-11): the skill drops into the slot, the slot locks, then the overlay fades out
    setTimeout(() => api()?.rumble?.(90, 0.5), 260);
    st.timer = setTimeout(close, 720);   // A / B skip it
  }

  function handle(a) {
    if (!st) return;
    if (a === "back" || a === "b") {
      if (st.video) { videoOff(); render(); return; }
      if (st.compare) { st.compare = false; render("cmp-out"); return; }
      close(); return;
    }
    if (a === "a") { if (!st.compare) confirm(); return; }   // no Equip inside Compare (user 2026-12-11)
    if (a === "y" && st.phase === "pick") {
      if (!st.compare) { st.compare = true; st.active = "new"; render("cmp-in"); return; }
      if (hasVideo()) { if (st.video) videoOff(); else videoOn(); render(); }
      return;
    }
    if (a === "rs" && st.compare && curSlot()) { swapTo(st.active === "new" ? "cur" : "new"); return; }
    if (st.phase === "pick" && !st.compare && DIR[a]) move(a);
  }

  function onKey(e) {
    if (!st) return;
    const k = KEYMAP[e.key] || KEYMAP[e.key?.toLowerCase?.()];
    e.preventDefault(); e.stopImmediatePropagation();
    if (!k || (e.repeat && !DIR[k])) return;
    api()?.setDevice?.("kb");
    handle(k);
  }
  function onClick(e) {
    if (!st) return;
    const hint = e.target.closest("[data-hint-key]");
    if (hint) { handle(hint.dataset.hintKey === "b" ? "back" : hint.dataset.hintKey); return; }
    const side = e.target.closest("[data-eqo-side]");
    if (side) { if (st.active !== side.dataset.eqoSide) swapTo(side.dataset.eqoSide); return; }
    const slot = e.target.closest(".eqo__slot");
    if (slot && st.phase === "pick" && !st.compare) { st.sel = +slot.dataset.k; confirm(); return; }
    if (st.phase === "done") close();
  }
  function onOver(e) {
    if (st?.entering) return;   // the mouse under the overlay as it opens: no hover re-render mid enter (it flickered)
    const slot = st && st.phase === "pick" && !st.compare && e.target.closest(".eqo__slot");
    if (slot && +slot.dataset.k !== st.sel) { st.sel = +slot.dataset.k; render("move"); }
  }

  function open(o) {
    const info = LO()?.slotsFor?.(o.style, o.node);
    if (!info) return false;
    // first pick: the slot the skill is in, else the first empty slot (Loadout entry order), else the last one
    const sel = info.cur >= 0 ? info.cur : info.entry.find(k => !info.slots[k]) ?? info.entry.at(-1);
    st = { style: o.style, node: o.node, lv: o.lv || 1, info, sel, phase: "pick", replaced: null, compare: false, active: "new", video: false, onClose: o.onClose };
    root = document.createElement("div");
    root.className = "eqo";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Equip " + info.label);
    root.addEventListener("click", onClick);
    root.addEventListener("pointerover", onOver);
    body = document.createElement("div"); body.className = "eqo__body"; root.appendChild(body);
    (document.getElementById("stage") || document.body).appendChild(root);
    render("enter");
    st.entering = true; setTimeout(() => { if (st) st.entering = false; }, 650);
    addEventListener("keydown", onKey, true);
    return true;
  }
  function close() {
    if (!st) return;
    clearTimeout(st.timer);
    removeEventListener("keydown", onKey, true);
    if (st.video) window.MTX_UI?.nodeDetail?.video?.close?.(true);
    const el = root; root = null; body = null;
    if (el) { el.classList.add("is-out"); el.style.pointerEvents = "none"; setTimeout(() => el.remove(), 220); }
    const cb = st.onClose; st = null;
    cb?.();
  }
  // controller (app.js routes every pad button here while open)
  function pad(key, action) { handle(key === "b11" ? "rs" : action); }

  window.MTX_EQUIP = { open, close, isOpen: () => !!st, pad, handle };
})();
