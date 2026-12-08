/* Simulate Day Result = Figma frames (page Prototype, row y69251):
     Sponsor 1128:143288 | Manager 1128:143460 | Random Event 1128:143632 | Social Media 1128:143804 | Interview 1128:143976
     base / template 1128:140320.
   Shown right after a Simulate day choice. sim-events.js passes the TYPE and the ID of what was picked; this module reads the
   type, picks its format (card + rows), then plays the result:
     card lands 0-600 ms (scale .85 > 1, ease out back)
     per row: count 0 > value 800 ms (ease out cubic), then its Player Hub cell ticks old > new (no flying bubble),
     the cell ticks old > new 400 ms + gold ring, delta tag under it; the next row starts on land.
     Sponsor = no lerp, Hub untouched (effects start after its challenges).
   A / B / click: while playing = skip to the end, after = Continue (close).

   API (window.MTX_SIM_RESULT)
     snapshot()                       -> Hub values now (take it BEFORE the choice applies anything)
     show({ type, id, ctx, snap }, { onClose })
       type "manager"  id "MGR_93"                     card + buffs (buff tags on the Hub, values unchanged)
            "sponsor"  id "SPN_13|1|0"                 card + challenges (0 / target) + locked benefits
            "event"    id "EVN_1"   ctx { ev, variant } Event Card + instant stats (applied) + continuous buffs
            "interview" id tone     ctx { lines, cardHtml, question }   rolled lines (applied here)
            "post"     id slot      ctx { lines, cardHtml, postHtml, applied:true }  (screen-media already applied them)
     press(btn)  -> true when handled ("a" | "b" | "y" ...)
     isOpen(), close()
   Hub targets: Money > wallet cash, EXP > E, SXP > S, RXP > R, Fans / Fanbase / Followers > Fans cell (new, right of the HUD).
   CSS: screens.css block "Simulate Day Result (sim-result.js)". Markup: index.html #modalSimResult. */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const P = () => window.MTX_PLAYER;
  const media = () => window.MTX_SCREENS?.media;
  // one global time: the whole in + every row ends at T.total (1.8 s) however many rows there are
  const T = { total: 1800, cardIn: 450, tick: 400, out: 300, bgOut: 420 };
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  // ---------------------------------------------------------------- stat name -> Hub target
  function targetOf(label) {
    const l = String(label || "").toLowerCase();
    if (/money|cash/.test(l)) return "cash";
    if (/^(current )?sxp/.test(l)) return "s";
    if (/^(current )?rxp|reputation/.test(l)) return "r";
    if (/^(current )?exp\b|^xp\b/.test(l)) return "e";
    if (/fan|follower/.test(l)) return "fans";
    return null;
  }
  // one row model: k label, n signed number, unit "" | "%", tail text after the number, buff = not added to the value
  function row(k, n, o = {}) {
    const target = o.target === undefined ? targetOf(k) : o.target;
    return { k, n: +n || 0, unit: o.unit || "", tail: o.tail || "", neg: o.neg != null ? o.neg : n < 0,
      target, buff: !!o.buff, apply: o.apply !== false && !o.buff && !!target, status: o.status || "" };
  }
  // "+1500 Money" / "-250 Fan" / "+5% Increase Match Fitness Cost" -> row
  function lineRow(line, applied) {
    const m = String(line).trim().match(/^([+-]?)\s*([\d,.]+)(%?)\s*(.*)$/);
    if (!m) return row(String(line), 0, { target: null });
    const n = (m[1] === "-" ? -1 : 1) * Number(m[2].replace(/,/g, ""));
    const k = m[4].replace(/\bFan\b/, "Fans").replace(/^Increase /, "");
    const bad = /cost/i.test(k) ? n > 0 : n < 0;
    return row(k, n, { unit: m[3], neg: bad, buff: !!m[3], apply: !applied });
  }

  // ---------------------------------------------------------------- formats per type
  const FORMATS = {
    manager(id) {
      const c = window.MTX_MGMT.manager(id);
      const rows = (c?.benefits || []).map(([k, v, neg, perk]) => {
        if (perk || !String(v).trim()) return { k, v: "Active", static: true, pos: true };
        const m = String(v).match(/^([+-]?)([\d,.]+)(%?)/) || [];
        const n = (m[1] === "-" ? -1 : 1) * Number(String(m[2] || 0).replace(/,/g, ""));
        const perDay = /per day/i.test(k);
        return row(k.replace(/ per day$/i, perDay ? " per day" : ""), n, { unit: m[3] || "", neg, buff: true,
          status: perDay ? "Every day" : "", target: /fitness/i.test(k) ? null : targetOf(k.replace(/ (Gain|per day)$/i, "")) });
      });
      return { kind: "mgmt", card: `<div class="sr-card__mgmt">${window.MTX_MGMT.card(id)}</div>`, head: ["Stat", "Change"], rows };
    },
    sponsor(id) {
      const M = window.MTX_MGMT, c = M.resolve(id);
      const rows = (c?.challenges || []).map(([k, target]) => ({ k, v: `0 / ${fmt(target)}`, static: true }));
      rows.push({ k: "Challenge Deadline", v: `${c?.deadline ?? 0} ${c?.deadline === 1 ? "Day" : "Days"}`, static: true, neg: true });
      const locked = (c?.benefits || []).map(([k, v]) => ({ k, v, static: true, locked: true, pos: true }));
      return { kind: "mgmt", card: `<div class="sr-card__mgmt">${M.card(id, { state: "inactive", offer: true })}</div>`,
        head: ["Challenge", "Progress"], rows, second: { head: ["Unlocks after quest", "Locked"], rows: locked }, noHub: true };
    },
    event(id, ctx) {
      const { ev, variant: v } = ctx;
      const rows = [];
      (v?.instant || []).forEach(x => {
        if (x.kind === "text") rows.push({ k: "Effect", v: x.text, static: true });
        else rows.push(row(x.label, x.value, { unit: x.unit === "%" ? "%" : "", buff: x.unit === "%" || /^current /i.test(x.label),
          neg: x.good === false, tail: x.unit === "Days" ? " days" : "", target: x.unit === "Days" ? null : undefined }));
      });
      (v?.continuous || []).forEach(x => rows.push(row(x.label, x.value, { unit: x.unit === "%" ? "%" : "", buff: true,
        neg: x.good === false, status: x.days ? `${x.days} days` : "", target: targetOf(String(x.label).replace(/ Gain$/i, "")) })));
      return { kind: "event", card: window.MTX_EVENT_CARD.html(ev, v), head: ["Stat", "Change"], rows };
    },
    interview(id, ctx) {
      return { kind: "answer", card: `<p class="sr-question">&ldquo;${esc(ctx.question || "")}&rdquo;</p><div class="sr-card__answer">${ctx.cardHtml || ""}</div>`,
        head: ["Stat", "Change"], rows: (ctx.lines || []).map(l => lineRow(l, ctx.applied)) };   // benefits only, no personality row
    },
    post(id, ctx) {
      return { kind: "answer", card: `<div class="sr-card__post">${ctx.postHtml || ""}</div><div class="sr-card__answer sr-card__answer--post">${ctx.cardHtml || ""}</div>`,
        head: ["Stat", "Change"], rows: (ctx.lines || []).map(l => lineRow(l, ctx.applied)) };   // benefits only, no personality row
    }
  };
  const TONE_ACC = { Professional: "#03d0a4", Controversy: "#ff0027", Boastful: "#c509ff", Cold: "#4190e3" };
  const toneRow = tone => tone && TONE_ACC[tone] ? Object.assign(row(tone, 1, { target: null }), { color: TONE_ACC[tone] }) : null;

  // ---------------------------------------------------------------- Hub (copy of the Player HUD + Fans cell, values driven here)
  function snapshot() {
    const s = P()?.get?.() || {};
    const tr = t => ({ level: s[t]?.level || 1, xp: s[t]?.xp || 0, need: P()?.need?.(t) || 1 });
    return { cash: s.cash || 0, e: tr("e"), s: tr("s"), r: tr("r"), fans: media()?.getFollowers?.() ?? 125420 };
  }
  function hubHtml() {
    const tpl = document.getElementById("tpl-player-hud");
    const box = document.createElement("div");
    box.appendChild(tpl.content.cloneNode(true));
    const hud = box.querySelector(".player-hud");
    // keep the look, drop the bindings: player.js render() must not overwrite the values we tick
    hud.querySelectorAll("[data-pl]").forEach(el => { el.dataset.hub = el.dataset.pl; el.removeAttribute("data-pl"); });
    const cash = hud.querySelector("[data-pl-cash]");
    if (cash) { cash.removeAttribute("data-pl-cash"); cash.closest(".wallet__cell").dataset.hub = "cash"; cash.classList.add("sr-hub__cash"); }
    hud.querySelectorAll("[data-pl-l],[data-pl-tickets],[data-pl-rank],[data-store-r]").forEach(el => { el.removeAttribute("data-pl-l"); el.removeAttribute("data-pl-tickets"); el.removeAttribute("data-store-r"); });
    hud.classList.remove("player-hud");
    hud.classList.add("player-hud", "sr-hub__hud");
    return hud.outerHTML + `<div class="sr-fans" data-hub="fans"><span class="sr-fans__k">Fans</span><b class="sr-fans__v"></b></div>`;
  }
  // write one Hub cell from a value set { cash, e, s, r, fans }
  function drawHub(root, v) {
    const cell = k => root.querySelector(`.sr-hub [data-hub="${k}"]`);
    ["e", "s", "r"].forEach(t => {
      const c = cell(t);
      if (!c) return;
      c.querySelector(".level-chip__value").textContent = v[t].level;
      c.querySelector(".level-chip__xp").textContent = `${fmt(v[t].xp)} / ${fmt(v[t].need)} XP`;
      c.style.setProperty("--p", Math.min(100, v[t].xp / v[t].need * 100).toFixed(1) + "%");
    });
    const cash = cell("cash")?.querySelector(".wallet__value");
    if (cash) cash.textContent = fmt(v.cash);
    const fans = cell("fans")?.querySelector(".sr-fans__v");
    if (fans) fans.textContent = fmt(v.fans);
    const s = P()?.get?.() || {};
    const l = root.querySelector(".sr-hub .wallet__value--gold");
    if (l && s.l != null) l.textContent = fmt(s.l);
  }

  // ---------------------------------------------------------------- rows
  const valText = (r, n) => (r.n > 0 ? "+" : r.n < 0 ? "-" : "") + fmt(Math.abs(n)) + r.unit + r.tail;
  const tagText = r => valText(r, r.n) + (r.buff && r.unit === "%" ? " " + r.k.replace(/^current /i, "").toUpperCase() : "");
  function rowHtml(r, i) {
    if (r.static) return `<div class="sr-row${r.locked ? " is-locked" : ""}" data-i="${i}"><span class="sr-row__k">${esc(r.k)}</span>` +
      `<span class="sr-row__v${r.neg ? " is-neg" : r.pos ? " is-pos" : ""}">${esc(r.v)}</span></div>`;
    const cls = r.color ? "" : r.neg ? " is-neg" : " is-pos";
    // duration ("3 days", "Every day") goes in the label, not its own column (user 2026-12-03)
    const label = r.status ? `${r.k} ${r.status.replace(/\b\w/g, c => c.toUpperCase())}` : r.k;   // no brackets in labels (user): just a space
    return `<div class="sr-row is-waiting" data-i="${i}"><span class="sr-row__k">${esc(label)}</span>` +
      `<span class="sr-row__v${cls}"${r.color ? ` style="color:${r.color}"` : ""}>${valText(r, 0)}</span></div>`;
  }
  function listHtml(f) {
    const head = h => `<div class="sr-list__head"><span>${esc(h[0])}</span><span>${esc(h[1])}</span></div>`;
    const second = f.second ? `<div class="sr-list__head sr-list__head--inner"><span>${esc(f.second.head[0])}</span><span>${esc(f.second.head[1])}</span></div>` +
      f.second.rows.map((r, i) => rowHtml(r, "b" + i)).join("") : "";
    return head(f.head) + `<div class="sr-list__rows">${f.rows.map(rowHtml).join("")}${second}</div>` +
      `<div class="scrollbar sr-list__bar" data-figma="MTX / Scrollbar 719:78179" aria-hidden="true" hidden><span class="scrollbar__thumb"></span></div>`;   // same scrollbar as Rewards / Store
  }

  // ---------------------------------------------------------------- state
  let root = null, model = null, hub = null, onClose = null, timers = [], playing = false, under = null, leaving = false;
  const wait = ms => new Promise(res => timers.push(setTimeout(res, ms)));
  const animated = () => window.MTX_UI?.motion?.enabled !== false && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let runId = 0;

  function setHints() {
    const nav = root.querySelector(".hint-bar");
    if (nav && window.MTX_UI?.hintBar) nav.outerHTML = window.MTX_UI.hintBar(playing ? "event.resultPlaying" : "event.result");
  }

  function show(payload, opts = {}) {
    root = document.getElementById("modalSimResult");
    const fmtFn = FORMATS[payload.type];
    if (!root || !fmtFn) { opts.onClose?.(); return false; }
    const f = fmtFn(payload.id, payload.ctx || {});
    f.rows = f.rows.filter(Boolean);
    model = { ...f, type: payload.type };
    onClose = opts.onClose || null;
    under = opts.under || null;   // the choice page: its background stays under the result (Random Event = the picked card's art)
    leaving = false;
    root.classList.remove("is-leaving");
    root.classList.toggle("is-over", !!under);
    hub = JSON.parse(JSON.stringify(payload.snap || snapshot()));
    root.dataset.type = payload.type;
    root.dataset.kind = f.kind;
    root.querySelector(".sr-card").innerHTML = f.card;
    root.querySelector(".sr-card").querySelectorAll(".is-focused,[tabindex]").forEach(el => { el.classList.remove("is-focused"); el.removeAttribute("tabindex"); });
    root.querySelector(".sr-hub").innerHTML = hubHtml();
    root.querySelector(".sr-list").innerHTML = listHtml(f);
    drawHub(root, hub);
    const rowsBox = root.querySelector(".sr-list__rows"), bar = root.querySelector(".sr-list__bar");
    const syncBar = () => window.MTX_UI?.syncScrollbar?.(rowsBox, bar, { side: "inside", gap: 0 });
    rowsBox.addEventListener("scroll", syncBar, { passive: true });
    requestAnimationFrame(syncBar);
    const slides = root.querySelectorAll(".sr-list__head, .sr-row");
    slides.forEach((el, i) => el.style.setProperty("--i", i));   // rows slide in one by one
    root.style.setProperty("--sr-step", Math.min(70, 320 / Math.max(1, slides.length - 1)) + "ms");   // the stagger fits 320 ms in total
    root.style.display = "flex";
    root.classList.remove("is-in");
    void root.offsetWidth;
    if (animated()) root.classList.add("is-in");
    playing = !f.noHub && f.rows.some(r => !r.static);
    setHints();
    const id = ++runId;
    if (playing) play(id); else if (f.noHub) finishStatic();
    return true;
  }
  function finishStatic() { root.querySelectorAll(".sr-row").forEach(el => el.classList.remove("is-waiting")); }

  async function play(id) {
    await wait(animated() ? T.cardIn : 0);
    if (id !== runId || !playing || !model) return;   // closed / reopened during the card-in
    const rowsEl = root.querySelector(".sr-list__rows");
    const live = model.rows.filter(r => !r.static).length;
    const per = (T.total - T.cardIn) / Math.max(1, live), countMs = per * .6, restMs = per - countMs;   // each row: count 60 %, Hub tick 40 %
    const start = performance.now();
    let k = 0;   // rows end on fixed times (start + k * per), so frame lag never adds up
    for (let i = 0; i < model.rows.length; i++) {
      if (id !== runId || !playing) return;
      const r = model.rows[i];
      if (r.static || r.done) continue;
      const el = rowsEl.querySelector(`.sr-row[data-i="${i}"]`);
      // keep the active row inside the 706 px viewport
      if (el.offsetTop + el.offsetHeight > rowsEl.scrollTop + rowsEl.clientHeight) rowsEl.scrollTo({ top: el.offsetTop - rowsEl.clientHeight + el.offsetHeight + 8, behavior: "smooth" });
      el.classList.remove("is-waiting");
      el.classList.add("is-active");
      await count(el, r, id, Math.max(60, start + k * per + countMs - performance.now()));
      if (id !== runId || !playing) return;
      land(r, Math.min(T.tick, restMs));
      k++;
      await wait(Math.max(0, start + k * per - performance.now()));
      el.classList.remove("is-active");
      el.classList.add("is-done");
      r.done = true;
    }
    if (id === runId) { playing = false; setHints(); }
  }
  function count(el, r, id, ms) {
    const v = el.querySelector(".sr-row__v");
    if (!animated()) { v.textContent = valText(r, r.n); return Promise.resolve(); }
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        if (id !== runId || !playing) return res();
        const p = Math.min(1, (now - t0) / ms);
        v.textContent = valText(r, r.n * easeOutCubic(p));
        if (p < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  }
  // stage px of an element relative to the modal (the stage is scaled to the window)
  function boxOf(el) {
    const m = root.getBoundingClientRect(), b = el.getBoundingClientRect(), k = 1920 / m.width;
    return { x: (b.left - m.left) * k, y: (b.top - m.top) * k, w: b.width * k, h: b.height * k };
  }
  // apply (unless already applied by the choice) and tick the Hub cell old > new
  function land(r, ms = T.tick) {
    if (r.landed) return;
    r.landed = true;
    if (r.apply) applyRow(r);
    if (!r.target) return;
    const cell = root.querySelector(`.sr-hub [data-hub="${r.target}"]`);
    const before = JSON.parse(JSON.stringify(hub));
    if (!r.buff) {
      const now = snapshot();
      hub[r.target] = now[r.target];
    }
    tick(before, hub, r.target, ms);
    if (cell) {
      cell.classList.remove("is-landing");
      void cell.offsetWidth;
      cell.classList.add("is-landing");
      if (r.buff) return;   // buffs (Manager EXP Gain +20% ...) change no Hub value: no delta tag
      let tag = cell.querySelector(".sr-delta");
      if (!tag) { tag = document.createElement("span"); tag.className = "sr-delta"; cell.appendChild(tag); }
      tag.textContent = tagText(r);
      tag.classList.toggle("is-neg", r.neg);
    }
  }
  function tick(a, b, key, ms = T.tick) {
    if (!animated()) { drawHub(root, b); return; }
    const t0 = performance.now(), lerp = (x, y, p) => x + (y - x) * p;
    const step = now => {
      if (!root) return;
      const p = easeOutCubic(Math.min(1, (now - t0) / ms));
      const v = JSON.parse(JSON.stringify(b));
      if (key === "cash" || key === "fans") v[key] = lerp(a[key], b[key], p);
      else if (a[key].level === b[key].level) v[key].xp = lerp(a[key].xp, b[key].xp, p);
      drawHub(root, v);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function applyRow(r) {
    const n = Math.round(r.n);
    if (r.target === "cash") { const s = P()?.get?.(); if (s) P().set({ cash: Math.max(0, s.cash + n) }); }
    else if (["e", "s", "r"].includes(r.target)) P()?.addXp?.(r.target, n);
    else if (r.target === "fans") media()?.addFollowers?.(n);
  }

  // finish every row at once (A while playing)
  function skip() {
    runId++;
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    root.classList.remove("is-in");
    model.rows.forEach((r, i) => {
      if (r.static) return;
      const el = root.querySelector(`.sr-row[data-i="${i}"]`);
      el.querySelector(".sr-row__v").textContent = valText(r, r.n);
      el.classList.remove("is-waiting", "is-active");
      el.classList.add("is-done");
      land(r);
    });
    drawHub(root, hub);
    setHints();
  }
  // Continue: result elements leave, then the shared background fades out (hard = at once, e.g. the dev panel)
  function close(hard) {
    if (!root || root.style.display === "none" || (leaving && hard !== true)) return;
    if (playing) skip();
    runId++;
    timers.forEach(clearTimeout); timers = [];
    const finish = () => {
      leaving = false;
      root.style.display = "none";
      root.classList.remove("is-in", "is-leaving", "is-over");
      if (under) { under.style.display = "none"; under.classList.remove("sr-under", "sr-under-out"); under = null; }
      const cb = onClose;
      onClose = null;
      model = null;
      cb?.();
    };
    if (hard === true || !animated()) { finish(); return; }
    leaving = true;
    root.classList.remove("is-in");
    void root.offsetWidth;
    root.classList.add("is-leaving");
    under?.classList.add("sr-under-out");
    setTimeout(finish, T.out + T.bgOut);
  }
  function press(btn) {
    if (!isOpen()) return false;
    if (leaving) return true;
    if (btn === "a" || btn === "b") { if (playing) skip(); else close(); return true; }
    return true;   // the rest is ignored while the result is up
  }
  // D-pad / L-stick up / down (repeats while held): one row per step; R-stick: analog (app.js calls MTX_UI.rStickScroll)
  const rowsBox = () => root?.querySelector(".sr-list__rows");
  let navTarget = null;
  function nav(dir) {
    const box = rowsBox();
    if (!isOpen() || !box || leaving) return true;
    if (dir !== "up" && dir !== "down") return true;
    const max = box.scrollHeight - box.clientHeight;
    const base = navTarget != null && box.dataset.navT === String(navTarget) ? navTarget : box.scrollTop;   // keep stepping from where the last step is going
    navTarget = Math.max(0, Math.min(max, base + (dir === "up" ? -68 : 68)));
    box.dataset.navT = String(navTarget);
    box.scrollTo({ top: navTarget, behavior: "smooth" });
    return true;
  }
  const UI = window.MTX_UI = window.MTX_UI || {};
  const prevStick = UI.rStickScroll;
  UI.rStickScroll = y => {
    if (isOpen() && !leaving) { const box = rowsBox(); if (box) { box.scrollTop += y * 22; navTarget = null; } return; }
    prevStick?.(y);
  };
  const isOpen = () => !!root && root.style.display !== "none" && !!model;

  document.addEventListener("click", e => {
    if (!isOpen() || !e.target.closest?.("#modalSimResult")) return;
    press("a");
  });

  window.MTX_SIM_RESULT = { show, snapshot, press, nav, close, isOpen, FORMATS, targetOf };
})();
