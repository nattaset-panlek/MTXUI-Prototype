/* Component: Toast (Figma "Toast - Event Alert Cards 2026-12-15" 1359:114699, toast.css).
     MTX_TOAST.show({ type, title, text, status, keys, icon, hold })
       type   "reward" | "invite" | "item" -> 710 x 135 card, top right lane
              "mini"                       -> one line, bottom centre lane (invalid actions, app.js toast())
       title  card title / mini message
       text   card grey line(s), status: card bottom line (cream)
       keys   [[btn, label]] key hints, e.g. [["b", "Close"], ["x", "Accept"]] (display only)
       icon   mini: "warn" (default) | "none"
       hold   seconds on screen (card 5, invite 8, mini 2.2)
     MTX_TOAST.mini(msg, opts), MTX_TOAST.clear()
   One toast per lane at a time; the rest wait in a queue. A mini with the same text as the shown one only restarts its timer. */
(function () {
  const HOLD = { reward: 1, item: 1, invite: 1, mini: 1 }; // 1 s for every toast (user 2026-12-16)
  // in / out transition (user 2026-12-17, replaces the old cream-bar transition, "not right for the game"): a quick punch in, mini from
  // below, cards from the right; out = short drop and fade. Mini always; cards with Dev > Transitions > "Toast transition" (mtx.toastAnim)
  const animOn = () => { try { return localStorage.getItem("mtx.toastAnim") === "true"; } catch (e) { return false; } };
  const OUT_MS = 180, IN_MS = 260, MAX_Q = 6;
  const ALWAYS_ANIM = { mini: true };
  const animates = el => !!el?.closest(".is-anim");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ICON_WARN = `<svg class="mtx-toast__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.6" stroke="#f2df57" stroke-width="2.2"/><path d="M12 6.8v6.6" stroke="#f2df57" stroke-width="2.4"/><rect x="10.8" y="15.6" width="2.4" height="2.4" fill="#f2df57"/></svg>`;

  let root = null;
  const lanes = {};
  const lane = name => {
    const stage = document.getElementById("stage");
    if (!stage) return null;
    if (!root || !root.isConnected) {
      root = document.createElement("div");
      root.className = "mtx-toasts" + (animOn() ? " is-anim" : "");
      root.setAttribute("aria-live", "polite");
      stage.appendChild(root);
      for (const k in lanes) delete lanes[k];
    }
    if (!lanes[name]) {
      const el = document.createElement("div");
      el.className = "mtx-toasts__lane mtx-toasts__lane--" + name + (ALWAYS_ANIM[name] ? " is-anim" : "");
      root.appendChild(el);
      lanes[name] = { el, q: [], cur: null, timer: 0 };
    }
    return lanes[name];
  };

  function build(o) {
    const wrap = document.createElement("div");
    wrap.className = "mtx-toast-wrap mtx-toast-wrap--" + (o.type === "mini" ? "mini" : "card");
    wrap.appendChild(buildBody(o));
    return wrap;
  }
  function buildBody(o) {
    const el = document.createElement("div");
    el.setAttribute("role", "status");
    if (o.type === "mini") {
      el.className = "mtx-toast mtx-toast--mini";
      el.innerHTML = `<i class="mtx-toast__tex"></i>${o.icon === "none" ? "" : ICON_WARN}<span class="mtx-toast__msg">${esc(o.title)}</span>`;
      return el;
    }
    el.className = "mtx-toast mtx-toast--card mtx-toast--" + o.type;
    const keys = (o.keys || []).map(([b, l]) => window.MTX_UI?.hintItem ? window.MTX_UI.hintItem(b, l) : `<span class="hint">${esc(b)} ${esc(l)}</span>`).join("");
    el.innerHTML = `<i class="mtx-toast__tex"></i><i class="mtx-toast__orn"></i>` +
      `<div class="mtx-toast__title">${esc(o.title)}</div>` +
      (o.text ? `<div class="mtx-toast__text">${esc(o.text)}</div>` : "") +
      (o.status ? `<div class="mtx-toast__status">${esc(o.status)}</div>` : "") +
      (keys ? `<div class="mtx-toast__keys">${keys}</div>` : "");
    return el;
  }

  function next(L) {
    if (L.cur || !L.q.length) return;
    const o = L.q.shift(), el = build(o);
    L.cur = { o, el };
    L.el.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
    arm(L);
    el.classList.add("is-shown");   // a restart (same mini again) keeps the plain hold
  }
  function arm(L) {
    clearTimeout(L.timer);
    // hold time counts from when the toast is fully in (the punch-in takes IN_MS)
    L.timer = setTimeout(() => out(L), (L.cur.o.hold ?? HOLD[L.cur.o.type] ?? 5) * 1000 + (animates(L.cur.el) && !L.cur.el.classList.contains("is-shown") ? IN_MS : 0));
  }
  function out(L) {
    if (!L.cur) return;
    const { el } = L.cur;
    el.classList.add("is-out");
    L.cur = null;
    setTimeout(() => { el.remove(); next(L); }, animates(el) ? OUT_MS : 0);
  }

  function show(opts = {}) {
    const o = { type: "reward", ...opts };
    if (!HOLD[o.type]) o.type = "reward";
    const L = lane(o.type === "mini" ? "mini" : "card");
    if (!L) return;
    if (o.type === "mini" && L.cur && L.cur.o.title === o.title && !L.cur.el.classList.contains("is-out")) { arm(L); return; }
    if (o.type === "mini" && L.q.some(x => x.title === o.title)) return;
    L.q.push(o);
    if (L.q.length > MAX_Q) L.q.shift();
    next(L);
  }
  const mini = (msg, opts = {}) => show({ ...opts, type: "mini", title: msg });
  function clear() { for (const k in lanes) { const L = lanes[k]; clearTimeout(L.timer); L.q = []; L.cur = null; L.el.innerHTML = ""; } }

  function setAnim(on) {
    try { localStorage.setItem("mtx.toastAnim", on ? "true" : "false"); } catch (e) {}
    root?.classList.toggle("is-anim", !!on);
  }
  window.MTX_TOAST = { show, mini, clear, setAnim, animOn };
})();

