/* Component: Match Result, shown after an Ultimate Fight match only (screen-lobby.js, room.uf).
     MTX_MATCH_RESULT.play({ onDone })      pages: Rank / Fighter Progression / Quests, each on or off in
                                            Dev > Match Result (localStorage mtx.mresRank / mtx.mresProg / mtx.mresQuest;
                                            Rank off by default). No Rank / Casual split.
     MTX_MATCH_RESULT.isOpen() / input(a)   -> app.js routes the pad here while it is open
   Rank (Figma 663:60039 R1-R3) and Quests (Q1-Q4) as before.
   Fighter Progression (Figma 1466:109502: E 1466:139113, S 1466:139321, R 1466:139529, final 1466:109377):
     E, then S, then R. The stat that plays gets the wide bar (777.4), the other two are small (350.4); its buff rows
     (Manager / Sponsor / Event) come into the table one at a time, each row's XP moves the white gain fill and the
     value tag, the Total bonus box counts up; then the colour fill catches up and the next stat opens.
     Final: three equal bars (493), the table lists every row grouped E, S, R (Up / Down scrolls).
   A skips one stat (Rank = 1, Quests = one quest); A on a finished page goes on. LB / RB move between pages. */
(function () {
  const RP_TOTAL = 17, RANK = { name: "National Tournament 4", lo: 600, hi: 700, from: 640, next: "NT3" };
  // fight sample: win by KO, R2 1:45 (285 s in the ring), 1 knockdown
  // Fighter Progression sample (Figma v2 scenario: manager Master Fon, sponsor Vogue & Victory T5, 4 active events + overflow rows)
  // rows: [source, name, % effect, time left, XP]; bar range lo..hi, from = value before the fight
  const MF = 'Nichaphat "Master Fon" Wonganan';
  const PROG = {
    e: { c: "#ff0027", k: "EXP", lo: 2000, hi: 5200, from: 3200, rows: [["Manager", MF, 35, "Hired", 410], ["Sponsor", "Vogue & Victory", 25, "Signed", 293],
      ["Event", "Isolation Retreat", 15, "3 days", 176], ["Event", "Court the Press Aggressively", -9, "2 days", -105], ["Event", "Overhaul the Coaching Staff", -8, "1 day", -94],
      ["Event", "Returning Member", 8, "4 days", 94], ["Event", "Olympic Federation Partnership", 8, "4 days", 94], ["Event", "Head Trainer Poached", -9, "2 days", -105],
      ["Event", "Coaching License Lapsed", -8, "1 day", -94]] },
    s: { c: "#6100ff", k: "SXP", lo: 2000, hi: 5200, from: 3000, rows: [["Manager", MF, -10, "Hired", -65], ["Sponsor", "Vogue & Victory", 25, "Signed", 163],
      ["Event", "Overhaul the Coaching Staff", 18, "1 day", 117], ["Event", "Isolation Retreat", 12, "3 days", 78], ["Event", "Social Media Feud", -10, "1 day", -65]] },
    r: { c: "#f5e5b5", k: "RXP", lo: 2000, hi: 5200, from: 3100, rows: [["Sponsor", "Vogue & Victory", 28, "Signed", 168], ["Event", "Social Media Feud", 14, "1 day", 84],
      ["Event", "Court the Press Aggressively", 10, "2 days", 60], ["Event", "Isolation Retreat", -10, "3 days", -60]] },
  };
  const TR = ["e", "s", "r"];
  // Aftermatch: the XP of this match comes in first, source Match, no effect, no time left (sample fight: win by KO, R2 1:45)
  const AFTER = { e: 1170, s: 650, r: 600 };
  for (const t of TR) PROG[t].rows.unshift(["Match", "Aftermatch " + PROG[t].k + " Gain", null, "-", AFTER[t]]);
  for (const t of TR) PROG[t].rows = [...PROG[t].rows.filter(r => r[4] >= 0), ...PROG[t].rows.filter(r => r[4] < 0)];   // gains come in first, debuffs after
  const sum = (t, n = PROG[t].rows.length, i) => PROG[t].rows.slice(0, n).reduce((a, r) => a + r[i], 0);
  // Dev > Match Result: which pages play (Rank off by default)
  const DEV = { rank: ["mresRank", false], prog: ["mresProg", true], quest: ["mresQuest", true] };
  // E / S / R level bars (user 2026-12-22): XP needed per level from LegacyCoreLevel.csv (player-data.js, MTX_PLAYER.need). Each level
  // starts at 0 and fills to that level's XP Required; a level up starts the next bar at 0 again (only the max label shows, no 0).
  const NEED = (t, lv) => { const x = window.MTX_PLAYER_DATA?.[t] || []; return x[Math.max(0, Math.min(x.length - 1, lv - 1))] || 1000; };
  const scenario = () => { try { return localStorage.getItem("mtx.mresScen") || "normal"; } catch (e) { return "normal"; } };
  const pageOn = pg => { try { const v = localStorage.getItem("mtx." + DEV[pg][0]); return v === null ? DEV[pg][1] : v === "true"; } catch (e) { return DEV[pg][1]; } };
  // Quests page (Figma 1468:140039 Match Result Quests): every quest of the Style Level being worked on (user 2026-12-22).
  // Before/this-fight sample values by quest title: [before, this fight, tracked]. Quest list and targets: MTX_QUEST_DATA.phranakorn.
  // Order (user 2026-12-22, second pass): tracked quests always on top, progressed or not; inside them completed this
  // fight, progress changed, unchanged, completed before. Below: only untracked quests that moved this fight (completed
  // this fight first, then progress). Untracked quests with no progress are not listed; none moved: tracked only.
  const QSAMPLE = {
    "Straight Shooter II": [80, 15, true], "Body Kick Drill": [52, 13, true], "Jab Drill II": [101, 19], "Iron Knee II": [58, 7],
    "Block & Counter II": [44, 6], "Hook Hunter": [33, 8, true], "Teep Control": [16, 6, true], "Slip & Duck II": [10, 3],
    "Uppercut Specialist": [20, 5], "Perfect Timing": [25, 0], "Floor Them": [6, 0], "Three-Beat Rhythm": [12, 0], "Showstopper": [2, 0], "Armor Breaker": [3, 0],
  };
  const QTIER = 3;   // the quests that rank the style up to Style Level 03
  // built when the page opens: quests-phranakorn.js loads after this file
  let QUESTS = [], QPANEL = { done: 0, need: 0 };
  const qData = () => { QUESTS = ((window.MTX_QUEST_DATA?.phranakorn?.tiers || []).find(t => t.tier === QTIER)?.quests || [])
    .map(([id, name, obj, n], k) => { let [a = 0, g = 0, trk = false] = QSAMPLE[name] || []; a = Math.min(a, n); if (S?.scen === "allclear" && a < n) g = Math.max(g, n - a); return { name, obj, n, a, g, trk, k }; })
    .map(q => ({ ...q, done: q.a + q.g >= q.n, grp: q.a >= q.n ? 3 : q.a + q.g >= q.n ? 0 : q.g > 0 ? 1 : 2 }))
    .sort((x, y) => (y.trk - x.trk) || (x.grp - y.grp) || (x.k - y.k));
    QPANEL = { done: QUESTS.filter(q => q.a >= q.n).length, need: QUESTS.length };   // Style Level Panel, before this fight (every quest of the level)
    QUESTS = QUESTS.filter(q => q.trk || (q.g > 0 && q.a < q.n));
  };
  const PAGE = { rank: "Ranked Result", prog: "Fighter Progression", quest: "Quests", slvl: "Style Level Up", spon: "Sponsor" };
  const fmt = v => Number(v).toLocaleString("en-US", { maximumFractionDigits: 1 });
  const G = b => window.MTX_UI?.glyph ? window.MTX_UI.glyph(b) : `<span class="glyph" data-btn="${b}"></span>`;
  const cta = (label, primary) => `<span class="btn-cta btn-cta--key${primary ? "" : " btn-cta--secondary"} mres__cta"><span class="btn-cta__grad"></span><span class="btn-cta__tex"></span><span class="btn-cta__hold-bar"></span>${G("a")}<span class="btn-cta__label">${label}</span></span>`;
  // data/hints.js "matchResult"; a = the label of A when a page is done (Next / Continue)
  const hints = a => window.MTX_UI?.hintBar ? window.MTX_UI.hintBar("matchResult", { cls: "mres__hints", launcher: false, patch: S?.spo ? { a: null, y: null, b: null } : { a: a || "Skip", y: null, b: canBack() ? "Back" : null } }) : "";
  // Esc / B goes back one page, never before Fighter Progression (Rank stays behind); after Continue on the last page nothing comes back
  const canBack = () => { if (!S) return false; const i = S.pages.indexOf(S.page), f = S.pages.indexOf("prog"); return f >= 0 && i > f; };
  const FX = `<div class="mres__fx" aria-hidden="true"><i class="mres__grunge"></i><img class="mres__tag" src="mtx/assets/svg/fx-tag.svg" alt=""></div>`;

  let root = null, S = null, timers = [];
  // count a number up (lerp, ease-out) inside el; el._v keeps the shown value so the next count starts from it
  function tween(el, to, ms = 500, show = v => fmt(v)) {
    if (!el) return;
    const from = el._v ?? to; el._v = to; cancelAnimationFrame(el._raf);
    if (ms <= 0 || from === to) { el.textContent = show(to); return; }
    const t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = show(from + (to - from) * e); if (k < 1) el._raf = requestAnimationFrame(tick); };
    el._raf = requestAnimationFrame(tick);
    clearTimeout(el._end); el._end = setTimeout(() => { if (el._v === to) { cancelAnimationFrame(el._raf); el.textContent = show(to); } }, ms + 50);   // rAF can pause (hidden tab): always land on the value
  }
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const $ = sel => root.querySelector(sel);
  const plus = v => "+" + fmt(Math.round(v));

  function play({ onDone, scenario: sc } = {}) {
    close();
    const scen = sc || scenario();
    const pages = ["rank", "prog", "quest"].filter(pageOn);
    if (scen === "allclear" && pages.includes("quest")) pages.push("slvl");   // every quest of the level done: Style Level Up page
    if (!pages.length) { onDone?.(); return; }
    const P = window.MTX_PLAYER;
    const lvl = {};
    const xp0 = {};
    for (const t of TR) { lvl[t] = P ? P.get()[t].level : 1; xp0[t] = P ? P.get()[t].xp : 0; P?.addXp(t, Math.max(0, sum(t, undefined, 4))); }   // the bonus XP goes to the player
    if (pages.includes("rank") && P) P.set({ rp: (P.get().rp || 0) + RP_TOTAL });
    // XP inside the level before the fight: the player's XP; "levelup" puts E and R close enough to pass the level, S stays below it;
    // other scenarios never level up here (the start is kept below need - this match's XP)
    const base = {}; for (const t of TR) { const need = NEED(t, lvl[t]), gain = Math.max(0, sum(t, undefined, 4));
      const from = scen === "levelup" ? (t === "s" ? Math.max(0, Math.min(Math.round(need * .6), need - gain - 400)) : Math.max(0, need - Math.round(gain * .6))) : Math.max(0, Math.min(xp0[t], need - gain - 100));
      base[t] = { lo: 0, hi: need, from, lvl: lvl[t] }; }
    S = { onDone, base, pages, scen, played: new Set(), page: pages[0], done: false, sp: spData(), spo: null };
    if (S.sp?.moved) pages.push("spon");   // Sponsor Benefit: its own page, always the last one (user 2026-12-22)
    root = document.createElement("section");
    root.className = "mres";
    (document.getElementById("stage") || document.body).appendChild(root);
    show(pages[0]);
  }
  function close() { clearTimers(); root?.remove(); root = null; S = null; }
  // leave: content fades out, then the whole page, then onDone (the load screen)
  function finish() { const cb = S?.onDone; S.page = "out"; clearTimers(); root.classList.add("is-leaving", "is-closing"); setTimeout(() => { close(); cb?.(); }, 420); }
  function enter() { root.classList.remove("is-leaving"); root.classList.add("is-entering"); later(S?.page === "quest" ? 1300 : 900, () => root?.classList.remove("is-entering")); }
  // switch page with the out / in transition; a page already played comes back in its final state
  function go(page) { S.page = "swap"; clearTimers(); root.classList.add("is-leaving"); later(320, () => show(page)); }
  function show(page) {
    clearTimers();
    const instant = S.played.has(page);
    if (S.spo) { S.spo.timers.forEach(clearTimeout); S.spo = null; }
    S.page = page; S.done = false; S.cur = 0; S.instant = false;
    root.className = "mres is-" + page;
    root.innerHTML = `<div class="mres__bg"></div>${page === "rank" ? FX : ""}<h1 class="page-title tex-text mres__title">${PAGE[page]}</h1>
      ${{ rank: rankHtml, prog: progHtml, quest: questHtml, slvl: slHtml, spon: spoPageHtml }[page]()}${cta("Skip")}${hints()}`;
    enter();
    if (instant) { S.instant = true; ({ rank: () => { rpStep(1); rpStep(2); rpStep(3); }, prog: prEnd, quest: () => { qStart(); clearTimers(); qEnd(); }, slvl: slEnd, spon: spoPageEnd })[page](); S.instant = false; return; }
    ({ rank: startRp, prog: prStart, quest: qStart, slvl: slStart, spon: spoPageStart })[page]();
  }
  function pageDone() {
    S.done = true; S.played.add(S.page);
    const last = S.pages.indexOf(S.page) === S.pages.length - 1;
    setCta(last ? "Continue" : "Next", true, last ? "Continue" : "Next");
  }

  //#region Rank page (R1-R3): TOTAL RP counts up, then counts down while the white gain fill grows, then the green fill catches up
  const rankHtml = () => {
    const at = (RANK.from - RANK.lo) / (RANK.hi - RANK.lo) * 100;
    return `<div class="mres-hero"><img class="mres-hero__emblem" src="mtx/assets/svg/rank-badge.svg" alt="">
      <p class="mres-hero__label">${RANK.name}</p><p class="mres-hero__big"><b>+0</b><small>RP</small></p>
      <div class="mres-bar mres-hero__bar"><i class="mres-bar__old" style="width:${at}%"></i><i class="mres-bar__new" style="left:${at}%"></i></div>
      <p class="mres-hero__ends"><span>${RANK.lo}</span><span class="mres-hero__val">${RANK.from} / ${RANK.hi}</span><span>${RANK.next} ${RANK.hi}</span></p></div>`;
  };
  function startRp() {
    $(".mres-hero__big b")._v = 0; $(".mres-hero__val")._v = RANK.from;
    later(500, () => rpStep(1));
    later(1700, () => rpStep(2));
    later(2700, () => rpStep(3));
  }
  function rpStep(step) {
    if (!S || S.page !== "rank") return;
    const span = RANK.hi - RANK.lo, ms = S.instant ? 0 : 700, big = $(".mres-hero__big b");
    if (big._v === undefined) big._v = 0;
    tween(big, step === 1 ? RP_TOTAL : 0, ms, plus);
    if (step >= 2) {
      $(".mres-bar__new").style.width = RP_TOTAL / span * 100 + "%";
      const v = $(".mres-hero__val"); if (v._v === undefined) v._v = RANK.from;
      tween(v, RANK.from + RP_TOTAL, ms, x => `${Math.round(x)} / ${RANK.hi}`);
    }
    if (step >= 3) {
      $(".mres-bar__old").style.width = (RANK.from + RP_TOTAL - RANK.lo) / span * 100 + "%";
      $(".mres-hero").classList.add("is-done");
      pageDone();
    }
  }
  //#endregion

  //#region Fighter Progression page (Figma 1466:139113 / 139321 / 139529 / 109377)
  // slot layout per phase: [left, width] of E, S, R inside the 1613 px header (wide 777.4, small 350.4, even gaps)
  const W = 777.4, N = 350.4, GAP = (1613 - W - 2 * N) / 2, EQ = 493;
  const LAYOUT = [
    { e: [0, W], s: [W + GAP, N], r: [W + N + 2 * GAP, N] },
    { e: [0, N], s: [N + GAP, W], r: [W + N + 2 * GAP, N] },
    { e: [0, N], s: [N + GAP, N], r: [2 * N + 2 * GAP, W] },
    { e: [0, EQ], s: [560, EQ], r: [1120, EQ] },
  ];
  const rng = t => prSlot(t)?._r || S.base[t];
  const k01 = (t, v, r = rng(t)) => Math.max(0, Math.min(1, (v - r.lo) / (r.hi - r.lo)));
  const ARROW = `<img src="mtx/assets/svg/lvup-arrow.svg" alt="">`;   // Figma 1468:140031 Union, double chevron #fff7e1
  const lvHtml = n => n < 10 ? `<i>0</i>${n}` : String(n);
  const pct = v => (v < 0 ? "-" : "+") + Math.abs(Math.round(v)) + "%";
  const sxp = v => (v < 0 ? "-" : "+") + fmt(Math.abs(Math.round(v)));
  const progHtml = () => {
    const slots = TR.map(t => { const d = PROG[t], B = S.base[t], k = k01(t, B.from, B), lv = lvHtml(B.lvl);
      return `<div class="mres-sl" data-t="${t}" style="--c:${d.c};--f:${k};--g:${k};left:${LAYOUT[0][t][0]}px;width:${LAYOUT[0][t][1]}px">
        <span class="mres-sl__box"><b data-t="${t}">${t.toUpperCase()}</b></span><span class="mres-sl__lv">Level<span>${lv}</span><i class="mres-sl__up" aria-hidden="true">${ARROW.repeat(2)}</i></span>
        <span class="mres-sl__hi">${fmt(B.hi - B.lo)}</span>
        <span class="mres-sl__bar"><i class="mres-sl__g"></i><i class="mres-sl__f"></i></span>
        <span class="mres-sl__tag"><b>${fmt(B.from - B.lo)}</b><i></i></span></div>`; }).join("");
    const rows = TR.map(t => PROG[t].rows.map(([src, name, p, time, xp]) => `<div class="mres-pr" data-t="${t}" style="--c:${PROG[t].c}">
        <i class="mres-pr__grad"></i><span class="mres-pr__chip is-${src.toLowerCase()}">${src}</span><span class="mres-pr__name">${name}</span>
        <span class="mres-pr__fx${p == null ? " is-none" : p < 0 ? " is-neg" : ""}">${p == null ? "-" : `${PROG[t].k} Gain ${pct(p)}`}</span><span class="mres-pr__time">${time}</span>
        <b class="mres-pr__xp${xp < 0 ? " is-neg" : ""}">${sxp(xp)}</b></div>`).join("")).join("");
    const tots = TR.map(t => `<div class="mres-tot" data-t="${t}" style="--c:${PROG[t].c}"><span class="mres-tot__c is-tot"><em>Total</em><span><b class="mres-tot__x">+0</b><small>${PROG[t].k}</small></span></span><span class="mres-tot__c"><em>Aftermatch</em><span><b class="mres-tot__a">0</b><small>${PROG[t].k}</small></span></span><span class="mres-tot__c is-bon"><em>Bonus</em><span><b class="mres-tot__p">+0%</b></span></span></div>`).join("");
    return `<div class="mres-prog" data-ph="0"><div class="mres-sls">${slots}</div>
      <div class="mres-buffs"><div class="mres-buffs__head"><span>Source</span><span>Name</span><span>Effect</span><span>Time left</span><span>XP</span></div>
        <div class="mres-buffs__vp">${rows}</div><div class="scrollbar mres-buffs__sb"><i class="scrollbar__thumb"></i></div></div>
      <div class="mres-tots">${tots}</div></div>`;
  };
  const prEl = sel => root.querySelector(sel);
  const prSlot = t => prEl(`.mres-sl[data-t="${t}"]`);
  function prLayout(ph) {
    const vp = prEl(".mres-buffs__vp");
    if (!vp._sb) { vp._sb = 1; vp.addEventListener("scroll", prBar, { passive: true }); }   // the thumb follows the list on every scroll step
    prEl(".mres-prog").dataset.ph = ph;
    TR.forEach((t, i) => { const el = prSlot(t), [x, w] = LAYOUT[ph][t]; el.style.left = x + "px"; el.style.width = w + "px"; el.classList.toggle("is-on", ph === i || ph === 3); });
    root.querySelectorAll(".mres-pr").forEach(r => r.classList.toggle("is-hide", ph < 3 && r.dataset.t !== TR[ph]));
    prEl(".mres-buffs__vp").scrollTop = 0; prBar();
  }
  // value after n rows of stat t: gain fill + tag; total box counts with it
  function prSet(t, n, ms) {
    const v = S.base[t].from + Math.max(0, sum(t, n, 4)), el = prSlot(t);
    if (!el._r && v >= S.base[t].hi) prLevelUp(t, ms === 0);   // passes 5,200: level up now, new bar right away (no hold at the cap)
    el.style.setProperty("--g", k01(t, Math.max(rng(t).lo, v)));   // after a level up, debuffs stop at the new start (no level down)
    tween(el.querySelector(".mres-sl__tag b"), v, ms, x => fmt(Math.max(0, Math.round(x - rng(t).lo))));   // XP inside the current level: back to 0 after a level up   // whole numbers only while it counts
    const box = prEl(`.mres-tot[data-t="${t}"]`);
    // Total = Aftermatch (match XP) + Bonus (the buff rows: their % on the match XP and the XP that gives)
    const rows = PROG[t].rows.slice(0, n ?? PROG[t].rows.length), add = (f, i) => rows.filter(f).reduce((a, r) => a + r[i], 0);
    tween(box.querySelector(".mres-tot__a"), add(r => r[2] == null, 4), ms, v => fmt(Math.round(v)));
    tween(box.querySelector(".mres-tot__p"), Math.max(0, sum(t, n, 2)), ms, pct);
    tween(box.querySelector(".mres-tot__x"), Math.max(0, sum(t, n, 4)), ms, sxp);
  }
  // the colour fill catches up with the gain fill
  function prCatch(t) { const el = prSlot(t); el.style.setProperty("--f", el.style.getPropertyValue("--g")); }
  // level up: next range (5,200 to 8,400), level + 1, the bar jumps back to the start (no animation for that jump),
  // the up arrows show next to the level on the final view only (CSS: data-ph 3)
  function prLevelUp(t, inst) {
    const el = prSlot(t), B = S.base[t], r = el._r = { lo: B.hi, hi: B.hi + NEED(t, B.lvl + 1), lvl: B.lvl + 1 };
    el.querySelector(".mres-sl__hi").textContent = fmt(r.hi - r.lo);
    el.querySelector(".mres-sl__lv > span").innerHTML = lvHtml(r.lvl);
    el.classList.add("is-up", "is-reset");
    el.style.setProperty("--g", 0); el.style.setProperty("--f", 0);
    void el.offsetWidth;
    el.classList.remove("is-reset");
    if (!inst) window.MTX_UI?.rumble?.(120, .5);
  }
  // one stat: the rows come in one at a time, then the colour fill catches up, then the next stat (or the final view)
  function prPhase(ph) {
    if (S?.page !== "prog") return;
    S.cur = ph;
    if (ph >= 3) return prEnd();
    const t = TR[ph], rows = [...root.querySelectorAll(`.mres-pr[data-t="${t}"]`)];
    prLayout(ph);
    rows.forEach((r, j) => later(650 + j * 520, () => { r.classList.add("is-in"); prSet(t, j + 1, 420); prReveal(r); }));
    const tc = 650 + rows.length * 520 + 150;
    later(tc, () => prCatch(t));
    later(tc + 900, () => prPhase(ph + 1));
  }
  function prFinish(ph) {
    const t = TR[ph];
    root.querySelectorAll(`.mres-pr[data-t="${t}"]`).forEach(r => r.classList.add("is-in"));
    prSet(t, undefined, 0); prCatch(t);
  }
  function prSkip() {
    const ph = S.cur ?? 0; clearTimers();
    if (ph < 3) { prFinish(ph); later(350, () => prPhase(ph + 1)); }
  }
  function prEnd() {
    if (S?.page !== "prog") return;
    TR.forEach((t, i) => prFinish(i));
    prLayout(3);
    pageDone();
  }
  // keep the newest row in view (the list scrolls when the rows pass the table height)
  function prReveal(r) {
    const vp = prEl(".mres-buffs__vp"), b = r.offsetTop + r.offsetHeight - vp.clientHeight;
    if (b > vp.scrollTop) vp.scrollTo({ top: b, behavior: "smooth" });
    setTimeout(prBar, 420);
  }
  function prScroll(dir) {
    const vp = prEl(".mres-buffs__vp"); if (!vp) return;
    vp.scrollBy({ top: dir * 44 * 3, behavior: "smooth" }); setTimeout(prBar, 380);
  }
  // scrollbar outside the table: thumb = visible share, hidden when everything fits
  function prBar() {
    const vp = prEl(".mres-buffs__vp"), sb = prEl(".mres-buffs__sb"); if (!vp || !sb) return;
    const h = vp.clientHeight, sh = vp.scrollHeight, th = sb.querySelector("i");
    sb.hidden = sh <= h + 1;
    th.style.height = Math.max(24, h * h / sh) + "px";
    th.style.top = (sh > h ? vp.scrollTop / (sh - h) * (h - parseFloat(th.style.height)) : 0) + "px";
  }
  //#endregion

  //#region Quest page (Figma 1468:140039): Style Level Panel left, quest list right (6 rows show, scroll past that).
  // Sequence: panel in from the left, rows in from the right one after another; then each row runs top to bottom:
  // an untracked completed row slides into its slot first, the bar fills from the value before the fight, the count
  // ticks up; a quest finished here turns its bar gold, flashes and pops the count. Last, the panel count goes up.
  const qPct = (q, v) => Math.min(100, v / q.n * 100);
  const questHtml = () => {
    qData();
    const tac = window.MTX_SCREENS?.tactical, st = tac?.getStyles?.()[tac?.getSelStyle?.()];
    const lv = window.MTX_PLAYER?.styleOf?.(tac?.getSelStyle?.() || "phranakhon")?.level || 1, pad = n => String(n).padStart(2, "0");
    const art = new URL(`mtx/assets/img/quests/style-level-art-${pad(Math.min(5, lv))}.webp`, document.baseURI).href;
    const rows = QUESTS.map((q, i) => `<div class="qs-row mres-qr${q.trk ? " is-tracked" : ""}${!q.trk && q.grp === 0 ? " is-new" : ""}${q.a >= q.n ? " is-full is-done" : ""}" data-i="${i}" data-state="wait" style="--i:${i}">
        <span class="qs-row__venue"></span><span class="qs-row__scrim"></span>
        <span class="qs-row__name">${q.name}</span><span class="qs-row__obj">${q.obj}</span>
        <span class="qs-row__bar" style="--p:${qPct(q, q.a).toFixed(1)}"><i></i></span>
        <span class="qs-row__count"><b>${fmt(q.a)}</b><small>/ ${fmt(q.n)}</small></span>${q.trk ? '<span class="qs-row__tag"></span>' : ""}${q.grp === 3 ? '<span class="qs-row__done"><b>Completed</b></span>' : ""}</div>`).join("");
    return `<div class="mres-qp">
      <div class="qs-panel" style="--qs-art:url(${art})" data-figma="Style Level Panel"><div class="qs-panel__art"><i class="qs-art__base"></i><i class="qs-art__n"></i><i class="qs-art__n"></i><i class="qs-art__n"></i></div>
        <i class="qs-panel__tex"></i><i class="qs-panel__scrim"></i>
        <p class="qs-panel__style">${st?.title || "Phranakhon"}</p><p class="qs-panel__level">${pad(lv)}</p>
        <p class="qs-panel__count"><b>${QPANEL.done}</b><span>/${QPANEL.need}</span></p>
        <p class="qs-panel__done">Quests completed</p><p class="qs-panel__rank">Rank up to Style Level ${pad(lv + 1)}</p></div>
      <p class="mres-qp__label">Tracked quests ${QUESTS.filter(q => q.trk).length}/4</p>
      <div class="mres-qp__list">${rows}</div><div class="scrollbar mres-qp__sb"><i class="scrollbar__thumb"></i></div></div>`;
  };
  const qEl = i => root.querySelector(`.mres-qr[data-i="${i}"]`);
  const qList = () => root.querySelector(".mres-qp__list");
  function qBar() {
    const vp = qList(), sb = root?.querySelector(".mres-qp__sb"); if (!vp || !sb) return;
    const h = vp.clientHeight, sh = vp.scrollHeight, th = sb.querySelector("i");
    sb.hidden = sh <= h + 1;
    th.style.height = Math.max(24, h * h / sh) + "px";
    th.style.top = (sh > h ? vp.scrollTop / (sh - h) * (h - parseFloat(th.style.height)) : 0) + "px";
  }
  // keep the running row in view (the list scrolls on its own past 6 rows)
  function qFollow(i, inst) {
    const vp = qList(), el = qEl(i); if (!vp || !el) return;
    const top = el.offsetTop, bot = top + 108;
    const to = bot > vp.scrollTop + vp.clientHeight ? bot - vp.clientHeight : top < vp.scrollTop ? top : null;
    if (to !== null) vp.scrollTo({ top: to, behavior: inst ? "auto" : "smooth" });
  }
  // light running along the panel line art, as on the Quests screen (screen-quests.js bakeNoise): 3 noise tiles, baked once
  let qNoise = null;
  function noiseTiles() {
    const W = 690, size = 5, cut = 0.5, soft = 4;
    const tile = seed => {
      let x = seed * 9301 + 49297;
      const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
      const big = document.createElement("canvas"); big.width = big.height = W * 3;
      const bg = big.getContext("2d"); bg.imageSmoothingEnabled = true;
      [[size, 1], [Math.round(size * 2.3), 0.45]].forEach(([cells, al]) => {
        const sm = document.createElement("canvas"); sm.width = sm.height = cells * 3;
        const sg = sm.getContext("2d"), d = sg.createImageData(cells, cells);
        for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
        for (let ty = 0; ty < 3; ty++) for (let tx = 0; tx < 3; tx++) sg.putImageData(d, tx * cells, ty * cells);
        bg.globalAlpha = al; bg.drawImage(sm, 0, 0, W * 3, W * 3);
      });
      const nz = bg.getImageData(W, W, W, W);
      for (let i = 0; i < nz.data.length; i += 4) { nz.data[i + 3] = 255 * Math.max(0, Math.min(1, (nz.data[i] / 255 - cut) * soft)); nz.data[i] = nz.data[i + 1] = nz.data[i + 2] = 0; }
      const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").putImageData(nz, 0, 0);
      return c.toDataURL();
    };
    return (qNoise = qNoise || [1, 2, 3].map(tile));
  }
  function qBake() {
    noiseTiles();
    const host = root.querySelector(".mres-qp .qs-panel__art");
    host.querySelectorAll(".qs-art__n").forEach((el, i) => el.style.setProperty("--qs-noise", `url(${qNoise[i]})`));
    host.classList.add("is-baked");
  }
  function qStart() {
    qBake();
    S.qGot = 0;
    const vp = qList(); vp.addEventListener("scroll", qBar, { passive: true }); qBar();
    later(QUESTS.length * 60 + 700, () => qRun(0));
  }
  function qRun(i) {
    if (S?.page !== "quest") return;
    S.cur = i;
    if (i >= QUESTS.length) return qEnd();
    const q = QUESTS[i], el = qEl(i), slide = el.classList.contains("is-new") && el.dataset.state === "wait" ? 380 : 0;
    if (q.grp >= 2) { qFill(i, true); return qRun(i + 1); }   // unchanged or done before: nothing to play
    qFollow(i);
    el.dataset.state = "run";   // untracked completed: slides into its slot (CSS)
    later(slide + 150, () => qFill(i, false));
    later(slide + 150 + 600 + (q.done && q.a < q.n ? 520 : 120), () => qRun(i + 1));
  }
  function qFill(i, inst) {
    if (S?.page !== "quest") return;
    const q = QUESTS[i], el = qEl(i), v = Math.min(q.n, q.a + q.g), b = el.querySelector(".qs-row__count b");
    el.dataset.state = "run";
    if (b._v === undefined) b._v = q.a;
    el.classList.toggle("is-inst", !!inst);
    el.querySelector(".qs-row__bar").style.setProperty("--p", qPct(q, v).toFixed(1));
    tween(b, v, inst ? 0 : 600, x => fmt(Math.round(x)));
    const fin = () => { el.dataset.state = "end"; if (q.done) { el.classList.add("is-full"); if (!inst) { el.classList.add("is-flash"); window.MTX_UI?.rumble?.(60, .3); } } if (q.done && q.a < q.n && !el._got) { el._got = true; qPanel(inst); } };
    inst ? fin() : later(600, fin);
  }
  // Style Level Panel "Quests completed": +1 the moment each quest finished this fight completes (in the row sequence)
  function qPanel(inst) {
    const b = root.querySelector(".mres-qp .qs-panel__count b"); if (!b) return;
    S.qGot = (S.qGot || 0) + 1;
    if (b._v === undefined) b._v = QPANEL.done;
    tween(b, Math.min(QPANEL.need, QPANEL.done + S.qGot), inst ? 0 : 350, x => String(Math.round(x)));
    if (!inst) { const pn = root.querySelector(".mres-qp .qs-panel"); pn.classList.remove("is-up"); void pn.offsetWidth; pn.classList.add("is-up"); }
  }
  function qSkip() {
    clearTimers();
    QUESTS.forEach((q, i) => { if (i >= (S.cur ?? 0)) qFill(i, true); });
    qEnd();
  }
  function qEnd() {
    if (S?.page !== "quest") return;
    QUESTS.forEach((q, i) => { if (qEl(i).dataset.state !== "end") qFill(i, true); });
    if (S.instant) { qList().scrollTop = 0; qBar(); }
    pageDone();
    // Quest all clear: Style Level Up comes on by itself, no Next (user 2026-12-22); not again after Back
    if (S.pages.includes("slvl") && !S.played.has("slvl")) later(1400, () => S?.page === "quest" && go("slvl"));
  }
  function qScroll(dir) { const vp = qList(); if (!vp) return; vp.scrollBy({ top: dir * 116, behavior: "smooth" }); }




  //#region Sponsor card on Fighter Progression (Figma 1470:141414 front, 1470:141440 back; user 2026-12-22)
  // No Y Sponsor on Fighter Progression any more (user 2026-12-22).
  // When this match moves a challenge (done or not), the card plays at the END of Match Result (A Continue on the last
  // page, user 2026-12-22): it rises in, flips once to the back, each challenge that moved counts up (a done row gets
  // struck); when every challenge is done it flips back to the front, which stays Inactive, and the line
  // "Challenges complete / Benefits active after 1 Simulate Day" comes in (Manager: stage ready, Active on the next
  // Simulate Day; the card front shows Active, the effect starts after 1 Simulate Day). No skip: it leaves by itself.
  // The store is not written (sample match).
  const SP_GAIN = [[/^Win \(Match\)/i, 1], [/Win Streak/i, 1], [/Fanbase/i, 140], [/Damage/i, 96], [/Any Part Strike/i, 24],
    [/Head Strike/i, 9], [/Body Strike/i, 8], [/Leg Strike/i, 7], [/Knock ?out|\bKO\b/i, 1], [/Knockdown/i, 1]];
  const spGain = name => (SP_GAIN.find(([re]) => re.test(name)) || [0, 0])[1];
  // Dev > Match Result "Sponsor card" (mtx.mresSponScen): own = the player's Manager sponsor; progress / complete / none =
  // sample Tier 1 contract SPN_1 with the Figma values (Win 1/2, Streak 1/1, Fanbase 251, Damage 121, Strike 1); none = no move
  const SP_SAMPLE = { progress: { 0: 1, 1: 1, 2: 251, 3: 121, 4: 1 }, complete: { 0: 1, 1: 1, 2: 900, 3: 450, 4: 8 }, none: { 0: 1, 1: 1, 2: 251, 3: 121, 4: 1 } };
  function spData() {
    const G = k => { try { return localStorage.getItem("mtx." + k); } catch (e) { return null; } };
    const M = window.MTX_MGMT, sc = G("mresSponScen") || "own", sample = SP_SAMPLE[sc];
    const key = sample ? "SPN_1|1|0" : G("mtx_sponsor"); if (!M || !key) return null;
    const c = M.resolve(key); if (!c) return null;
    const pending = sample ? true : (G("sponsorStage") || "active") !== "active";   // deadline or ready (done, Active after the next Simulate Day)
    let prog = sample || {}; if (!sample) try { prog = JSON.parse(G("sponsorProgress") || "{}") || {}; } catch (e) {}
    const left = sample ? 4 : pending ? +(G("sponsorDeadlineLeft") || c.deadline) : +(G("sponsorDaysLeft") || c.days);
    const rows = (c.challenges || []).map(([name, target, i]) => { const from = pending ? Math.min(target, prog[i] || 0) : target;
      return { name, target, i, from, to: pending && sc !== "none" ? Math.min(target, from + spGain(name)) : from }; });
    return { key, c, rows, left, pending, from: Object.fromEntries(rows.map(r => [r.i, r.from])),
      moved: rows.some(r => r.to > r.from), all: pending && rows.length > 0 && rows.every(r => r.to >= r.target) };
  }
  const spoRows = () => [...root.querySelectorAll(".mres-sp__card .mc-row--ch")];
  // open the overlay; seq = play the rise / flip / count sequence, else the card just comes in (front)
  function spoOpen(seq) {
    const d = S.sp, M = window.MTX_MGMT; if (!d || !M || S.spo) return;
    S.spo = { seq, timers: [] };
    (root.querySelector(".mres__hints") || root.lastElementChild).insertAdjacentHTML("beforebegin", `<div class="mres-sp${seq ? "" : " is-static"}"><i class="mres-sp__dim"></i><div class="mres-sp__host">${M.card(d.key, { state: d.pending ? "inactive" : "active", left: d.left, progress: d.pending ? d.from : undefined, cls: "mres-sp__card" })}<i class="mres-sp__ring" aria-hidden="true"></i></div>
      <p class="mres-sp__done">Challenges complete <b>Effect starts tomorrow</b></p></div>`);
    spoRows().forEach((el, k) => { const r = d.rows[k], b = el.querySelector("b"); if (!r || !b) return;
      b.innerHTML = `<em>${fmt(r.from)}</em>/${fmt(r.target)}`; b.querySelector("em")._v = r.from; el.classList.toggle("is-done", r.from >= r.target); });
    setCta(seq ? "Skip" : S.done ? "Next" : "Skip", !seq && S.done);
    root.classList.toggle("is-spo", !!seq);   // hides the CTA and the hint bar during the transition
    const sp = root.querySelector(".mres-sp"), card = root.querySelector(".mres-sp__card"), T = (ms, fn) => S.spo.timers.push(setTimeout(fn, ms));
    requestAnimationFrame(() => sp.classList.add("is-in"));
    if (!seq) return;
    T(100, () => sp.classList.add("is-rise"));
    T(1350, () => { sp.classList.add("is-flip"); card.classList.add("is-flipped"); window.MTX_UI?.rumble?.(40, .2); });
    const moved = d.rows.map((r, k) => r.to > r.from ? k : -1).filter(k => k >= 0);
    moved.forEach((k, n) => T(2250 + n * 520, () => spoRow(k)));
    let end = 2250 + moved.length * 520 + 500;
    if (d.all) { T(end, () => spoFlipBack()); end += 1300; }   // flip back (0.7 s) to the still inactive front, then the text
    T(end, () => spoEnd());
  }
  function spoRow(k, inst) {
    const r = S.sp.rows[k], el = spoRows()[k]; if (!r || !el || r.to <= r.from) return;
    tween(el.querySelector("em"), r.to, inst ? 0 : 700);
    if (inst) { el.classList.toggle("is-done", r.to >= r.target); return; }
    window.MTX_UI?.rumble?.(30, .15);
    later(720, () => { if (r.to >= r.target) { el.classList.add("is-done", "is-stamp"); window.MTX_UI?.rumble?.(60, .3); } });
  }
  // all challenges done: flip back to the front, which stays Inactive: the benefits turn Active after the next
  // Simulate Day, not in this match (user 2026-12-22); the line under the card says so
  function spoFlipBack(inst) {
    const card = root.querySelector(".mres-sp__card"), sp = root.querySelector(".mres-sp"); if (!card) return;
    card.classList.remove("is-flipped");
    const done = () => { const tmp = document.createElement("div"); tmp.innerHTML = window.MTX_MGMT.front(S.sp.key, { state: "active" });
      card.querySelector(".sim-card__face--front")?.replaceWith(tmp.firstElementChild); sp.classList.add("is-all"); if (!inst) window.MTX_UI?.rumble?.(120, .5); };
    if (inst) done(); else later(750, done);
  }
  // sequence over: a short hold, then Match Result closes by itself (no input during the whole card transition)
  function spoEnd() {
    const o = S?.spo; if (!o) return; o.timers.forEach(clearTimeout); o.timers = [];
    o.seq = false; o.end = true; S.sp.done = true;
    // smooth out (user 2026-12-22): the card sinks and fades, then the blur fades, then Match Result closes
    o.timers.push(setTimeout(() => {
      root.querySelector(".mres-sp")?.classList.add("is-exit");
      o.timers.push(setTimeout(() => { S.spo = null; finish(); }, 700));
    }, S.sp.all ? 1800 : 1200));
  }
  // A while the sequence plays: jump to its end state, then close shortly after
  function spoSkip() {
    const o = S.spo; o.timers.forEach(clearTimeout); o.timers = [];
    const sp = root.querySelector(".mres-sp"), card = root.querySelector(".mres-sp__card");
    sp.classList.add("is-rise", "is-inst"); S.sp.rows.forEach((r, k) => spoRow(k, true));
    if (S.sp.all) spoFlipBack(true); else card.classList.add("is-flipped");
    spoEnd();
  }
  function spoInput(a) {
    const o = S.spo;
    if (o.seq || o.end) return;   // end-of-Match-Result transition: nothing can skip or close it (user 2026-12-22)
    if (a === "y") { if (o.seq) return; root.querySelector(".mres-sp__card")?.classList.toggle("is-flipped"); window.MTX_UI?.rumble?.(30, .12); return; }
    if (a === "a" && o.seq) return spoSkip();
    if (a === "a" && o.end) { spoClose(); return finish(); }
    if (a === "back" || a === "a") spoClose();
  }
  function spoClose() {
    const o = S?.spo; if (!o) return; o.timers.forEach(clearTimeout);
    const sp = root.querySelector(".mres-sp"); S.spo = null;
    if (o.seq) S.sp.done = true;
    setCta(S.done ? (S.pages.indexOf(S.page) === S.pages.length - 1 ? "Continue" : "Next") : "Skip", S.done, S.done ? (S.pages.indexOf(S.page) === S.pages.length - 1 ? "Continue" : "Next") : undefined);
    sp?.classList.add("is-out"); setTimeout(() => sp?.remove(), 320);
    if (o.seq && S.page === "prog" && !S.prStarted) { S.prStarted = true; later(450, () => prPhase(0)); }
  }
  // Sponsor Benefit page (user 2026-12-22): its own page, last after Quests / Style Level Unlocked, only when this match
  // moved a challenge. First visit: the card rises, flips to the back, the challenges that moved count up (a done row is
  // struck); all done: it flips back to the Active front and "Challenges complete / Active, effect starts after 1 Simulate
  // Day" comes in. A skips to the end; then A Continue leaves Match Result, Esc / B goes back. A revisit shows the end state.
  function spoPageHtml() {
    const d = S.sp, M = window.MTX_MGMT; if (!d || !M) return "";
    return `<div class="mres-sp is-page"><div class="mres-sp__host">${M.card(d.key, { state: d.pending ? "inactive" : "active", left: d.left, progress: d.pending ? d.from : undefined, cls: "mres-sp__card" })}<i class="mres-sp__ring" aria-hidden="true"></i>
      <span class="mgmt-keys mres-sp__keys" data-hint-set="management.flip">${window.MTX_UI?.hintItems?.("management.flip") || ""}</span></div>
      <p class="mres-sp__done">Challenges complete <b>Effect starts tomorrow</b></p></div>`;
  }
  function spoFill() {
    spoRows().forEach((el, k) => { const r = S.sp.rows[k], b = el.querySelector("b"); if (!r || !b) return;
      b.innerHTML = `<em>${fmt(r.from)}</em>/${fmt(r.target)}`; b.querySelector("em")._v = r.from; el.classList.toggle("is-done", r.from >= r.target); });
  }
  function spoPageStart() {
    spoFill();
    const sp = $(".mres-sp"), card = $(".mres-sp__card"), d = S.sp; if (!sp) return pageDone();
    requestAnimationFrame(() => sp.classList.add("is-in"));
    later(250, () => sp.classList.add("is-rise"));
    later(1500, () => { sp.classList.add("is-flip"); card.classList.add("is-flipped"); window.MTX_UI?.rumble?.(40, .2); });
    const moved = d.rows.map((r, k) => r.to > r.from ? k : -1).filter(k => k >= 0);
    moved.forEach((k, n) => later(2400 + n * 520, () => spoRow(k)));
    let end = 2400 + moved.length * 520 + 500;
    if (d.all) { later(end, () => spoFlipBack()); end += 1300; }
    later(end, () => { d.done = true; sp.classList.add("is-ready"); pageDone(); });
  }
  function spoPageEnd() {
    if (S?.page !== "spon") return; clearTimers();
    spoFill();
    const sp = $(".mres-sp"), card = $(".mres-sp__card"); if (!sp) return pageDone();
    sp.classList.add("is-in", "is-rise", "is-inst");
    S.sp.rows.forEach((r, k) => spoRow(k, true));
    if (S.sp.all) spoFlipBack(true); else card.classList.add("is-flipped");
    sp.classList.add("is-ready"); S.sp.done = true; pageDone();
  }
  // Fighter Progression start: the bars play at once; the sponsor sequence moved to the end of Match Result (user 2026-12-22)
  function prStart() { S.prStarted = true; later(600, () => prPhase(0)); }
  //#endregion

  //#region Style Level Up page (Figma 1469:140581 Style Level Up - Before; "Quest all clear" scenario, after Quests)
  // bg: level art 02 (blur) under a 60 % scrim; level track 01-05 (slot shape = Figma "Signature - Empty" 1174:121415);
  // Unlocked: 5 cards with the venue brush art (style colour, 20 %) and the Texture / Scratch at 20 % lighten, no check (user 2026-12-22). Sequence: art 03 dissolves in over art 02 (noise steps),
  // node 03 becomes current (02 done, the red fill runs on to 03). Cards: in locked first, unlock one by one after the level up.
  const SLOT = '<svg class="mres-sv__slot" viewBox="0 0 135 135" aria-hidden="true"><path class="o" d="M90.9476 24.8881L67.2437 1.70703L43.5395 24.8881C39.7785 28.5645 37.6481 33.2253 37.1405 38.0246C32.2335 38.5168 27.465 40.601 23.7041 44.2775L0 67.4585L23.7041 90.6396C27.465 94.316 32.2335 96.4003 37.1405 96.8925C37.6481 101.692 39.7785 106.353 43.5395 110.029L67.2437 133.21L90.9476 110.029C94.7086 106.353 96.8391 101.692 97.3466 96.8925C102.254 96.4003 107.022 94.316 110.783 90.6396L134.487 67.4585L110.783 44.2775C107.022 40.601 102.254 38.5168 97.3466 38.0246C96.8391 33.2253 94.7086 28.5645 90.9476 24.8881Z"/><path class="i" d="M104.333 47.7623C101.264 44.6935 97.1958 42.7553 92.8888 42.3093C92.7273 40.7248 92.3582 39.1713 91.812 37.687C90.866 35.1411 89.3817 32.8031 87.4435 30.8649L87.2513 30.6726L67.2466 10.668L47.0496 30.8649C45.5115 32.403 44.2655 34.1797 43.3426 36.1256C42.4196 38.0638 41.8273 40.1558 41.6043 42.3093C37.2973 42.7553 33.2287 44.6858 30.1599 47.7623L9.9707 67.9593L30.1676 88.1485C33.0826 91.0634 36.7665 92.9093 40.8275 93.5015L41.5582 93.5938H41.612C41.8197 95.6473 42.3735 97.6316 43.2119 99.4929C44.15 101.546 45.4423 103.431 47.0573 105.046L51.9259 109.914L67.2543 125.243L81.1445 111.353L87.4435 105.054C90.5123 101.985 92.4505 97.9238 92.8965 93.6091C97.2035 93.1631 101.272 91.2249 104.341 88.1562L124.53 67.967L104.341 47.7777L104.333 47.7623ZM100.98 84.7952C98.6418 87.1332 95.6807 88.5406 92.4043 88.8792L88.5741 89.2714L88.1742 93.1016C87.8357 96.378 86.4206 99.3468 84.0902 101.677L82.4596 103.308L67.2466 118.521L56.7713 108.045L50.4106 101.685C48.0725 99.3468 46.6651 96.3857 46.3268 93.1093L46.0344 90.2866L45.9267 89.2714L42.1197 88.8792L41.489 88.8023C38.451 88.3561 35.6975 86.9717 33.5209 84.7952L16.6774 67.9593L33.5209 51.1156C35.8515 48.7775 38.8201 47.3701 42.0967 47.0317L45.9267 46.6394L46.3191 42.8091C46.6574 39.5327 48.0725 36.5639 50.4029 34.2336L67.239 17.39L84.0825 34.2336C86.4206 36.5716 87.828 39.5327 88.1665 42.8091L88.5587 46.6471L88.6894 46.6625L92.3889 47.0471C95.6653 47.3855 98.6341 48.8006 100.965 51.131L117.8 67.967L100.965 84.8029L100.98 84.7952Z"/></svg>';
  // 4 fixed items: every Style Level Up shows the same list (Figma 1473:111360 Before / 1473:111553 Cards Locked, user 2026-12-22);
  // the key word of each label is gold (<b>, Figma 1473:111360 labels, user 2026-12-22)
  const UNLOCK = [["<b>Attribute</b> Limit Increased", "All attributes now have higher upgrade limits."],
    ["Next <b>Mastery</b> Tier Unlocked", "New Perks, Decisive Moves, Special Moves, and Signature Moves are available to unlock."],
    ["Next <b>Quest</b> Tier Unlocked", "Complete quests from the new tier to continue your style progression."],
    ["New <b>Reward</b> Shop Items", "New items are now available for purchase in the Reward Shop."]];
  const slHtml = () => {
    const f = QTIER - 1, pad = n => String(n).padStart(2, "0");
    const nodes = [1, 2, 3, 4, 5].map(n => `<span class="mres-sv__node" data-n="${n}" data-st="${n < f ? "done" : n === f ? "cur" : "lock"}" style="--x:${354 + (n - 1) * 300}px">${SLOT}<b>${pad(n)}</b></span>`).join("");
    const cards = UNLOCK.map(([k, t], i) => `<div class="mres-sv__card" style="--i:${i}"><i class="mres-sv__tex"></i><i class="mres-sv__venue"></i><p>${k}</p><small>${t}</small><i class="mres-sv__shade"></i><img class="mres-sv__lock" src="mtx/assets/svg/card-lock.svg" alt=""></div>`).join("");
    // bg (user 2026-12-22): the Quests Style Level Panel art (style-level-art-NN, style colour 55 %) with its light shine (3 drifting
    // noise patches, as .mres-qp .qs-panel__art), 1080 square flush right at 80 %, over the scrim (user 2026-12-22 picked option B); level f art, then f + 1 dissolves in (noise, as the Quests page tabs)
    const art = n => new URL(`mtx/assets/img/quests/style-level-art-${pad(Math.min(5, n))}.webp`, document.baseURI).href;
    const qa = (n, cls) => `<div class="mres-sv__qa${cls}" style="--qs-art:url(${art(n)})"><i class="qs-art__base"></i><i class="qs-art__n"></i><i class="qs-art__n"></i><i class="qs-art__n"></i></div>`;
    // layout: Figma 1473:111360 Before / 1473:111553 Cards Locked
    return `<div class="mres-sv" data-ph="0" style="--f:${f}">
      <i class="mres-sv__bgtex"></i><i class="mres-sv__scrim"></i>${qa(f, "")}${qa(f + 1, " is-b")}
      <p class="mres-sv__name">Phra nakorn</p>
      <div class="mres-sv__track"><i class="mres-sv__line"></i><i class="mres-sv__fill"></i>${nodes}</div>
      <p class="mres-sv__label"><span class="is-lk">Unlocks at Style Level ${pad(f + 1)}</span></p>
      <div class="mres-sv__cards">${cards}</div></div>`;
  };
  function slPhase(ph, inst) {
    const sv = root?.querySelector(".mres-sv"); if (!sv) return;
    sv.classList.toggle("is-inst", !!inst);
    sv.dataset.ph = ph;
    if (ph >= 1) slArtSwap(sv, inst);
    if (ph >= 2) { const f = QTIER - 1; sv.style.setProperty("--f", f + 1);
      sv.querySelectorAll(".mres-sv__node").forEach(el => { const n = +el.dataset.n; el.dataset.st = n <= f ? "done" : n === f + 1 ? "cur" : "lock"; });
      if (!inst && ph === 2) window.MTX_UI?.rumble?.(90, .4); }
  }
  function slStart() {
    const sv = root.querySelector(".mres-sv");
    slBake(sv);
    // Figma 1469:140942 Cards Locked: the cards come in locked first (grey text, lock, no venue art), 80 ms apart
    later(350, () => sv.classList.add("is-cards"));
    later(1500, () => slPhase(1));           // the art changes level with the Quests page noise dissolve
    later(2300, () => slPhase(2));           // level node 03 current, the red fill runs on
    later(3000, () => slPhase(3));           // cards unlock one by one, 220 ms apart: lock shakes, black overlay fades, lock pops off, venue art + colours come in
    UNLOCK.forEach((u, i) => later(3300 + i * 220, () => window.MTX_UI?.rumble?.(40, .25)));
    later(3000 + UNLOCK.length * 220 + 900, () => { slPhase(4); pageDone(); });
  }
  function slEnd() { if (S?.page !== "slvl") return; clearTimers(); const sv = root.querySelector(".mres-sv"); slBake(sv); sv?.classList.add("is-cards"); slPhase(4, true); pageDone(); }
  // level up art change = the Quests page tab dissolve (screen-quests.js dissolve, user 2026-12-22): the old art dissolves
  // away through noise (520 ms), the new one dissolves in (900 ms, 120 ms later) with a light edge on the dissolve front
  function slArtSwap(sv, inst) {
    const [a, b] = sv.querySelectorAll(".mres-sv__qa"); if (!a || !b || sv._swapped === "done") return;
    if (inst || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [a, b].forEach(el => { cancelAnimationFrame(el._dis); el.style.filter = ""; }); a.classList.add("is-gone"); sv._swapped = "done"; return; }
    if (sv._swapped) return;
    sv._swapped = "run";
    slDissolve(a, "out", 520, () => a.classList.add("is-gone"));
    slDissolve(b, "in", 900, () => { if (sv._swapped === "run") sv._swapped = "done"; }, 120);
  }
  function slDissolveFilter(dir) {
    const id = `mresSvDissolve-${dir}`; let f = document.getElementById(id);
    if (f) return f;
    let svg = document.getElementById("mresSvDissolveDefs");
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "mresSvDissolveDefs";
      svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.cssText = "position:absolute;width:0;height:0"; document.body.appendChild(svg); }
    // same filter as screen-quests.js dissolveFilter: coarse + fine noise, thresholded by t, a stricter threshold paints the front band
    svg.insertAdjacentHTML("beforeend",
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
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
  function slDissolve(el, dir, ms, done, delay = 0) {
    const f = slDissolveFilter(dir), fa = f.querySelector(".qs-fa"), fb = f.querySelector(".qs-fb");
    const K = 22, W = 0.09;
    cancelAnimationFrame(el._dis);
    // front colour = the shine light (style colour 55 % + white), as on the Quests page
    const probe = document.createElement("i"); probe.style.color = "color-mix(in srgb, var(--sub) 55%, #fff)"; el.appendChild(probe);
    f.querySelector(".qs-fc").setAttribute("flood-color", getComputedStyle(probe).color); probe.remove();
    const set = T => { fa.setAttribute("intercept", (-K * T).toFixed(3)); fb.setAttribute("intercept", (-K * (T + W)).toFixed(3)); };
    if (dir === "in") set(0.98);
    el.style.filter = `url(#${f.id})`;
    const t0 = performance.now() + delay;
    const step = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const e = dir === "in" ? 1 - Math.pow(1 - k, 2) : k * k;
      set(0.98 - (dir === "in" ? e : 1 - e) * 1.06);
      if (k < 1) { el._dis = requestAnimationFrame(step); return; }
      el.style.filter = ""; done?.();
    };
    el._dis = requestAnimationFrame(step);
  }
  // shine: the same 3 noise tiles as the Quests panel (noiseTiles), set once per art
  function slBake(sv) {
    if (!sv) return; const t = noiseTiles();
    sv.querySelectorAll(".mres-sv__qa").forEach(q => { q.querySelectorAll(".qs-art__n").forEach((el, i) => el.style.setProperty("--qs-noise", `url(${t[i]})`)); q.classList.add("is-baked"); });
  }
  //#endregion

  function setCta(label, primary, hint) {
    const old = $(".mres__cta"); if (old) old.outerHTML = cta(label, primary);
    const h = $(".mres__hints"); if (h) h.outerHTML = hints(hint);
  }
  function skip() {
    clearTimers();
    S.instant = true;
    if (S.page === "rank") { rpStep(2); rpStep(3); } else if (S.page === "prog") prSkip(); else if (S.page === "slvl") slEnd(); else if (S.page === "spon") spoPageEnd(); else qSkip();
    S.instant = false;
  }

  function input(a) {
    if (!S || S.page === "swap" || S.page === "out") return;   // page transition running
    const i = S.pages.indexOf(S.page);
    if (S.spo) return spoInput(a);
    if (S.page === "spon" && a === "y") { if (S.done) { $(".mres-sp__card")?.classList.toggle("is-flipped"); window.MTX_UI?.rumble?.(30, .12); } return; }   // sponsor card overlay open: Y flips, Esc / B closes, A skips the sequence
    if (S.page === "prog" && (a === "up" || a === "down")) return prScroll(a === "up" ? -1 : 1);
    if (S.page === "quest" && (a === "up" || a === "down")) return qScroll(a === "up" ? -1 : 1);
    if (a === "a") {
      if (!S.done) return skip();
      if (i < S.pages.length - 1) return go(S.pages[i + 1]);
      return finish();
    }
    if (a === "back" && canBack()) { window.MTX_UI?.rumble?.(30, .12); go(S.pages[i - 1]); }
  }

  // Dev > Match Result checkboxes (index.html #mresRank / #mresProg / #mresQuest)
  function bindDev() {
    for (const pg of Object.keys(DEV)) {
      const el = document.getElementById(DEV[pg][0]); if (!el) continue;
      el.checked = pageOn(pg);
      el.addEventListener("change", () => { try { localStorage.setItem("mtx." + DEV[pg][0], el.checked ? "true" : "false"); } catch (e) {} });
    }
    const sc = document.getElementById("mresScen");
    if (sc) { sc.value = scenario(); sc.addEventListener("change", () => { try { localStorage.setItem("mtx.mresScen", sc.value); } catch (e) {} }); }
    const ss = document.getElementById("mresSponScen");
    if (ss) { try { ss.value = localStorage.getItem("mtx.mresSponScen") || "own"; } catch (e) {} ss.addEventListener("change", () => { try { localStorage.setItem("mtx.mresSponScen", ss.value); } catch (e) {} }); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindDev); else bindDev();

  window.MTX_MATCH_RESULT = { play, open: play, close, input, isOpen: () => !!root };
})();
