/* Component: hint bar (the key + label row at the bottom of a screen).
     MTX_UI.hintBar({ b: "Back", a: "Confirm", "lt+rt": "Tabs" }, { cls })  -> <nav class="hint-bar ...">…</nav>
     MTX_UI.hintItems(data, opts)        -> only the hints, for a nav with its own class (modal / dialog keys)
     MTX_UI.hintItem("menu", "Options")  -> one hint
     <nav class="hint-bar" data-hints='{"b":"Back","a":"Confirm"}'>  -> filled by MTX_UI.renderHintBars() at startup
     <a data-nav data-focus-hints='{"lt+rt":"Mode"}'>  -> these hints join the screen's hint bar while this item is focused
                                                         (app.js setFocus calls MTX_UI.syncFocusHints)

   Hint sets: the labels of every bar live in data/hints.js (window.MTX_HINTS). Pass an id instead of data:
     MTX_UI.hintBar("store") / hintItems("dialog") / data-hints="store" / data-focus-hints="main.modeCard"
     opts.patch = { key: label | null } changes or drops keys of the set at run time. opts.set tags a bar built from
     data with the id it belongs to. Bars from an id get data-hint-set; MTX_UI.hintAudit() lists the bars on screen.

   data:    { key: label }. "lt+rt" = a pair of keys. Always shown in the standard order of docs/HINT-BAR-ORDER.md,
            whatever the order they are written in.
            A list of [key, label] also works, for lists built at runtime.
   label:   text, or { label, off, attrs, only } (off = greyed out, attrs = extra HTML attributes,
            only = "pc" | "console" | a MTX_PLATFORM feature id: left out on the other platform)
   opts:    cls        extra class on the nav
            launcher   true = also add Options and Friends unless already listed
            itemAttrs  key => HTML attributes on each hint
            after      HTML added at the end of each hint
*/
(function () {
  const UI = window.MTX_UI = window.MTX_UI || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ORDER = ["b","a","x","y","lb+rb","lb","rb","lt+rt","lt","rt","zl+zr","zl","zr","du+dd","dl+dr","dlr","dl","dr","ls","rs","menu","view"];
  const rank = key => { const i = ORDER.indexOf(key); return i < 0 ? ORDER.indexOf("menu") : i; };

  // id -> the set's keys with opts.patch applied (null drops a key)
  UI.hintSet = (id, patch) => {
    const set = window.MTX_HINTS?.[id];
    if (!set) { console.warn("hint set not found: " + id); return []; }
    const out = Object.entries(set.keys);
    for (const [k, v] of Object.entries(patch || {})) {
      const i = out.findIndex(([key]) => key === k);
      if (v == null) { if (i >= 0) out.splice(i, 1); }
      else if (i >= 0) out[i] = [k, v]; else out.push([k, v]);
    }
    return out;
  };
  const resolve = (data, opts) => typeof data === "string" ? UI.hintSet(data, opts.patch) : data;
  const setAttr = (data, opts) => { const id = typeof data === "string" ? data : opts.set; return id ? ` data-hint-set="${esc(id)}"` : ""; };
  // static attribute value: JSON (old form) or a set id
  const parseAttr = v => (v || "").trim().startsWith("{") ? JSON.parse(v) : v;

  const entries = data => Array.isArray(data)
    ? data.map(([key, label, o]) => [key, o ? { label, ...o } : label])
    : Object.entries(data || {});

  UI.hintItem = (key, value, { itemAttrs, after = "", set } = {}) => {
    const v = value && typeof value === "object" ? value : { label: value };
    // threads #13 / #14 (2026-11-24): Options + Friends are the social bar buttons (bottom right), not hints; no "Move" hint anywhere
    if ((key === "menu" && v.label === "Options") || (key === "view" && v.label === "Friends") || v.label === "Move") return "";
    if (v.only && window.MTX_PLATFORM && !window.MTX_PLATFORM.has(v.only)) return "";   // platform preset (data/platform.js)
    const btns = key.split("+"), pair = btns.length > 1;
    const glyphs = btns.map(b => UI.glyph(b)).join("");
    const pcHide = set && window.MTX_PLATFORM?.pcHidden?.(set, key, v.label);   // PC preset hide list (data/platform.js PC_HIDE)
    const attrs = [`data-hint-key="${key}"`, itemAttrs?.(key), v.attrs, pcHide && "data-pc-hide"].filter(Boolean).join(" ");
    return `<span class="hint${pair ? " hint--pair" : ""}${v.off ? " is-off" : ""}"${attrs ? " " + attrs : ""}>${pair ? `<span class="hint__glyphs">${glyphs}</span>` : glyphs}<span>${esc(v.label)}</span>${after}</span>`;
  };

  UI.hintItems = (data, opts = {}) => {
    if (typeof data === "string") opts = { ...opts, set: data };
    const list = entries(resolve(data, opts));
    if (opts.launcher) for (const [key, label] of [["menu", "Options"], ["view", "Friends"]]) {
      if (!list.some(([k]) => k === key)) list.push([key, label]);
    }
    return list.map((item, i) => [item, i]).sort((p, q) => rank(p[0][0]) - rank(q[0][0]) || p[1] - q[1])
      .map(([[key, value]]) => UI.hintItem(key, value, opts)).join("");
  };

  UI.hintBar = (data, opts = {}) =>
    `<nav class="hint-bar${opts.cls ? " " + opts.cls : ""}"${setAttr(data, opts)}>${UI.hintItems(data, opts)}</nav>`;

  // Focused item's extra hints: placed in their standard slot, removed again when the focus moves on
  UI.syncFocusHints = el => {
    document.querySelectorAll(".hint[data-hint-focus]").forEach(h => h.remove());
    const bar = el?.dataset.focusHints && el.closest(".screen")?.querySelector(".hint-bar");
    if (!bar) return;
    const fh = parseAttr(el.dataset.focusHints);
    for (const [key, value] of (typeof fh === "string" ? UI.hintSet(fh) : Object.entries(fh))) {
      const next = [...bar.querySelectorAll(":scope > .hint")].find(h => rank(h.dataset.hintKey) > rank(key));
      const html = UI.hintItem(key, value, { itemAttrs: () => "data-hint-focus" });
      if (next) next.insertAdjacentHTML("beforebegin", html); else bar.insertAdjacentHTML("beforeend", html);
    }
    // the screen may still be playing its enter motion (motion.js): the new hints copy a neighbour hint's animations, so they move in with the bar
    const peer = bar.querySelector(":scope > .hint:not([data-hint-focus])"), runs = peer?.getAnimations?.() || [];
    if (runs.length) bar.querySelectorAll(":scope > .hint[data-hint-focus]").forEach(h => runs.forEach(a => {
      const fx = a.effect; if (!fx?.getKeyframes) return;
      const copy = h.animate(fx.getKeyframes(), { ...fx.getTiming(), composite: fx.composite }); copy.currentTime = a.currentTime;
    }));
  };

  UI.renderHintBars = (root = document) => {
    root.querySelectorAll(".hint-bar[data-hints]").forEach(bar => {
      const d = parseAttr(bar.dataset.hints);
      if (typeof d === "string") bar.dataset.hintSet = d;
      bar.innerHTML = UI.hintItems(d);
    });
  };
  // platform preset changed: static bars may hold pc / console only hints
  document.addEventListener("mtx:platform", () => document.querySelectorAll(".hint-bar[data-hints]").forEach(bar => {
    const d = parseAttr(bar.dataset.hints);
    if (typeof d === "string" && Object.values(window.MTX_HINTS?.[d]?.keys || {}).some(v => v?.only)) bar.innerHTML = UI.hintItems(d);
  }));

  // a screen changed a hint's label in place: re-check the PC hide list for it
  UI.markPcHide = hint => {
    const set = hint?.closest("[data-hint-set]")?.dataset.hintSet; if (!hint || !set) return;
    hint.toggleAttribute("data-pc-hide", !!window.MTX_PLATFORM?.pcHidden?.(set, hint.dataset.hintKey, hint.lastElementChild?.textContent));
  };

  // Dev: the hint bars on screen now, with their set id (null = built without one)
  UI.hintAudit = () => [...document.querySelectorAll(".hint-bar, .dlg__keys, .cl-md__keys, .tr-popkeys, .offer__keys, .mgmt-keys")]
    .filter(b => (b.offsetParent !== null || b.getClientRects().length) && !b.closest(".screen:not(.is-active), [hidden]"))
    .map(b => ({ set: b.dataset.hintSet || b.closest("[data-hint-set]")?.dataset.hintSet || null, keys: [...b.querySelectorAll("[data-hint-key]")].map(h => h.dataset.hintKey + " " + h.textContent.trim()).join(" | "), el: b.className }));
})();