/* Dev: "Toast" menu in the top tools bar (#toastBtn): one button per variant + a queue test. Sample copy from the Figma cards. */
(function () {
  const S = {
    reward: { type: "reward", title: "Season 3 Rank Reward", text: "MTX League   14 Dec", status: "3 items   13D 22H" },
    invite: { type: "invite", title: "Friend invite fight lobby", text: "Kru Nok invited you to a fight lobby", keys: [["b", "Close"], ["x", "Accept"]] },
    item: { type: "item", title: "Season 3 Rank Reward", text: "MTX League   14 Dec", status: "3 items   13D 22H" },
    mini: { type: "mini", title: "Not enough Skill Points" }
  };
  const run = k => {
    const T = window.MTX_TOAST;
    if (k === "queue") { T.show(S.invite); T.show(S.item); T.show(S.reward); T.mini("Not enough Skill Points"); setTimeout(() => T.mini("Locked unlock a connected skill first"), 2600); return; }
    T.show(S[k]);
  };
  const bind = () => {
    const chk = document.getElementById("toastAnimOn");
    if (chk) {
      chk.checked = window.MTX_TOAST.animOn();
      chk.addEventListener("change", () => { window.MTX_TOAST.setAnim(chk.checked); window.MTX?.api?.toast?.(`Toast transition: ${chk.checked ? "on" : "off"}`); });
    }
    const btn = document.getElementById("toastBtn"), menu = document.getElementById("toastMenu");
    const open = on => { if (!menu) return; menu.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); };
    btn?.addEventListener("click", e => { e.stopPropagation(); open(menu.hidden); btn.blur(); });
    document.addEventListener("click", e => { if (menu && !menu.hidden && !e.target.closest(".toast-dev")) open(false); });
    document.querySelectorAll("[data-dev-toast]").forEach(b => b.addEventListener("click", e => { run(b.dataset.devToast); e.currentTarget.blur(); }));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
})();
