(function () {
  window.MTX_SCREENS = window.MTX_SCREENS || {};

  /* Quests = Figma "Quests - style colors" 977:75714 (user 2026-12-04).
     Left: Style Level Panel (style name, Style Level, quests done / needed, "Rank up to Style Level NN").
     Right: Quest List, one row per quest (title, objective, progress bar, count, Tracked tag, Completed overlay).
     Top: level tabs 01-05 (LT / RT). Colours follow the style picked on the Tactical screen (--style-color).

     Data = mtx/js/data/quests-phranakorn.js (wiki 08-data-tables/25-Phranakorn-Quest). Tier N = the quests that rank the
     style up to the next Style Level; Level 05 shows the Maxed card. Only Phranakorn has a quest table so far:
     the other styles show the same quests until their tables exist.

     Tab lock: a tab whose quests the player's Tactical Style Level can not work on yet (Tier N needs Style Level N - 1)
     shows a lock. A locked tab can still be opened read only (no Track, progress 0). */

  //#region [Variables/Fields]
  let api = null;
  const P = () => window.MTX_PLAYER;
  const DATA = () => window.MTX_QUEST_DATA?.phranakorn;
  const MAX_LEVEL = 5;
  const FIRST_TAB = 1;   // tabs 01-05 = Style Level 1-5 (user 2026-12-11). Tab N lists the Tier N + 1 quests that rank N up to N + 1;
                         // tab 05 = max level: no quests, a Maxed card instead
  const curStyle = () => window.MTX_SCREENS.tactical?.getSelStyle?.() || "phranakhon";
  const curLevel = () => Math.min(MAX_LEVEL, Math.max(1, P() ? P().styleOf(curStyle()).level : 1));
  const doneCount = () => (P() ? P().styleOf(curStyle()).quests : 0);   // quests done toward the next Style Level

  let viewLevel = 1;           // tab shown (1-5)
  let shownStyle = null;       // style + level the list was last opened for
  let shownLevel = 0;
  let questFocus = 0;          // index of the focused quest in that tier
  const tracked = new Set();   // quest ids
  const MAX_TRACK = 4;         // thread #38: at most 4 tracked
  //#endregion

  //#region [Helpers]
  const fmt = n => n.toLocaleString("en-US");
  const pad = n => String(n).padStart(2, "0");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tierOf = lv => DATA()?.tiers.find(t => t.tier === lv) || null;
  const questsOf = lv => (tierOf(lv)?.quests || []).map(([id, name, desc, target]) => ({ id, name, desc, target }));
  const needOf = lv => tierOf(lv)?.quests.length || 0;
  // tab N = Style Level N: its quests are Tier N + 1. Levels above the current one are locked, levels below are cleared
  const tabQuests = lv => questsOf(lv + 1);
  const tabNeed = lv => needOf(lv + 1);
  const isMax = lv => lv >= MAX_LEVEL;
  const isLocked = lv => lv > curLevel();
  const isCleared = lv => lv < curLevel();
  // sample progress for quests not done yet (the prototype has no fight stats): fixed per quest, some still at 0
  const sampleFrac = i => [0.64, 0.34, 0, 0.82, 0.12, 0.5, 0, 0.27, 0.71, 0.05][i % 10];

  // one quest's state on the shown tab: { cur, done, locked }
  function stateOf(lv, i, target) {
    if (isLocked(lv)) return { cur: 0, done: false, locked: true };
    if (isCleared(lv)) return { cur: target, done: true, locked: false };
    if (i < doneCount()) return { cur: target, done: true, locked: false };   // the first n quests of the tier are done
    return { cur: Math.floor(target * sampleFrac(i)), done: false, locked: false };
  }
  //#endregion

  //#region [Public Methods]
  function bindApi(coreApi) { api = coreApi; }

  // the player store unlocks Style Levels with these targets: level L -> L + 1 needs every Tier L + 1 quest
  function syncTargets() {
    if (!window.MTX_PLAYER || !DATA()) return;
    const t = [2, 3, 4, 5].map(needOf);
    window.MTX_PLAYER.CONFIG.styleTargets = [...t, t[t.length - 1]];
  }
  syncTargets();

  function init(coreApi) {
    api = coreApi;
    syncTargets();
    P()?.on(() => { if (api.getCur() === "quests") enter(); });
    api.bind("mqList")?.addEventListener("scroll", syncScroll, { passive: true });   // mouse wheel scrolls the list
    api.bind("mqTabs")?.addEventListener("click", e => {
      const tab = e.target.closest(".lb-tab");
      if (!tab) return;
      stepLevel(+tab.dataset.level - viewLevel);
    });
    renderAll();
  }

  function enter() {
    // another style (or a new Style Level): open on the tab it is working on
    if (shownStyle !== curStyle() || shownLevel !== curLevel()) { shownStyle = curStyle(); shownLevel = curLevel(); viewLevel = curLevel(); questFocus = 0; }
    renderAll();
  }

  function focus(el) {
    if (!el || !el.classList.contains("qs-row")) return;
    questFocus = +el.dataset.index;
    reveal(el);
  }

  // keep the focused row in view (a mouse hover selects without scrolling: pointer-input.js)
  function reveal(row) {
    if (window.MTX_POINTER?.isHoverPick?.()) return;
    const list = api.bind("mqList");
    if (!list || !row || !list.contains(row)) return;
    const pad = parseFloat(getComputedStyle(list).paddingTop) || 0;
    const top = row.offsetTop - pad, bottom = row.offsetTop + row.offsetHeight - pad;
    const view = list.clientHeight - 2 * pad;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + view) list.scrollTop = bottom - view;
    syncScroll();
  }

  function syncScroll() {
    const list = api.bind("mqList"), bar = api.$("#s-quests .qs-scroll"), thumb = api.bind("questThumb");
    if (!list || !bar || !thumb) return;
    window.MTX_UI?.watchScrollbar?.(list, syncScroll);   // re-check the show rule when the list changes
    const over = list.scrollHeight - list.clientHeight;
    bar.hidden = over <= 1;
    if (bar.hidden) return;
    const view = bar.clientHeight;
    const h = Math.max(48, Math.round(view * list.clientHeight / list.scrollHeight));
    thumb.style.height = h + "px";
    thumb.style.top = Math.round(list.scrollTop / over * (view - h)) + "px";
  }

  function renderAll() {
    renderPanel();
    renderTabs();
    renderList();
  }

  // Style Level Panel follows the tab shown (user 2026-12-04): its level, art, quests done / needed to reach it.
  // A locked level gets the Lock overlay (Figma 1174:117057): black 50 % + lock, count and rank-up line hidden.
  function renderPanel(animate) {
    const lv = viewLevel, locked = isLocked(lv), cleared = isCleared(lv);
    const need = tabNeed(lv), done = cleared ? need : locked ? 0 : Math.min(doneCount(), need);
    const max = isMax(lv);
    api.$("#s-quests .qs-panel")?.classList.toggle("is-max", max);
    api.$("#s-quests .qs-panel")?.classList.toggle("is-locked", locked);
    // every quest of this level done: no count / rank line (user 2026-12-04)
    api.$("#s-quests .qs-panel")?.classList.toggle("is-finished", !locked && done >= need);
    const tactical = api.getScreen("tactical");
    const st = tactical?.getStyles?.()[curStyle()];
    if (st) api.bind("mqStyleName").textContent = st.title;
    api.bind("mqLevel").textContent = pad(lv);
    api.bind("mqDone").textContent = done;
    api.bind("mqNeed").textContent = `/${need}`;
    // max level: the Cleared stamp reads Maxed (user 2026-12-11)
    api.bind("mqCleared").textContent = max ? "Mastered" : "Cleared";
    api.bind("mqClearedNote").textContent = max ? "Max Tactical Style Level" : `All ${need} quests completed`;
    api.bind("mqRank").textContent = `Rank up to Style Level ${pad(lv + 1)}`;
    // line art of the Style Level shown (Figma 972:75246 content 01-05)
    renderArt(animate);
  }

  // panel line art follows the tab shown (user 2026-12-04): Figma 972:75246 content 01-05.
  // On a tab change the old art dissolves away and the new one dissolves in through noise (not a plain fade):
  // the lines appear patch by patch with a gold edge on the dissolve front, like a yantra rising on the surface.
  let artUrl = "";
  function renderArt(animate) {
    const panel = api.$("#s-quests .qs-panel"), host = api.$("#s-quests .qs-panel__art:not(.is-out)");
    if (!panel || !host) return;
    const url = `url(${new URL(`mtx/assets/img/quests/style-level-art-${pad(viewLevel)}.webp`, document.baseURI).href})`;   // absolute: a url() in a custom property resolves against the stylesheet
    bakeNoise();
    if (url === artUrl) return;
    const prev = artUrl;
    artUrl = url;
    const motion = animate && prev && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.querySelectorAll(".qs-panel__art.is-out").forEach(el => el.remove());
    if (motion) {
      const out = host.cloneNode(true);   // keeps the baked noise masks
      out.classList.add("is-out");
      out.style.setProperty("--qs-art", prev);
      host.after(out);
      dissolve(out, "out", 520, () => out.remove());
    }
    panel.style.setProperty("--qs-art", url);
    if (motion) dissolve(host, "in", 900, null, 120);
    else { cancelAnimationFrame(host._dis); host.style.filter = ""; }
  }

  // SVG filter: fractal noise thresholded by t (feFuncA slope / intercept) -> reveal mask; a slightly stricter threshold
  // gives the band at the front, painted gold on the lines only. One filter per direction (in / out, other seeds).
  function dissolveFilter(dir) {
    const id = `qsDissolve-${dir}`;
    let f = document.getElementById(id);
    if (f) return f;
    let svg = document.getElementById("qsDissolveDefs");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "qsDissolveDefs";
      svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
      svg.style.cssText = "position:absolute;width:0;height:0";
      document.body.appendChild(svg);
    }
    svg.insertAdjacentHTML("beforeend",
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      // noise = coarse patches + fine grain (user 2026-12-04 "gain noise detail, too flat"): the grain breaks the dissolve
      // front into speckles, so the lines appear grain by grain instead of in smooth blobs
      `<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="${dir === "in" ? 7 : 23}" result="n1"/>` +
      `<feColorMatrix in="n1" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1" result="c1"/>` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${dir === "in" ? 3 : 41}" result="n2"/>` +
      `<feColorMatrix in="n2" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1" result="c2"/>` +
      `<feComposite in="c1" in2="c2" operator="arithmetic" k1="0" k2="0.78" k3="0.42" k4="-0.1" result="mix"/>` +
      `<feColorMatrix in="mix" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na"/>` +
      `<feComponentTransfer in="na" result="a"><feFuncA class="qs-fa" type="linear" slope="22" intercept="-22"/></feComponentTransfer>` +
      `<feComponentTransfer in="na" result="a2"><feFuncA class="qs-fb" type="linear" slope="22" intercept="-22"/></feComponentTransfer>` +
      `<feComposite in="a" in2="a2" operator="out" result="edge"/>` +
      `<feComposite in="SourceGraphic" in2="a2" operator="in" result="src"/>` +
      `<feFlood class="qs-fc" flood-color="#ffffff" result="gold"/>` +
      `<feComposite in="gold" in2="edge" operator="in" result="goldEdge"/>` +
      `<feComposite in="goldEdge" in2="SourceAlpha" operator="in" result="goldLines"/>` +
      `<feMerge><feMergeNode in="src"/><feMergeNode in="goldLines"/></feMerge></filter>`);
    return document.getElementById(id);
  }

  const mixWhite = (hex, w) => {
    const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * w));
    return `rgb(${c.join(" ")})`;
  };

  function dissolve(el, dir, ms, done, delay = 0) {
    const f = dissolveFilter(dir), fa = f.querySelector(".qs-fa"), fb = f.querySelector(".qs-fb");
    const K = 22, W = 0.09;   // edge sharpness, gold band width (noise units)
    cancelAnimationFrame(el._dis);
    // dissolve front = the same light colour as the shine (style colour 55 % + white)
    const sub = getComputedStyle(api.screens?.quests || document.body).getPropertyValue("--sub").trim() || "#e6003f";
    f.querySelector(".qs-fc").setAttribute("flood-color", mixWhite(sub, 0.45));
    el.style.filter = `url(#${f.id})`;
    const t0 = performance.now() + delay;
    const step = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const e = dir === "in" ? 1 - Math.pow(1 - k, 2) : k * k;          // in: ease out, out: ease in
      const p = dir === "in" ? e : 1 - e;                                // shown part of the art
      const T = 0.98 - p * 1.06;                                          // noise threshold (noise ~0.15-0.85)
      fa.setAttribute("intercept", (-K * T).toFixed(3));
      fb.setAttribute("intercept", (-K * (T + W)).toFixed(3));
      if (k < 1) { el._dis = requestAnimationFrame(step); return; }
      el.style.filter = "";
      done?.();
    };
    el._dis = requestAnimationFrame(step);
  }

  // light along the lines (as the Attributes emblem): 3 seamless noise tiles, baked once, used as masks that CSS pans
  let baked = false;
  function bakeNoise() {
    const host = api.$("#s-quests .qs-panel__art");
    if (baked || !host) return;
    baked = true;
    const W = 690, size = 5, cut = 0.5, soft = 4;
    const tile = seed => {
      let x = seed * 9301 + 49297;
      const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
      const big = document.createElement("canvas");
      big.width = big.height = W * 3;
      const bg = big.getContext("2d");
      bg.imageSmoothingEnabled = true;
      [[size, 1], [Math.round(size * 2.3), 0.45]].forEach(([cells, al]) => {
        const sm = document.createElement("canvas");
        sm.width = sm.height = cells * 3;
        const sg = sm.getContext("2d"), d = sg.createImageData(cells, cells);
        for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
        for (let ty = 0; ty < 3; ty++) for (let tx = 0; tx < 3; tx++) sg.putImageData(d, tx * cells, ty * cells);
        bg.globalAlpha = al;
        bg.drawImage(sm, 0, 0, W * 3, W * 3);
      });
      const nz = bg.getImageData(W, W, W, W);   // middle tile = seamless
      for (let i = 0; i < nz.data.length; i += 4) {
        nz.data[i + 3] = 255 * Math.max(0, Math.min(1, (nz.data[i] / 255 - cut) * soft));
        nz.data[i] = nz.data[i + 1] = nz.data[i + 2] = 0;
      }
      const c = document.createElement("canvas");
      c.width = c.height = W;
      c.getContext("2d").putImageData(nz, 0, 0);
      return c.toDataURL();
    };
    host.querySelectorAll(".qs-art__n").forEach((el, i) => { el.style.setProperty("--qs-noise", `url(${tile(i + 1)})`); });
    host.classList.add("is-baked");
  }

  // Maxed card (tab 05): the style reached the top Style Level. Locked until then
  function maxCardHtml(lv) {
    const st = api.getScreen("tactical")?.getStyles?.()[curStyle()];
    const name = esc(st?.title || "Style"), total = [2, 3, 4, 5].reduce((s, t) => s + needOf(t), 0);
    const locked = isLocked(lv);
    return `<div class="qs-max${locked ? " is-locked" : ""}" data-figma="new: Maxed card">` +
      `<span class="qs-max__glow" aria-hidden="true"></span>` +
      `<p class="qs-max__kicker">${locked ? `${name} Tactical Style` : `You have completed all ${name} Tactical Style trials.`}</p>` +   // wording user 2026-12-15
      `<p class="qs-max__level tex-scratched">${pad(MAX_LEVEL)}</p>` +
      `<p class="qs-max__title tex-scratched">${locked ? "Locked" : "Mastered"}</p>` +
      `<p class="qs-max__note">${locked ? `Rank up from Style Level ${pad(MAX_LEVEL - 1)} to unlock.` : `You have mastered the ${name} Style.`}</p></div>`;   // wording user 2026-12-15
  }

  // level tabs = Figma lb-tabs 977:75799 (MTX / Tab): Q / E (LT / RT) or a click; not focus stops
  function renderTabs() {
    const host = api.bind("mqTabs");
    const tabs = Array.from({ length: MAX_LEVEL - FIRST_TAB + 1 }, (_, i) => {
      const lv = i + FIRST_TAB, locked = isLocked(lv);
      const cls = ["lb-tab qs-tab", lv === viewLevel ? "is-active" : "", locked ? "is-locked" : "", isCleared(lv) ? "is-cleared" : ""].filter(Boolean).join(" ");
      return `<span class="${cls}" data-level="${lv}" role="tab" aria-selected="${lv === viewLevel}"` +
        `${locked ? ` title="Reach Style Level ${pad(lv)} to unlock"` : ""}>` +
        (locked ? `<i class="qs-tab__lock" aria-hidden="true"></i>` : "") + `<span class="qs-tab__label">${pad(lv)}</span></span>`;
    }).join("");
    const g = b => window.MTX_UI?.glyph?.(b) || `<span class="glyph" data-btn="${b}">${b.toUpperCase()}</span>`;
    host.innerHTML = g("lt") + tabs + g("rt");
    const st = api.getScreen("tactical")?.getStyles?.()[curStyle()];
    const lab = api.bind("mqTabsLabel");
    if (lab) lab.textContent = `${st?.title || ""} Tactical Style Level`.trim();
  }

  function rowHtml(q, i, lv) {
    const s = stateOf(lv, i, q.target);
    const isTracked = tracked.has(q.id);
    const p = Math.min(1, s.cur / q.target) * 100;
    const cls = ["qs-row focus-ring focus-ring--3", s.done ? "is-done" : "", s.locked ? "is-locked" : "", isTracked ? "is-tracked" : ""].filter(Boolean).join(" ");
    return `<a class="${cls}" data-nav data-id="q${i}" data-index="${i}" data-fn="trackQuest" data-nav-right="q${i}" data-figma="971:82023 Quest Row">` +
      `<span class="qs-row__venue" aria-hidden="true"></span>` +
      `<span class="qs-row__scrim" aria-hidden="true"></span>` +
      `<span class="qs-row__name">${esc(q.name)}</span>` +
      `<span class="qs-row__obj">${esc(q.desc)}</span>` +
      `<span class="qs-row__bar" style="--p:${p.toFixed(1)}"><i></i></span>` +
      `<span class="qs-row__count"><b>${fmt(s.cur)}</b><small>/ ${fmt(q.target)}</small></span>` +
      (isTracked && !s.done ? `<span class="qs-row__tag" role="img" aria-label="Tracked" data-figma="1174:117152 Tracker_badge_new"></span>` : "") +
      (s.done ? `<span class="qs-row__done"><b>Completed</b></span>` : "") + `</a>`;
  }

  function renderList() {
    const list = api.bind("mqList"), lv = viewLevel, qs = tabQuests(lv);
    const lockNote = api.bind("mqLockNote"); if (lockNote) lockNote.textContent = `Rank up from Style Level ${pad(Math.max(1, lv - 1))} to unlock.`;   // wording user 2026-12-15
    api.bind("mqTracking").textContent = `Tracked ${tracked.size}/${MAX_TRACK}`;   // Figma 978:79742
    api.bind("mqTracking").hidden = !qs.length;   // Maxed card: nothing to track
    if (!qs.length) {
      // tab 05 = max Style Level: no quests left, a Maxed card fills the list (user 2026-12-11)
      list.innerHTML = maxCardHtml(lv);
      if (api.screens?.quests) api.screens.quests.dataset.first = "";
      syncScroll();
      return;
    }
    // unfinished quests first, completed after (Figma 971:81475); rows keep their quest index
    const order = qs.map((q, i) => i).sort((a, b) =>
      (stateOf(lv, a, qs[a].target).done ? 1 : 0) - (stateOf(lv, b, qs[b].target).done ? 1 : 0) || a - b);
    list.innerHTML = order.map(i => rowHtml(qs[i], i, lv)).join("");
    list.querySelectorAll(".qs-row").forEach((r, n) => r.style.setProperty("--i", Math.min(n, 7)));
    if (api.screens?.quests) api.screens.quests.dataset.first = `q${order[0]}`;
    list.scrollTop = 0;
    syncScroll();
  }

  // re-render rows but keep the focus and scroll
  function refreshRows() {
    const list = api.bind("mqList"), top = list.scrollTop;
    const onRow = api.getFocused()?.classList.contains("qs-row");
    renderList();
    list.scrollTop = top;
    syncScroll();
    if (onRow) api.setFocus(api.$(`#s-quests .qs-row[data-index="${questFocus}"]`));
  }

  // tab change: panel text and quest rows come in from the side of the move (restarts on every change)
  function swapIn(dir) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scr = api.screens?.quests;
    if (!scr) return;
    scr.style.setProperty("--qs-dir", dir > 0 ? 1 : -1);
    scr.classList.remove("qs-swap");
    void scr.offsetWidth;   // restart the CSS animations
    scr.classList.add("qs-swap");
    clearTimeout(scr._swap);
    scr._swap = setTimeout(() => scr.classList.remove("qs-swap"), 900);
  }

  // LT / RT: previous / next level tab, focus lands on its first row
  function stepLevel(dir) {
    const lv = Math.min(MAX_LEVEL, Math.max(FIRST_TAB, viewLevel + dir));
    if (lv === viewLevel) return;
    viewLevel = lv;
    renderPanel(true);
    renderTabs();
    renderList();
    swapIn(dir);
    const first = api.$("#s-quests .qs-row");
    questFocus = first ? +first.dataset.index : 0;
    api.setFocus(first);
    api.rumble(50, 0.2);
    if (isLocked(lv)) api.toast(`Style Level ${pad(lv)} locked reach it to start these quests`);
  }

  function trackQuest() {
    const lv = viewLevel, q = tabQuests(lv)[questFocus];
    if (!q) return;
    const s = stateOf(lv, questFocus, q.target);
    if (s.locked) { api.toast(`Reach Style Level ${pad(lv)} to start this quest`); return; }
    if (s.done) { api.toast("Quest already completed"); return; }
    const on = !tracked.has(q.id);
    if (on && tracked.size >= MAX_TRACK) { api.toast(`Tracking ${MAX_TRACK}/${MAX_TRACK} quests untrack one first`); return; }
    if (on) tracked.add(q.id); else tracked.delete(q.id);
    refreshRows();
    api.rumble(80, 0.3);
    api.toast(on ? `Tracking ${q.name} ${tracked.size}/${MAX_TRACK}` : `Stopped tracking ${q.name}`);
  }
  //#endregion

  window.MTX_SCREENS.quests = {
    bindApi,
    init,
    enter,
    focus,
    getMasteryLevel: () => curLevel(),
    // dev: complete the next open quest of the tier the style is working on and count it in the player store
    completeNext() {
      const lv = curLevel();
      if (lv >= MAX_LEVEL) { api?.toast?.("Max Style Level reached"); return true; }
      const q = questsOf(lv + 1)[doneCount()];
      if (!q) return false;
      tracked.delete(q.id);
      P()?.addQuestDone(curStyle(), 1);
      api?.toast?.(curLevel() > lv ? `${q.name} done Style Level ${pad(curLevel())} unlocked` : `${q.name} done`);
      if (api?.getCur?.() === "quests") renderAll();
      return true;
    },
    actions: {
      prevQuestLevel() { stepLevel(-1); },
      nextQuestLevel() { stepLevel(1); },
      trackQuest
    }
  };
})();
