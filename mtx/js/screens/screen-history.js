(function () {
  window.MTX_SCREENS = window.MTX_SCREENS || {};

  /* Match History displays the latest 20 results. Select a row to open Match Detail. */

  //#region [Variables/Fields]
  let api = null;
  let tab = "all";
  let fromProfile = false;   // opened from Character Customization > Profile: Back reopens it

  const TABS = ["all", "rank", "casual"];
  const STYLES = ["Muay Phra Nakhon", "Muay Chaiya", "Muay Korat", "Muay Tha Sao", "Muay Lopburi"];
  const VENUES = ["hall", "gym", "arena", "draw", "loss"];
  const ROUNDS = 5;
  const MAX = 20;                         // only the 20 most recent matches are kept
  const STORE_KEY = "mtx_match_history_v2";   // v2: rows carry modeName

  // game modes shown in the Mode column; "rank" ones change RP (Ranked tab), the rest are casual (Casual tab, no RP)
  const MODES = { ranked: ["Ranked", "rank"], career: ["Career Tournament", "rank"], quick: ["Quick Fight", "casual"],
    exhibition: ["Exhibition Match", "casual"], casual: ["Casual", "casual"] };
  const modeName = m => m.modeName || (m.mode === "rank" ? "Ranked" : "Casual");

  // demo history, newest first: [result, opponent, style, method, round, time, landed, thrown, kd you, kd opp, damage, rp change, opp RP, mode, date]
  const DEMO = [
    ["WIN", "Malee Srisuk", 4, "KO", 4, "2:14", 64, 101, 2, 0, 242, 0, 0, "quick", "2026-11-24"],
    ["LOSS", "Rafael Costa", 3, "TKO", 2, "1:47", 21, 48, 0, 1, 252, 0, 0, "quick", "2026-11-23"],
    ["DRAW", "Owen Price", 3, "Decision", 5, "3:00", 72, 133, 0, 0, 290, 0, 0, "quick", "2026-11-20"],
    ["WIN", "Anucha Kiatsakda", 2, "Decision", 5, "3:00", 41, 58, 0, 0, 612, 14, 640, "ranked", "2026-10-18"],
    ["LOSS", "Hiro Tanabe", 1, "TKO", 3, "2:10", 19, 37, 0, 2, 288, -12, 655, "ranked", "2026-10-17"],
    ["WIN", "Mateo Ruiz", 4, "KO", 1, "2:31", 14, 18, 1, 0, 344, 21, 598, "career", "2026-10-16"],
    ["WIN", "Saenchai Jaidee", 0, "Decision", 5, "3:00", 30, 46, 0, 0, 470, 0, 0, "quick", "2026-10-15"],
    ["WIN", "Ploy Wongsakul", 0, "KO", 2, "1:45", 27, 33, 1, 0, 503, 18, 612, "ranked", "2026-10-14"],
    ["DRAW", "Jonas Becker", 2, "Decision", 5, "3:00", 33, 47, 0, 0, 455, 0, 605, "ranked", "2026-10-13"],
    ["LOSS", "Ethan Clarke", 1, "Decision", 5, "3:00", 29, 49, 0, 1, 402, -10, 630, "career", "2026-10-12"],
    ["LOSS", "Bao Nguyen", 3, "KO", 4, "0:40", 21, 39, 0, 1, 318, 0, 0, "exhibition", "2026-10-11"],
    ["WIN", "Nam Tran", 4, "TKO", 4, "0:58", 36, 44, 2, 0, 538, 16, 588, "ranked", "2026-10-10"],
    ["WIN", "Rizal Hakim", 3, "KO", 3, "1:12", 22, 27, 1, 0, 417, 19, 575, "ranked", "2026-10-09"],
    ["LOSS", "Liam O'Connor", 0, "KO", 2, "2:44", 11, 24, 0, 1, 196, -14, 668, "career", "2026-10-08"],
    ["WIN", "Kaito Morinaga", 1, "Decision", 5, "3:00", 39, 55, 0, 0, 590, 0, 0, "casual", "2026-10-07"]
  ].map(([result, opp, style, method, round, time, landed, thrown, kdYou, kdOpp, damage, rp, oppRp, kind, date]) =>
    ({ result, opp, style: STYLES[style], method, round, time, landed, thrown, kdYou, kdOpp, damage, rp, oppRp,
       mode: MODES[kind][1], modeName: MODES[kind][0], date }));

  let matches = DEMO.slice(0, MAX);
  const OPPONENTS = ["Petchdam Kiatyod", "Yodkhun Sitchai", "Diego Alvarez", "Rafael Costa", "Arman Petrosyan", "Owen Price", "Sakda Fairtex", "Tawan Singmanee"];
  //#endregion

  //#region [Helpers]
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = iso => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const signed = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);   // 0 shows as plain 0
  const visible = () => matches.filter(m => tab === "all" || m.mode === tab);
  const methodText = m => m.method === "Decision" ? (m.result === "DRAW" ? "Draw" : "Decision") : m.method + " Round " + m.round;
  const rpText = m => signed(m.rp);
  // judges' total from the Match Detail scorecard (completed rounds), "—" when it ended in round 1
  const scoreText = m => window.MTX_SCREENS.matchdetail?.scoreText?.(m) || "—";

  const stat = (label, value) => `<span><small>${label}</small><b>${value}</b></span>`;

  function rowHtml(m, i) {
    const res = m.result.toLowerCase();
    const venue = VENUES[STYLES.indexOf(m.style)] || "win";
    const accuracy = m.thrown ? Math.round(m.landed / m.thrown * 100) + "%" : "—";
    return `<a class="lb-row mh-row is-${res} focus-ring" role="button" data-venue="${venue}" data-nav data-id="mh${i}" data-fn="mhSelect" data-idx="${i}">
      <span class="mh-row__art" aria-hidden="true"></span>
      <span class="mh-row__outcome"><strong>${esc(m.result)}</strong><small>${esc(modeName(m))}</small></span>
      <span class="mh-row__fighter"><b>${esc(m.opp)}</b><small>${esc(m.style)}</small>
        <span class="mh-row__damage-chip"><small>Damage</small><b>${m.damage}</b></span></span>
      <span class="mh-row__stats">
        ${stat("Strikes", m.landed + "/" + m.thrown)}${stat("Accuracy", accuracy)}${stat("Knockdowns", m.kdYou)}
        ${stat("Time", "R" + m.round + " " + esc(m.time))}${stat("Date", esc(fmtDate(m.date)))}
      </span>
      <span class="mh-row__summary"><b>${scoreText(m)}</b><small>${esc(methodText(m))}</small>
        ${m.mode === "rank" ? `<small class="mh-row__rank-points">${rpText(m)} RP</small>` : ""}</span>
    </a>`;
  }
  //#endregion

  //#region [Render]
  function render() {
    const list = visible();
    const rows = api.bind("mhRows");
    if (rows) {
      rows.innerHTML = list.length ? list.map((m, i) => rowHtml(m, i)).join("")
        : `<p class="mh-empty">No ${tab === "all" ? "" : tab + " "}matches yet</p>`;
      rows.scrollTop = 0;
    }
    api.$$("#s-history [data-mh-tab]").forEach(t => {
      const on = t.dataset.mhTab === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
    });
    syncScrollbar();
  }

  function reveal(row) {
    if (window.MTX_POINTER?.isHoverPick?.()) return;   // a mouse hover selects without scrolling the list (pointer-input.js)
    const list = api.bind("mhRows");
    if (!list || !row || !list.contains(row)) return;
    const top = row.offsetTop - list.offsetTop, bottom = top + row.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
    syncScrollbar();
  }

  function syncScrollbar() {
    window.MTX_UI.syncScrollbar(api.bind("mhRows"), api.bind("mhScroll"), { thumb: api.bind("mhThumb"), top: -7, height: 772 });
  }

  function setTab(id, sound) {
    tab = id;
    render();
    const first = api.$('#s-history [data-id="mh0"]');
    if (first) { api.setFocus(first); reveal(first); }
    if (sound) {
      api.rumble?.(40, .15);
      api.log?.(`Match history: ${id}`, "state");
    }
  }

  function step(d) {
    setTab(TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length], true);
  }
  //#endregion

  //#region [Public]
  // Career > Next Fight (Rank) result: { win, strikes, head, fans } -> a new row on top
  function addFight(r) {
    const opp = OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];
    const ko = r.win && Math.random() < .45;
    const round = ko ? 1 + Math.floor(Math.random() * 4) : ROUNDS;
    const thrown = r.strikes + 4 + Math.floor(Math.random() * 14);
    const playerRp = window.MTX_PLAYER?.get().rp || 600;
    matches.unshift({
      result: r.win ? "WIN" : "LOSS", opp, style: STYLES[Math.floor(Math.random() * STYLES.length)],
      method: ko ? (Math.random() < .5 ? "KO" : "TKO") : "Decision", round,
      time: ko ? `${Math.floor(Math.random() * 3)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}` : "3:00",
      landed: r.strikes, thrown, kdYou: ko ? 1 : 0, kdOpp: 0, damage: r.strikes * 17 + r.head * 9,
      rp: r.win ? 12 + Math.floor(Math.random() * 10) : -(8 + Math.floor(Math.random() * 8)),
      oppRp: playerRp + Math.round(Math.random() * 80 - 40), mode: "rank", modeName: "Ranked", date: new Date().toISOString().slice(0, 10)
    });
    matches.length = Math.min(matches.length, MAX);   // the oldest drops off past 20
    save();
    if (api?.getCur?.() === "history") render();
  }

  // Character Customization > Profile: open on the All tab, remember to go back there
  function openFromProfile() {
    fromProfile = true;
    tab = "all";
    api.show("history");
  }

  // saved list (mtx.mtx_match_history), at most MAX matches
  function save() {
    api?.store?.set(STORE_KEY, JSON.stringify(matches));
  }

  function load() {
    try {
      const saved = JSON.parse(api.store.get(STORE_KEY, "null"));
      if (Array.isArray(saved) && saved.length) matches = saved.slice(0, MAX);
    } catch (e) { /* keep the demo history */ }
  }
  //#endregion

  //#region [Unity Methods]
  function bindApi(coreApi) { api = coreApi; }

  function init(coreApi) {
    api = coreApi;
    load();
    api.$$("#s-history [data-mh-tab]").forEach(t => t.addEventListener("click", () => setTab(t.dataset.mhTab, true)));
    // mouse wheel / trackpad scrolls the list; the scrollbar follows
    api.bind("mhRows")?.addEventListener("scroll", syncScrollbar, { passive: true });
  }

  function enter() { render(); }

  function focus(el) {
    if (!el?.classList?.contains("mh-row")) return;
    reveal(el);
  }

  // Back: return to the Profile page it was opened from
  function onBack() {
    if (!fromProfile) return false;
    fromProfile = false;
    api.back();
    setTimeout(() => window.MTX_SCREENS.customize?.show?.(), 0);
    return true;
  }
  //#endregion

  window.MTX_SCREENS.history = {
    bindApi, init, enter, focus, onBack, addFight, openFromProfile,
    actions: {
      mhPrevTab() { step(-1); },
      mhNextTab() { step(1); },
      mhSelect(el) {
        const m = visible()[+el?.dataset?.idx];
        if (m) window.MTX_SCREENS.matchdetail?.open?.(m);   // Match Detail: Statistics / Loadout
      }
    }
  };
})();
