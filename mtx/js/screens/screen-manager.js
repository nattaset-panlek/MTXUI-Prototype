(function () {
  window.MTX_SCREENS = window.MTX_SCREENS || {};

  //#region [Variables/Fields]
  let api = null;
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const HOLD_DURATION = 1000;

  // Manager / Sponsor cards: data + look from mtx/js/components/mgmt-card.js (window.MTX_MGMT, one renderer for every card).
  // Data = Ultimate Fight Status sheets via card-prototype/data (mtx/js/data/mgmt-cards.js): 112 managers, 16 sponsors x Tier 1-5.
  const MG = () => window.MTX_MGMT;
  // a sponsor offer / contract is sponsor + tier + level index: key "SPN_1|3|0"
  const sponKey = c => `${c.id}|${c.tier}|${c.li}`;
  const sponFromKey = k => { const [id, t, li] = String(k || "").split("|"); return id ? MG().contract(id, +t || 1, +li || 0) : null; };

  let simDate = new Date("2026-08-04T00:00:00");
  let sponsorDaysLeft = 18;
  // Sponsor contract has 2 stages:
  //   "deadline": challenges must be finished before the deadline runs out (bonus not active yet; miss it = contract lost)
  //   "active"  : challenges done, bonus active, "Remaining" counts the contract duration down
  let sponsorStage = "active";
  let sponsorDeadlineLeft = 0;
  let sponsorProgress = {};
  let fitness = 30;
  let simDayCount = 0;
  let currentManager = null;
  let currentSponsor = null;
  let managerHiredDate = null;
  let sponsorSignedDate = null;

  // Collection: every manager / sponsor the player has ever hired or signed stays unlocked here
  let collection = { mgr: [], spon: [], evt: [], evv: [], scn: [] };   // evt = event cards picked, evv = their variants picked (Collection packs), scn = scenarios met
  const COL_TABS = [["mgr", "Manager"], ["spon", "Sponsor"], ["evt", "Random Event"]];
  let colTab = "mgr";

  let simHold = null;   // MTX_UI.createHold for "Hold Simulate day", made in init
  let isSimulatingDay = false;
  let events = null;        // Simulate Day event popups (mtx/js/sim-events.js)

  //#endregion

  //#region [Properties]
  function getFitness() {
    return fitness;
  }

  function getSimDate() {
    return simDate;
  }

  function getSponsorDaysLeft() {
    return sponsorDaysLeft;
  }

  function getSimDayCount() {
    return simDayCount;
  }

  // true while a modal is up or the simulate-day transition is playing: the app routes all input here,
  // so nothing behind (Quest, Tactical style, Manager, Social ...) can be entered mid-animation
  // Simulate-day event pages (Sponsor / Manager offer, Random Event, Social Media post, Interview): Options and Friends
  // can NOT be opened over them (user 2026-12-04; app.js checks this before Start / Select)
  const NO_MENU_PAGES = ["sponsor", "manager", "social", "post", "interview"];
  const isEventPageOpen = () => NO_MENU_PAGES.includes(events?.activeType?.());

  function isModalOpen() {
    return !!events?.isOpen() || isSimulatingDay || !!overlay;
  }
  //#endregion

  //#region [Unity Methods]
  function bindApi(coreApi) {
    api = coreApi;
  }

  function init(coreApi) {
    api = coreApi;
    // Collection group view (#colGroup): mouse hover focuses a card without scrolling the hand (user 2026-12-04, components/pointer-input.js)
    const grpBox = document.getElementById("colGroup");
    if (grpBox) window.MTX_POINTER?.hoverPick(grpBox, "#colGroupHand .evc", c => { const i = grpCards().indexOf(c); if (grp && i >= 0 && i !== grp.index) groupFocus(i); }, { when: () => !!grp });
    simHold = window.MTX_UI.createHold({
      ms: HOLD_DURATION,
      // one steady speed start to end (user 2026-12-16): no ease-out, and the conic ring moves evenly along the wide
      // rectangle (by angle it crawled on the long edges and raced round the ends = felt like 2 steps)
      linear: true,
      ring: "after",
      flash: "is-unlocked-flash",
      onDone: () => finishSimulateHold()
    });
    events = createEvents();
    loadState();
    renderFitness();
    renderCalendar();
    renderCards();
    bindEvents();
  }

  function enter() {
    renderFitness();
    renderCalendar();
    renderCards();
  }

  //#endregion

  //#region [Public Methods]
  function simulateDay() {
    runSimulateDay();
  }

  // popup input (app.js routes buttons here while a popup is open)
  // (the Collection's Compare / card-set overlays take the same route: A flips their cards, B / Y close them)
  // (the Random Event pack view: left / right = its cards, A or Y flips the focused card, B closes; user 2026-12-17)
  const handleNav = dir => { if (overlay === "group") groupNav(dir); else if (!overlay) events.handleNav(dir); };
  const handleConfirm = () => (overlay === "group" ? (flipGroupCard(), true) : overlay ? flipOverlay() : events.handleConfirm());
  const handleCancel = () => (overlay ? closeOverlay() : events.handleCancel());
  const handleAux = btn => (overlay ? (btn === "y" ? (overlay === "group" ? (flipGroupCard(), true) : closeOverlay()) : false) : events.handleAux(btn));
  const isSelectHoldReady = () => !overlay && events.isSelectHoldReady();
  const startSelectHold = source => events.startSelectHold(source);
  const cancelSelectHold = () => events.cancelSelectHold();
  const cancelDeclineHold = notify => events.cancelDeclineHold(notify);

  // a day cannot pass while a match is being searched (Find Match / Quick Fight): warn instead
  function blockedByFind() {
    if (!window.MTX_MODE_CARD?.isFinding?.()) return false;
    api.log?.("Simulate day blocked: match search running", "action");
    if (!window.MTX_UI?.dialog?.isOpen?.()) window.MTX_UI?.dialog?.open({ title: "Can't Simulate Day", body: "A match search is running. Cancel the match search to simulate a day.", primary: "OK", onPrimary: () => {}, onClose: () => {} });
    return true;
  }

  function startSimulateHold(btn, source) {
    if (simHold.active) return false;
    if (blockedByFind()) return false;
    // Y holds from anywhere on the screen: the focused element is not the button then, so drive the visible Simulate day button
    const isSimBtn = el => el && (el.dataset?.fn === "holdSimulateDay" || el.dataset?.holdAction === "simulate");
    const target = (isSimBtn(btn) ? btn : null) || api.$(".screen.is-active .simulate-btn") || api.$("#s-career .simulate-btn");
    return simHold.start(target, { source });
  }

  function cancelSimulateHold() {
    simHold?.cancel();
  }

  // the hold completed (also callable directly)
  function finishSimulateHold() {
    api.rumble(150, 0.6);
    runSimulateDay();
  }

  // quiet = true when another reset (e.g. the layout Reset chip) shows its own toast
  function resetCareer(quiet) {
    events.close();
    simDayCount = 0;
    currentManager = null;
    currentSponsor = null;
    simDate = new Date("2026-08-04T00:00:00");
    fitness = 30;
    sponsorDaysLeft = 18;
    sponsorStage = "active";
    sponsorDeadlineLeft = 0;
    sponsorProgress = {};
    saveSponsorStage();
    api.store.set("simDayCount", "0");
    api.store.set("mtx_personal_manager", "");
    api.store.set("mtx_sponsor", "");
    api.store.set("simDate", simDate.toISOString());
    api.store.set("fitness", "30");
    api.store.set("sponsorDaysLeft", "18");
    api.store.set("managerHiredDate", "");
    api.store.set("sponsorSignedDate", "");
    collection = { mgr: [], spon: [], evt: [], evv: [], scn: [] };
    api.store.set("mtx_collection", JSON.stringify(collection));
    renderFitness();
    renderCalendar();
    renderCards();
    api.getScreen("media")?.resetSocial?.();
    if (quiet !== true) api.toast("Career & simulation reset to Day 1");
    api.log("Career reset to Day 1", "action");
  }
  //#endregion

  //#region [Private Methods]
  function loadState() {
    simDate = new Date(api.store.get("simDate", "2026-08-04T00:00:00"));
    if (isNaN(simDate.getTime())) simDate = new Date("2026-08-04T00:00:00");
    sponsorDaysLeft = +api.store.get("sponsorDaysLeft", "18");
    fitness = +api.store.get("fitness", "30");
    simDayCount = +api.store.get("simDayCount", "0");
    const mgrId = api.store.get("mtx_personal_manager", "");
    currentManager = MG().manager(mgrId);
    currentSponsor = sponFromKey(api.store.get("mtx_sponsor", ""));
    managerHiredDate = parseDate(api.store.get("managerHiredDate", ""), simDate);
    sponsorSignedDate = parseDate(api.store.get("sponsorSignedDate", ""), simDate);
    try { collection = Object.assign({ mgr: [], spon: [], evt: [], evv: [], scn: [] }, JSON.parse(api.store.get("mtx_collection", "{}"))); } catch (e) { collection = { mgr: [], spon: [], evt: [], evv: [], scn: [] }; }
    // ids from the old 3-card set (mgr_justin, spon_beefy...) are not in the sheet data any more
    collection.mgr = collection.mgr.filter(id => MG().manager(id));
    collection.spon = collection.spon.filter(id => MG().sponsorIds().includes(id));
    collection.sponCt = collection.sponCt || {};   // sponsor id -> last signed contract key (tier + level shown in the Collection)
    colTab = api.store.get("col_tab", "mgr");
    if (!COL_TABS.some(([k]) => k === colTab)) colTab = "mgr";
    if (currentManager) unlockCard("mgr", currentManager.id);
    if (currentSponsor) unlockCard("spon", currentSponsor.id);
    sponsorStage = api.store.get("sponsorStage", "active");
    sponsorDeadlineLeft = +api.store.get("sponsorDeadlineLeft", "0");
    try { sponsorProgress = JSON.parse(api.store.get("sponsorProgress", "{}")) || {}; } catch (e) { sponsorProgress = {}; }
    if (currentSponsor) sponsorDaysLeft = Math.min(sponsorDaysLeft, currentSponsor.days);
    if (currentSponsor && sponsorStage === "active" && sponsorDaysLeft <= 0) expireSponsor(false);
    // challenges done (any reason) = ready: kept even at deadline 0, Active on the next Simulate Day (user 2026-12-22)
    if (currentSponsor && sponsorStage === "deadline" && challengesDone(currentSponsor)) sponsorStage = "ready";
    if (currentSponsor && sponsorStage === "deadline" && sponsorDeadlineLeft <= 0) expireSponsor(false);
  }

  function unlockCard(kind, id) {
    if (collection[kind].includes(id)) return;
    collection[kind].push(id);
    api.store.set("mtx_collection", JSON.stringify(collection));
  }

  function parseDate(iso, fallback) {
    const d = iso ? new Date(iso) : null;
    return d && !isNaN(d.getTime()) ? d : new Date(fallback);
  }

  function fmtDate(d) {
    return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
  }

  function saveSponsorStage() {
    api.store.set("sponsorStage", sponsorStage);
    api.store.set("sponsorDeadlineLeft", String(sponsorDeadlineLeft));
    api.store.set("sponsorProgress", JSON.stringify(sponsorProgress));
    api.store.set("sponsorDaysLeft", String(sponsorDaysLeft));
  }

  // stage 1 starts on signing: deadline running, challenges at 0, bonus inactive
  function signSponsor(spon) {
    currentSponsor = spon;
    unlockCard("spon", spon.id);
    sponsorStage = "deadline";
    sponsorDeadlineLeft = spon.deadline;
    sponsorProgress = {};
    sponsorDaysLeft = spon.days;
    sponsorSignedDate = new Date(simDate);
    collection.sponCt = Object.assign(collection.sponCt || {}, { [spon.id]: sponKey(spon) });
    api.store.set("mtx_collection", JSON.stringify(collection));
    api.store.set("mtx_sponsor", sponKey(spon));
    api.store.set("sponsorSignedDate", sponsorSignedDate.toISOString());
    saveSponsorStage();
  }

  // challenge row = [name, target, index in the challenge pool]; progress is kept per index
  const challengeValue = c => Math.min(c[1], sponsorProgress[c[2]] || 0);
  const challengesDone = sp => sp.challenges.every(c => challengeValue(c) >= c[1]);

  function isSponsorActive() {
    return !!currentSponsor && sponsorStage === "active";
  }

  // a Rank fight result feeds the stage-1 challenges (Casual / Unranked fights never count)
  function recordFight(r) {
    if (!currentSponsor || sponsorStage !== "deadline") return;
    const p = sponsorProgress;
    p.curStreak = r.win ? (p.curStreak || 0) + 1 : 0;
    // prototype: the fight result only has wins / fans / strikes / head; other challenge types get a random share of the target
    currentSponsor.challenges.forEach(([name, target, i]) => {
      let gain;
      if (/^Win Streak/i.test(name)) { p[i] = Math.max(p[i] || 0, p.curStreak); return; }
      if (/^Win/i.test(name)) gain = r.win ? 1 : 0;
      else if (/^Fanbase/i.test(name)) gain = r.fans || 0;
      else if (/^Any Part Strike/i.test(name)) gain = r.strikes || 0;
      else if (/^Head Strike/i.test(name)) gain = r.head || 0;
      else gain = Math.ceil(target * (.25 + Math.random() * .35));
      p[i] = (p[i] || 0) + gain;
    });
    // challenges done: the benefits wait for the next Simulate Day, they are not active in this fight (user 2026-12-22)
    if (challengesDone(currentSponsor)) {
      sponsorStage = "ready";
      api.toast(`${currentSponsor.name}: challenges complete, benefits active after 1 Simulate Day`);
      api.log(`Sponsor challenges complete: ${currentSponsor.name}, active after the next Simulate Day`, "action");
      api.rumble(120, .45);
    }
    saveSponsorStage();
    renderCards();
  }

  function expireSponsor(announce, failed) {
    const name = currentSponsor?.name;
    currentSponsor = null;
    sponsorDaysLeft = 0;
    sponsorStage = "active";
    sponsorDeadlineLeft = 0;
    sponsorProgress = {};
    api.store.set("mtx_sponsor", "");
    saveSponsorStage();
    if (announce && name) {
      api.toast(failed ? `Sponsor deadline missed: ${name} withdrew the offer` : `Sponsor contract ended: ${name}`);
      api.log(failed ? `Sponsor lost (challenges not finished in time): ${name}` : `Sponsor contract expired: ${name}`, "action");
    }
  }

  // 7-day strip on the Career profile card: 3 days back (crossed out), today, 3 days ahead.
  function renderCalendar() {
    const host = api.bind("calDays");
    if (!host) return;
    api.bind("calMonth").textContent = MONTHS[simDate.getMonth()];

    let html = "";
    for (let i = -3; i <= 3; i++) {
      const d = new Date(simDate);
      d.setDate(simDate.getDate() + i);
      const cls = i === 0 ? " is-today" : i < 0 ? " is-past" : "";
      html += `<div class="mini-cal__day${cls}"><b>${d.getDate()}</b><span>${DAYS_SHORT[d.getDay()]}</span></div>`;
    }
    host.innerHTML = html;
  }

  function renderFitness() {
    api.$$("[data-bind=fitness]").forEach(b => { b.textContent = fitness; });
    api.$$(".fitness").forEach(f => f.style.setProperty("--v", Math.min(1, fitness / 61).toFixed(3)));
  }

  function buildSimOverlayDayHtml(dateObj, isPast, isToday) {
    const cls = isToday ? "sim-day is-today" : (isPast ? "sim-day is-past" : "sim-day");
    return `
      <div class="${cls}" data-date="${dateObj.toISOString()}">
        <div class="sim-day__num">${dateObj.getDate()}</div>
        <div class="sim-day__name">${DAYS_SHORT[dateObj.getDay()]}</div>
        <div class="sim-day__scrim"></div>
        <div class="sim-day__scratch">
          <img src="mtx/assets/svg/day-cross-brush.svg" alt="">
        </div>
      </div>
    `;
  }

  function renderCards() {
    renderManagerCard();
    renderSponsorCard();
    renderCollectionCard();
    renderDevMgmtNow();
  }

  // Management: a small link under the 3 cards (right edge), opens the Collection screen (A on it, or Y anywhere)
  function renderCollectionCard() {
    const slot = api.$("#colCardSlot");
    if (!slot) return;
    const nM = colList("mgr").length, nS = colList("spon").length, nE = (window.MTX_RANDOM_EVENTS || []).length;
    slot.innerHTML = `
      <a class="col-link focus-ring focus-ring--out" data-nav data-id="col" data-go="collection" data-focus-hints='{"a":"Open"}' aria-label="Collection: ${collection.mgr.length} of ${nM} managers, ${collection.spon.length} of ${nS} sponsors, ${collection.evt.length} of ${nE} random event cards collected">
        <span class="col-link__label">Collection</span>
      </a>`;   // unlocked count removed from the link (user 2026-12-01); still read out in aria-label
  }

  // Collection lists: every manager in the sheet; every sponsor at its last signed contract (Tier 1 level 1 if never signed)
  function colList(kind) {
    if (kind === "mgr") return MG().managers();
    return MG().sponsorIds().map(id => sponFromKey(currentSponsor?.id === id ? sponKey(currentSponsor) : collection.sponCt?.[id] || `${id}|1|0`));
  }

  // Collection screen: all managers and sponsors; unlocked ones flip to their bonuses (card look: mgmt-card.js)
  function collectionCard(kind, c, i) {
    const owned = collection[kind].includes(c.id);
    const active = (kind === "mgr" ? currentManager : currentSponsor)?.id === c.id;
    const id = `${kind}${i}`;
    const noun = kind === "mgr" ? "manager" : "sponsor";
    if (!owned) {
      return `<div class="col-slot"><a class="sim-card col-card col-card--locked focus-ring focus-ring--out" data-nav data-id="${id}"
          data-toast="Locked: ${kind === "mgr" ? "hire" : "sign"} this ${noun} from a Simulate day offer" aria-label="Locked ${noun}">
          ${MG().locked(c)}
        </a></div>`;
    }
    // the hired manager / signed sponsor carries an "ACTIVE" label
    return `<div class="col-slot${active ? " is-active" : ""}">${active ? `<span class="col-slot__active">Active</span>` : ""}
        <a class="sim-card col-card focus-ring focus-ring--out" data-nav data-id="${id}" data-fn="flipCard" aria-label="${MG().esc(c.name)}, ${MG().esc(c.role)}${active ? ", active" : ""}">
          ${cardFaces(kind, c)}
        </a></div>`;
  }

  // front + back of a manager / sponsor card outside the Management slots (Collection grid, Compare overlay)
  function cardFaces(kind, c) {
    const live = kind === "spon" && currentSponsor?.id === c.id && sponKey(currentSponsor) === sponKey(c);
    return MG().faces(c, live ? sponsorOpts() : {});
  }
  // live sponsor contract: stage 1 = inactive (deadline running, challenges with progress), stage 2 = active (bonus days left)
  function sponsorOpts() {
    const pending = sponsorStage !== "active";   // deadline or ready (done, waiting for the next Simulate Day)
    const progress = {};
    currentSponsor.challenges.forEach(c => { progress[c[2]] = pending ? challengeValue(c) : c[1]; });
    return { state: pending ? "inactive" : "active", left: pending ? sponsorDeadlineLeft : sponsorDaysLeft, progress };
  }

  //#region [Collection · Compare]
  // Y on an unlocked manager / sponsor that is not the one hired / signed now: both cards side by side with a
  // benefit-by-benefit table. A (Space) flips both cards, B or Y closes. Input is routed here through isModalOpen().
  let overlay = null;   // open Collection overlay: "compare" | "group" | null
  // Compare transition in / out (CSS .is-entering / .is-leaving); input is ignored while it leaves
  const CMP_IN_MS = 820, CMP_OUT_MS = 320;
  let cmpTimer = 0, cmpLeaving = false;
  const cmpAnimated = () => window.MTX_UI?.motion?.enabled !== false && !matchMedia("(prefers-reduced-motion: reduce)").matches;

  // "+5%" -> 5, "+500" -> 500; null when the value is not a number ("Unlocked")
  const benefitNum = v => { const n = parseFloat(String(v).replace(/[^\d.+-]/g, "")); return Number.isFinite(n) ? n : null; };

  function compareRows(kind, cur, sel) {
    const rows = [];
    const byLabel = list => new Map(list.map(([k, v, neg]) => [k, { v, neg: !!neg }]));
    const a = byLabel(cur.benefits), b = byLabel(sel.benefits);
    [...new Set([...a.keys(), ...b.keys()])].forEach(k => rows.push({ k, a: a.get(k), b: b.get(k) }));
    if (kind === "spon") {
      const days = n => ({ v: `${n} ${n === 1 ? "day" : "days"}`, neg: false });
      rows.push({ k: "Bonus duration", a: days(cur.days), b: days(sel.days) });
      rows.push({ k: "Challenge deadline", a: days(cur.deadline), b: days(sel.deadline) });
      rows.push({ k: "Challenges", a: { v: String(cur.challenges.length), neg: true }, b: { v: String(sel.challenges.length), neg: true } });
    }
    return rows.map(r => {
      // a cost (neg) that appears is worse, one that goes away is better
      let state = "same";
      if (!r.a) state = r.b.neg ? "new-bad" : "new";
      else if (!r.b) state = r.a.neg ? "lost-good" : "lost";
      else {
        const x = benefitNum(r.a.v), y = benefitNum(r.b.v);
        if (x !== null && y !== null && x !== y) state = (y > x) !== (r.b.neg || r.a.neg) ? "up" : "down";
        else if (r.a.v !== r.b.v) state = "diff";
      }
      return { ...r, state };
    });
  }

  function compareTable(kind, cur, sel) {
    const rows = compareRows(kind, cur, sel);
    const mark = { up: "▲", down: "▼", new: "New", "new-bad": "New", lost: "Lost", "lost-good": "Gone" };
    const cell = (x, neg) => x ? `<span class="${neg ? "is-neg" : ""}">${x.v}</span>` : `<span class="is-none">—</span>`;
    const gains = rows.filter(r => ["up", "new", "lost-good"].includes(r.state)).length;
    const losses = rows.filter(r => ["down", "lost", "new-bad"].includes(r.state)).length;
    return `
        <div class="col-compare__table">
          <div class="col-compare__row col-compare__row--head"><span>Benefit</span><span>Current</span><span>Selected</span></div>
          ${rows.map(r => `<div class="col-compare__row is-${r.state}">
            <span class="col-compare__k">${r.k}</span>
            ${cell(r.a, r.a?.neg)}
            <span class="col-compare__sel">${r.b ? `<span class="${r.b.neg ? "is-neg" : ""}">${r.b.v}</span>` : `<span class="is-none">—</span>`}${mark[r.state] ? `<i>${mark[r.state]}</i>` : ""}</span>
          </div>`).join("")}
          <p class="col-compare__sum"><b class="is-up">${gains}</b> better &nbsp;|&nbsp; <b class="is-down">${losses}</b> worse than your ${kind === "mgr" ? "manager" : "sponsor"}</p>
        </div>`;
  }

  function compareCard(el) {
    const card = el?.classList?.contains("sim-card") ? el : api.getFocused?.();
    const m = /^(mgr|spon|evt)(\d+)$/.exec(card?.dataset?.id || "");
    if (!m || !card.closest("#collectionGroups")) return;
    const [, kind, i] = m;
    if (kind === "evt" && card.classList.contains("evc--flip")) { card.classList.toggle("is-flipped"); api.rumble(50, 0.2); return; }   // flip style: A (bar "A Flip", as on Personal / Sponsor cards) or Y turns the card over
    if (kind === "evt") return;   // Random Event tab has no Y (user 2026-12-17)
    if (card.classList.contains("col-card--locked")) { api.toast(card.dataset.toast || "Locked"); return; }
    const sel = colList(kind)[+i];
    const cur = kind === "mgr" ? currentManager : currentSponsor;
    const noun = kind === "mgr" ? "manager" : "sponsor";
    if (!cur) { api.toast(`No ${noun} ${kind === "mgr" ? "hired" : "signed"} yet, nothing to compare`); return; }
    if (cur.id === sel.id) { api.toast(`This is your current ${noun}`); return; }
    const box = api.$("#colCompare");
    if (!box) return;
    const face = (c, tag, cls) => `
        <div class="col-compare__col">
          <span class="col-compare__tag ${cls}">${tag}</span>
          <div class="sim-card col-compare__card col-ov-card" aria-label="${MG().esc(c.name)}, ${MG().esc(c.role)}">${cardFaces(kind, c)}</div>
        </div>`;
    api.$("#colCompareSub").textContent = `${kind === "mgr" ? "Manager" : "Sponsor"} | ${cur.name} vs ${sel.name}`;
    api.$("#colCompareBody").innerHTML =
      face(cur, "Active", "col-compare__tag--cur") +
      compareTable(kind, cur, sel) +
      face(sel, "Selected", "col-compare__tag--sel");
    api.$$("#colCompareBody .col-ov-card").forEach(c => c.addEventListener("click", flipOverlay));
    clearTimeout(cmpTimer);
    cmpLeaving = false;
    box.classList.remove("is-entering", "is-leaving");
    box.hidden = false;
    overlay = "compare";
    if (cmpAnimated()) { void box.offsetWidth; box.classList.add("is-entering"); cmpTimer = setTimeout(() => box.classList.remove("is-entering"), CMP_IN_MS); }
    api.rumble(60, 0.25);
    api.log(`Compare: ${cur.name} vs ${sel.name}`, "action");
  }

  // A on an unlocked Random Event group (user 2026-12-03): #colGroup in the Random Event hand layout (Figma 1109:108285),
  // the group's cards as Event Cards (components/event-card.js); cards not met yet stay "???".
  // Left / right or mouse hover = focus (the blurred background follows its picture), A does nothing, B = back to the same group.
  let grp = null;   // { id, index } while #colGroup is open
  const grpCards = () => api.$$("#colGroupHand .evc");
  // a card not met yet: the same type-icon placeholder as the Collection list (event-card.js locked)
  const lockedEventCard = (e, i) => window.MTX_EVENT_CARD.locked(e, `data-i="${i}"`);
  function openGroup(el) {
    const card = el?.dataset?.group ? el : api.getFocused?.();
    const s = eventPacks().find(x => x.id === card?.dataset?.group);
    const box = api.$("#colGroup");
    if (!s || !box) return;
    const EC = window.MTX_EVENT_CARD, cards = s.cards, met = metCards(s);
    api.$("#colGroupTitle").textContent = s.name;   // title = Event Name, always (user 2026-12-17; was "???" for a pack with no card collected)
    const hand = api.$("#colGroupHand");
    hand.dataset.count = cards.length;
    hand.toggleAttribute("data-many", cards.length > 4);   // more than fits: the row scrolls with the focus
    hand.innerHTML = cards.map((c, i) => met.includes(c) ? EC.html(c.ev, c.v, `data-i="${i}"`) : lockedEventCard(c.ev, i)).join("");
    bindGroup(box);
    box.querySelectorAll(".rh-art img").forEach(i => { i.classList.remove("is-on"); i.removeAttribute("src"); });
    box.hidden = false;
    overlay = "group";
    grp = { id: s.id, index: 0, desc: groupDesc(s), n: cards.length };
    groupFocus(0);
    if (cmpAnimated()) { box.classList.remove("is-entering"); void box.offsetWidth; box.classList.add("is-entering"); clearTimeout(cmpTimer); cmpTimer = setTimeout(() => box.classList.remove("is-entering"), CMP_IN_MS); }
    api.rumble(60, 0.25);
    api.log(`Random Event pack: ${s.name}, ${met.length} of ${cards.length} cards collected`, "action");
  }
  function groupFocus(i) {
    const list = grpCards();
    if (!grp || !list.length) return;
    grp.index = (i + list.length) % list.length;
    list.forEach((c, k) => c.classList.toggle("is-focused", k === grp.index));
    list[grp.index].focus({ preventScroll: true });
    const hand = api.$("#colGroupHand"), el = list[grp.index];
    if (hand?.hasAttribute("data-many") && !window.MTX_POINTER?.isHoverPick?.()) hand.scrollTo({ left: el.offsetLeft - (hand.clientWidth - el.offsetWidth) / 2, behavior: cmpAnimated() ? "smooth" : "auto" });
    const sub = api.$("#colGroupSub");
    if (sub) sub.textContent = `${grp.desc} | Card ${grp.index + 1} / ${grp.n}`;
    // the focused card's picture behind the hand (same as the Random Event page, sim-events.js setHandArt)
    const imgs = api.$$("#colGroup .rh-art img"), url = list[grp.index].querySelector(".evc__img img")?.getAttribute("src");
    const on = imgs.find(x => x.classList.contains("is-on"));
    if (!url || imgs.length < 2 || on?.getAttribute("src") === url) return;
    const next = imgs.find(x => x !== on);
    next.src = url;
    next.classList.add("is-on");
    on?.classList.remove("is-on");
  }
  // flip the focused card in the pack view (a card not collected yet has no back)
  function flipGroupCard(card) {
    const c = card || grpCards()[grp?.index];
    if (!c || c.classList.contains("evc--locked")) return;
    c.classList.toggle("is-flipped");
    api.rumble(50, 0.2);
  }
  function groupNav(dir) {
    const d = { left: -1, right: 1 }[dir];
    if (d && grp) { groupFocus(grp.index + d); api.rumble(30, 0.15); }
  }
  function bindGroup(box) {
    if (box.dataset.bound) return;
    box.dataset.bound = "1";
    box.addEventListener("mouseover", e => {
      const c = e.target.closest?.("#colGroupHand .evc");
      if (!c || overlay !== "group" || !document.body.classList.contains("input-mouse")) return;
      const i = grpCards().indexOf(c);
      if (i >= 0 && i !== grp.index) groupFocus(i);
    });
    box.addEventListener("wheel", e => {   // mouse wheel steps through a long group
      if (overlay !== "group" || !api.$("#colGroupHand")?.hasAttribute("data-many")) return;
      e.preventDefault();
      groupNav((e.deltaY || e.deltaX) > 0 ? "right" : "left");
    }, { passive: false });
    box.addEventListener("click", e => {
      if (overlay !== "group") return;
      e.stopPropagation();
      const h = e.target.closest(".hint[data-hint-key]");
      if (h?.dataset.hintKey === "b") closeOverlay();
      else if (h?.dataset.hintKey === "dl+dr") groupNav(e.offsetX < 30 ? "left" : "right");
      else if (!h && e.target.closest("#colGroupHand .evc")) flipGroupCard(e.target.closest(".evc"));   // a click on a card flips it
      else if (!h && !e.target.closest(".evc")) closeOverlay();   // a click outside the cards goes back
    });
  }

  function flipOverlay() {
    if (cmpLeaving) return;
    const box = api.$("#colCompare");
    const cards = box ? [...box.querySelectorAll(".col-ov-card")] : [];
    const flip = !cards[0]?.classList.contains("is-flipped");
    cards.forEach(c => c.classList.toggle("is-flipped", flip));
    api.rumble(60, 0.25);
  }

  // instant = no transition out (leaving the screen)
  function closeOverlay(instant) {
    if (cmpLeaving && !instant) return;
    const cmp = api.$("#colCompare");
    const finish = () => {
      clearTimeout(cmpTimer);
      cmpLeaving = false;
      cmp?.classList.remove("is-entering", "is-leaving");
      const back = overlay === "group" && grp ? api.$(`#collectionGroups [data-group="${grp.id}"]`) : null;
      ["#colCompare", "#colGroup"].forEach(sel => { const box = api.$(sel); if (box) { box.hidden = true; box.classList.remove("is-entering"); } });
      overlay = null;
      grp = null;
      if (back && !instant) api.setFocus(back);   // B: focus back on the group that was open
    };
    api.rumble(40, 0.2);
    if (instant || overlay !== "compare" || !cmp || !cmpAnimated()) { finish(); return; }
    cmpLeaving = true;
    clearTimeout(cmpTimer);
    cmp.classList.remove("is-entering");
    void cmp.offsetWidth;
    cmp.classList.add("is-leaving");
    cmpTimer = setTimeout(finish, CMP_OUT_MS);
  }
  //#endregion

  // Random Event tab = Pack cards (user 2026-12-17, Figma option B "Stacked deck" in group 1397:143622): one pack per Event
  // Name of mtx/js/data/random-events.js; inside a pack = every variant of that event (1, 3 or 4 cards). Every pack opens,
  // a 1-card pack too. A variant counts as collected once it was picked on a Simulate day (collection.evv, host.seenEvent);
  // events picked before variants were tracked (collection.evt only) count their first variant.
  let packCache = null;
  function eventPacks() {
    const all = window.MTX_RANDOM_EVENTS || [];
    if (packCache?.src === all) return packCache.list;
    const list = [];
    all.forEach(ev => {
      let p = list.find(x => x.name === ev.name);
      if (!p) list.push(p = { id: "pk-" + ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: ev.name, ev, cards: [] });
      (ev.variants?.length ? ev.variants : [null]).forEach((v, k) => p.cards.push({ ev, v, k }));
    });
    packCache = { src: all, list };
    return list;
  }
  const cardMet = c => (c.v && collection.evv.includes(c.v.id))
    || (c.k === 0 && collection.evt.includes(c.ev.id) && !c.ev.variants?.some(v => collection.evv.includes(v.id)));
  const metCards = p => p.cards.filter(cardMet);
  function groupDesc(p) {
    const lv = [...new Set(p.cards.map(c => c.ev.gymLevel).filter(n => Number.isFinite(n)))];
    const lo = Math.min(...lv), hi = Math.max(...lv);
    const gym = lv.length ? (lo === hi ? `Gym level ${lo}` : `Gym level ${lo} to ${hi}`) : "";
    return [`${metCards(p).length} / ${p.cards.length} cards collected`, gym].filter(Boolean).join(" | ");
  }

  // Pack card = cover (user 2026-12-17, Figma 1407:145426): card face, the event's art (390 x 569, faded at the top and bottom),
  // collected count top right as "1/3", Event Name bottom left (Bold 36/45, up to 3 lines), type watermark. Nothing else.
  // 430 x 601 like the event card, scaled in .col-slot--pk.
  function packCollectionCard(p, i) {
    const esc = MG().esc, EC = window.MTX_EVENT_CARD, t = EC.TYPE[p.ev.type] || EC.TYPE["Trade Off"];
    const n = p.cards.length, got = metCards(p).length;
    return `<div class="col-slot col-slot--pk">
        <a class="evp focus-ring focus-ring--out${got ? "" : " is-zero"}" data-nav data-id="evt${i}" data-group="${p.id}" data-fn="openGroup"
          data-focus-hints='{"a":"Open"}' aria-label="${esc(p.name)} pack, ${esc(t.chip)}, ${got} of ${n} cards collected">
          <span class="evp__face">
            <span class="evp__art"><img src="${EC.art(p.ev, p.cards[0]?.v)}" alt="" loading="lazy"></span>
            <i class="evp__wm evc__lock-icon--${t.pool}" aria-hidden="true"></i>
            <span class="evp__count">${got}/${n}</span>
            <b class="evp__name">${esc(p.name)}</b>
          </span>
        </a></div>`;
  }

  // Collection: Q / E tabs Manager / Sponsor / Random Event, one grid at a time
  function renderCollection() {
    const host = api.$("#collectionGroups");
    if (!host) return;
    const lists = { mgr: colList("mgr"), spon: colList("spon"), evt: eventPacks() };
    const list = lists[colTab];
    host.innerHTML = list.map((c, i) => colTab === "evt" ? packCollectionCard(c, i) : collectionCard(colTab, c, i)).join("");
    host.scrollTop = 0;
    api.$$("#s-collection [data-col-tab]").forEach(t => {
      const on = t.dataset.colTab === colTab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
      if (!t.dataset.bound) { t.dataset.bound = "1"; t.addEventListener("click", () => setColTab(t.dataset.colTab)); }
    });
    const count = api.$("#colCount");
    if (count) count.innerHTML = colTab === "evt"
      ? `<b>${list.filter(p => metCards(p).length === p.cards.length).length}</b> / ${list.length} packs complete`
      : `<b>${collection[colTab].length}</b> / ${list.length} unlocked`;
    // hint bar: the Random Event tab has no Y Compare (user 2026-12-17)
    const bar = api.$("#colHints");
    const set = colTab === "evt" ? "collection.evt" : "collection";
    if (bar && bar.dataset.hints !== set) { bar.dataset.hints = set; window.MTX_UI.renderHintBars(bar.parentNode); window.MTX_UI.syncFocusHints?.(api.getFocused?.()); }
    const scr = api.$("#s-collection");
    if (scr) scr.dataset.first = `${colTab}0`;
    // scrollbar inside the grid's right edge, synced on scroll (screen just shown: lay out first)
    requestAnimationFrame(() => window.MTX_UI.bindScrollbar(host, api.$("#colScroll"), { side: "inside", gap: 4 }));
  }

  function setColTab(k) {
    if (k === colTab) return;
    colTab = k;
    api.store.set("col_tab", k);
    renderCollection();
    api.rumble(40, 0.2);
    api.setFocus(api.$(`#s-collection [data-nav][data-id="${k}0"]`));
  }

  function stepColTab(d) {
    const i = COL_TABS.findIndex(([k]) => k === colTab);
    setColTab(COL_TABS[(i + d + COL_TABS.length) % COL_TABS.length][0]);
  }

  const CARD_CORNER = `
    <svg class="ev-card__corner" viewBox="0 0 383 61" preserveAspectRatio="none" aria-hidden="true">
      <path class="ev-card__corner-dark" d="M319.9 55.85C319.56 55.87 319.26 55.87 319 55.85H319.9C323.52 55.66 331.23 53.29 339.29 44.68C348.1 35.27 371.95 10.97 382.77 0V37.63L358.42 55.85Z"/>
      <path class="ev-card__corner-band" d="M0 57H330C346 57 360 49 383 25V61H0Z"/>
    </svg>`;

  const accStyle = acc => `--acc:var(--${acc});--acc-dark:var(--${acc}-dark)`;

  // Re-rendering a slot keeps the card on the side the player flipped it to.
  function wasFlipped(slot) {
    return !!slot.querySelector(".sim-card.is-flipped");
  }

  // State and hint of a Management card: A always reads Flip
  // A Flip sits under the focused card (Figma 1082:84024); the hint bar keeps B Back / Y Collection / LS Move
  // Y (screen data-y="fn:flipCard") or A flips the focused card; "Y Flip" shows under the card only, not in the hint bar.
  // Collection has no Y shortcut any more (user 2026-12-02): move focus down to the link and press A.
  const cardStateAttrs = open => `aria-expanded="${open}" data-focus-hints='{}'`;
  const flipKey = () => `<span class="mgmt-keys" aria-hidden="true">${window.MTX_UI.hintItems("management.flip")}</span>`;

  // Management slots: hired manager / signed sponsor (mgmt-card.js faces), or the empty-slot card
  function renderManagerCard() {
    const slot = api.$("#mgrCardSlot");
    if (!slot) return;
    if (!currentManager) {
      slot.innerHTML = `
        <a class="sim-card sim-card--vacant focus-ring focus-ring--out" data-nav data-id="mgrVacant" data-figma="112:354 Group 1244834396">${MG().vacant("mgr")}</a>`;
      return;
    }
    const m = currentManager, flipped = wasFlipped(slot);
    slot.innerHTML = `
        <a class="sim-card focus-ring focus-ring--out${flipped ? " is-flipped" : ""}" data-nav data-id="mgr" data-fn="flipCard" ${cardStateAttrs(flipped)}
          data-figma="1047:84542 Manager card" aria-label="${MG().esc(m.name)}, ${MG().esc(m.role)}">${MG().faces(m)}${flipKey()}</a>`;
  }

  function renderSponsorCard() {
    const slot = api.$("#sponCardSlot");
    if (!slot) return;
    if (!currentSponsor) {
      slot.innerHTML = `
        <a class="sim-card sim-card--vacant focus-ring focus-ring--out" data-nav data-id="sponVacant" data-figma="112:360 Group 1244833245">${MG().vacant("spon")}</a>`;
      return;
    }
    const sp = currentSponsor, flipped = wasFlipped(slot);
    slot.innerHTML = `
        <a class="sim-card focus-ring focus-ring--out${flipped ? " is-flipped" : ""}" data-nav data-id="spon" data-fn="flipCard" ${cardStateAttrs(flipped)}
          data-figma="1047:84542 Sponsor card" aria-label="${MG().esc(sp.name)}, Tier ${sp.tier}">${MG().faces(sp, sponsorOpts())}${flipKey()}</a>`;
  }

  // Manager / Sponsor encounter data for the Choose page (offer-page.js calculates the cards from it):
  // 3 offers, not the one hired / signed now, sheet requirements checked against the player's E / S / R level,
  // simulated days and cash (gym level and fanbase are not in the prototype yet, so they pass)
  function encounter(type) {
    const p = window.MTX_PLAYER?.get?.() || {};
    const cur = type === "manager" ? currentManager : currentSponsor;
    return {
      count: 3,
      exclude: cur ? [cur.id] : [],
      player: { e: p.e?.level, s: p.s?.level, r: p.r?.level, days: simDayCount, money: p.cash }
    };
  }

  function runSimulateDay() {
    if (isSimulatingDay) return;
    if (blockedByFind()) return;
    const overlay = api.$("#simulateDayOverlay");
    if (!overlay) return;
    isSimulatingDay = true;

    const animDays = api.$("#simAnimDays");
    const animMonth = api.$("#simAnimMonth");
    const animFit = api.$("#simAnimFitness");
    const animFitVal = api.$("#simAnimFitnessVal");
    const animFitBadge = api.$("#simAnimFitBadge");
    const animFitDim = api.$("#simAnimFitDim");
    const animFitMark = api.$("#simAnimFitMark");

    if (animMonth) animMonth.textContent = MONTHS[simDate.getMonth()].toUpperCase();
    if (animFitVal) animFitVal.textContent = fitness;
    const currentV = Math.min(1, fitness / 61).toFixed(3);
    if (animFit) animFit.style.setProperty("--v", currentV);
    if (animFitDim) animFitDim.style.left = `calc(${currentV} * 100%)`;
    if (animFitMark) animFitMark.style.left = `calc(${currentV} * 100%)`;

    let html = "";
    for (let i = -3; i <= 5; i++) {
      const d = new Date(simDate);
      d.setDate(simDate.getDate() + i);
      const isToday = i === 0;
      const isPast = i < 0;
      html += buildSimOverlayDayHtml(d, isPast, isToday);
    }
    if (animDays) {
      animDays.style.transition = "none";
      animDays.style.transform = "translateX(0px)";
      animDays.innerHTML = html;
    }

    overlay.style.display = "flex";
    overlay.style.opacity = "1";
    overlay.style.transition = "";
    api.rumble(60, 0.25);

    setTimeout(() => {
      const currentTodayEl = animDays?.children?.[3];
      if (currentTodayEl) {
        const scratch = currentTodayEl.querySelector(".sim-day__scratch");
        if (scratch) {
          scratch.classList.add("is-stamping");
        }
        currentTodayEl.classList.remove("is-today");
        currentTodayEl.classList.add("is-past");
        api.rumble(90, 0.4);
      }
    }, 450);

    setTimeout(() => {
      if (animDays) {
        animDays.style.transition = "transform 0.72s cubic-bezier(0.22, 0.9, 0.28, 1)";
        animDays.style.transform = "translateX(-161px)";
      }

      setTimeout(() => {
        const nextTodayEl = animDays?.children?.[4];
        if (nextTodayEl) {
          nextTodayEl.classList.add("is-today", "is-igniting");
        }

        const newFit = Math.min(60, fitness + 5);
        if (animFitVal) animFitVal.textContent = newFit;
        const newV = Math.min(1, newFit / 61).toFixed(3);
        if (animFit) animFit.style.setProperty("--v", newV);
        if (animFitDim) animFitDim.style.left = `calc(${newV} * 100%)`;
        if (animFitMark) animFitMark.style.left = `calc(${newV} * 100%)`;
        if (animFitBadge) {
          animFitBadge.classList.remove("is-pulsing");
          void animFitBadge.offsetWidth;
          animFitBadge.classList.add("is-pulsing");
        }
        api.rumble(60, 0.3);
      }, 350);
    }, 850);

    setTimeout(() => {
      overlay.style.transition = "opacity 0.35s ease";
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.style.display = "none";
        overlay.style.opacity = "1";
        overlay.style.transition = "";
        isSimulatingDay = false;

        simDate.setDate(simDate.getDate() + 1);
        api.store.set("simDate", simDate.toISOString());
        // challenges done (ready, or met for any other reason): the card is kept and the benefits turn Active now,
        // also when only 1 deadline day was left (user 2026-12-22)
        if (currentSponsor && sponsorStage !== "active" && (sponsorStage === "ready" || challengesDone(currentSponsor))) {
          sponsorStage = "active";
          sponsorDaysLeft = currentSponsor.days;
          sponsorDeadlineLeft = 0;
          saveSponsorStage();
          api.toast(`${currentSponsor.name}: sponsor benefits active for ${currentSponsor.days} days`);
          api.log(`Sponsor benefits active: ${currentSponsor.name}`, "action");
          api.rumble(120, .45);
        } else if (currentSponsor && sponsorStage === "deadline") {
          sponsorDeadlineLeft = Math.max(0, sponsorDeadlineLeft - 1);
          saveSponsorStage();
          if (sponsorDeadlineLeft === 0) expireSponsor(true, true);
        } else if (currentSponsor) {
          sponsorDaysLeft = Math.max(0, sponsorDaysLeft - 1);
          saveSponsorStage();
          if (sponsorDaysLeft === 0) expireSponsor(true);
        }
        fitness = Math.min(60, fitness + 5);
        api.store.set("fitness", fitness);

        renderFitness();
        renderCalendar();
        renderCards();

        const dateStr = `${DAYS_SHORT[simDate.getDay()]}, ${MONTHS[simDate.getMonth()].slice(0, 3)} ${simDate.getDate()}`;
        api.toast(`Day simulated ${dateStr}`);
        api.log(`Simulate day: ${dateStr} Fitness ${fitness}`, "action");

        events.advance();
      }, 350);
    }, 2050);
  }

  // what a popup choice does to the career; sim-events.js calls these
  function createEvents() {
    return window.MTX_SIM_EVENTS.create(api, {
      getSimDayCount: () => simDayCount,
      nextDay(min) {
        simDayCount = Math.max(min, simDayCount + 1);
        api.store.set("simDayCount", simDayCount.toString());
      },
      hasSponsor: () => !!currentSponsor,
      hasManager: () => !!currentManager,
      currentManagerName: () => currentManager?.name || "",
      currentManagerId: () => currentManager?.id || "",
      sponsorNote: () => `<b>${currentSponsor.name}</b>, ${sponsorStage === "ready" ? "active after 1 Simulate Day" : sponsorStage === "deadline" ? `deadline in ${sponsorDeadlineLeft} days` : `${sponsorDaysLeft} days left`}`,
      hireManager(id) {
        const mgr = MG().manager(id);
        if (!mgr) return null;
        currentManager = mgr;
        unlockCard("mgr", mgr.id);
        managerHiredDate = new Date(simDate);
        api.store.set("mtx_personal_manager", id);
        api.store.set("managerHiredDate", managerHiredDate.toISOString());
        renderCards();
        return mgr;
      },
      signSponsor(id) {
        const spon = sponFromKey(id);
        if (!spon) return null;
        const previous = currentSponsor;
        signSponsor(spon);
        renderCards();
        return { spon, previous };
      },
      seenEvent(id, variantId) {
        unlockCard("evt", id);
        if (variantId) unlockCard("evv", variantId);
        renderCollectionCard();
      },
      seenScenario(id) {
        unlockCard("scn", id);
        renderCollectionCard();
      },
      // back face of an offer card in the popup (same details as the Management / Collection backs)
      // Choose page encounter data (offer-page.js)
      encounter
    });
  }

  //#region [Dev tools: Manager / Sponsor cards]
  // Inspect tab > "Manager / Sponsor cards": sponsor Active / Inactive toggle, and spawn any card from the sheet data
  // (hire / sign now, unlock in the Collection, open the offer popup).
  function devMgmtKind() { return api.$("#devMgmtKind")?.value || "mgr"; }
  function devMgmtPicked() {
    const id = api.$("#devMgmtCard")?.value;
    if (devMgmtKind() === "mgr") return MG().manager(id);
    return MG().contract(id, +api.$("#devMgmtTier").value || 1, +api.$("#devMgmtLevel").value || 0);
  }
  function fillDevMgmt(keepCard) {
    const kind = devMgmtKind(), cardSel = api.$("#devMgmtCard"), tierSel = api.$("#devMgmtTier"), lvSel = api.$("#devMgmtLevel");
    if (!cardSel) return;
    const opt = (v, t) => `<option value="${v}">${MG().esc(t)}</option>`;
    if (!keepCard) {
      cardSel.innerHTML = kind === "mgr"
        ? MG().managers().map(m => opt(m.id, `${m.name} | ${MG().TRACK_LETTER[m.track]} | T${m.tier}${m.special ? "X" : ""} ${m.role}`)).join("")
        : MG().sponsorIds().map(id => { const c = MG().contract(id, 1, 0); return opt(id, `${c.name} | ${MG().TRACK_LETTER[c.track]} | ${c.focus}`); }).join("");
    }
    // manager tier comes from the sheet; sponsor = any tier 1-5, level = contract level inside that tier
    const prevTier = +tierSel.value || 1, prevLv = lvSel.value;
    const tier = kind === "mgr" ? MG().manager(cardSel.value).tier : prevTier;
    tierSel.disabled = lvSel.disabled = kind === "mgr";
    tierSel.innerHTML = [1, 2, 3, 4, 5].map(t => opt(t, `${t} ${MG().TIER_NAME[t]}`)).join("");
    tierSel.value = tier;
    if (kind === "mgr") lvSel.innerHTML = opt(0, "-");
    else {
      const T = window.MTX_MGMT_DATA.sponsors.find(x => x.id === cardSel.value).tiers.find(t => t.tier === tier);
      lvSel.innerHTML = T.levels.map((l, i) => opt(i, `Lv ${l[0]} | ${l[2]} quests`)).join("");
      if (keepCard && prevLv && +prevLv < T.levels.length) lvSel.value = prevLv;
    }
    api.$("#devMgmtSet").textContent = kind === "mgr" ? "Hire" : "Sign";
    renderDevMgmtNow();
  }
  function renderDevMgmtNow() {
    const now = api?.$("#devMgmtNow"), btn = api?.$("#devSponToggle");
    if (!now || !btn) return;
    const m = currentManager, sp = currentSponsor;
    now.textContent = `Manager: ${m ? `${m.name} (${MG().TRACK_LETTER[m.track]}, T${m.tier})` : "none"} | Sponsor: ${sp ? `${sp.name} (T${sp.tier} Lv ${sp.level}, ${sponsorStage === "ready" ? "Ready, Active after 1 Simulate Day" : sponsorStage === "deadline" ? "Inactive" : "Active"})` : "none"}`;
    btn.disabled = !sp;
    btn.textContent = !sp ? "Sponsor: none signed" : sponsorStage !== "active" ? "Sponsor: set Active" : "Sponsor: set Inactive";
  }
  function refreshCardsAll() {
    renderCards();
    if (api.$("#s-collection")?.classList.contains("is-active")) renderCollection();
  }
  function toggleSponsorStage() {
    if (!currentSponsor) { api.toast("No sponsor signed"); return; }
    if (sponsorStage !== "active") {
      sponsorStage = "active";
      sponsorDaysLeft = currentSponsor.days;
    } else {
      sponsorStage = "deadline";
      sponsorDeadlineLeft = currentSponsor.deadline;
      sponsorProgress = {};
    }
    saveSponsorStage();
    refreshCardsAll();
    api.toast(`Dev: ${currentSponsor.name} is now ${sponsorStage === "deadline" ? "Inactive" : "Active"}`);
  }
  function bindDevMgmt() {
    if (!api.$("#devMgmt")) return;
    api.$("#devMgmtKind").addEventListener("change", () => fillDevMgmt(false));
    api.$("#devMgmtCard").addEventListener("change", () => fillDevMgmt(true));
    api.$("#devMgmtTier").addEventListener("change", () => fillDevMgmt(true));
    api.$("#devSponToggle").addEventListener("click", toggleSponsorStage);
    api.$("#devMgmtSet").addEventListener("click", () => {
      const c = devMgmtPicked();
      if (!c) return;
      if (c.kind === "mgr") {
        currentManager = c;
        unlockCard("mgr", c.id);
        managerHiredDate = new Date(simDate);
        api.store.set("mtx_personal_manager", c.id);
        api.store.set("managerHiredDate", managerHiredDate.toISOString());
      } else signSponsor(c);
      refreshCardsAll();
      api.toast(`Dev: ${c.kind === "mgr" ? "hired" : "signed"} ${c.name} (Tier ${c.tier})`);
    });
    api.$("#devMgmtUnlock").addEventListener("click", () => {
      const c = devMgmtPicked();
      if (!c) return;
      unlockCard(c.kind, c.id);
      if (c.kind === "spon") { collection.sponCt[c.id] = sponKey(c); api.store.set("mtx_collection", JSON.stringify(collection)); }
      refreshCardsAll();
      api.toast(`Dev: ${c.name} unlocked in the Collection`);
    });
    api.$("#devMgmtUnlockAll").addEventListener("click", () => {
      collection.mgr = MG().managers().map(m => m.id);
      collection.spon = MG().sponsorIds().slice();
      api.store.set("mtx_collection", JSON.stringify(collection));
      refreshCardsAll();
      api.toast("Dev: all managers and sponsors unlocked");
    });
    api.$("#devMgmtClear").addEventListener("click", () => {
      if (devMgmtKind() === "mgr") { currentManager = null; api.store.set("mtx_personal_manager", ""); }
      else expireSponsor(false);
      refreshCardsAll();
    });
    api.$("#devMgmtOffer").addEventListener("click", () => events.open(devMgmtKind() === "mgr" ? "manager" : "sponsor"));
    api.$("#devMgmtOfferEmpty").addEventListener("click", () => events.open(devMgmtKind() === "mgr" ? "manager" : "sponsor", null));
    fillDevMgmt(false);
    bindDevEncounter();
  }
  //#endregion

  //#region [Dev tools: Random encounter]
  // Inspect tab > "Random encounter": every encounter a Simulate day can roll (sim-events.js rollType), opened at once
  // with freshly rolled content on each press. Random = the real day roll (day 1 / day 2 always give the manager /
  // sponsor offer, a normal training day moves the calendar on).
  const ENC_NAME = { manager: "Manager offer", sponsor: "Sponsor offer", interview: "Interview", social: "Random event",
    post: "Social mention", normal: "Normal training day" };
  function bindDevEncounter() {
    const last = api.$("#devEncLast");
    if (!last) return;
    const show = (type, how) => {
      const name = ENC_NAME[type || "normal"];
      if (last) last.textContent = `Last: ${name}${how ? ` (${how})` : ""}`;
      api.log(`Dev: encounter -> ${name}${how ? ` (${how})` : ""}`, "action");
    };
    api.$("#devEncRandom").addEventListener("click", () => { events.close(); show(events.advance(), "rolled"); });
    api.$("#devEncOffer").addEventListener("click", () => { events.close(); show(events.rollOffer(), "offer roll"); });
    api.$$("#devEncounter [data-enc]").forEach(b => b.addEventListener("click", () => {
      const type = b.dataset.enc;
      events.force(type);   // Random event = the generator (random-event-gen.js); its forced cases are bound in sim-events.js
      show(type, "");
    }));
  }
  //#endregion

  function bindEvents() {
    events.bind();

    api.$$(".main__sim-btn, #s-career .simulate-btn").forEach(btn => {
      btn.addEventListener("mousedown", e => {
        if (e.button === 0) startSimulateHold(btn, "mouse");
      });
      btn.addEventListener("mouseup", () => cancelSimulateHold());
      btn.addEventListener("mouseleave", () => cancelSimulateHold());
      btn.addEventListener("touchstart", () => startSimulateHold(btn, "touch"), { passive: true });
      btn.addEventListener("touchend", () => cancelSimulateHold());
    });

    // Mouse hover moves the focus: #s-management is data-pointer="hover" (components/pointer-input.js), which skips it while isModalOpen().

    api.$("#resetCareerBtn")?.addEventListener("click", () => resetCareer());
    bindDevMgmt();
    api.$("#resetAllStorageBtn")?.addEventListener("click", () => {
      localStorage.clear();
      location.reload();
    });
    api.$("#resetAllDesignBtn")?.addEventListener("click", () => {
      api.store.set("layout_overrides", "{}");
      api.store.set("prototype_wires", "{}");
      api.store.set("layout_groups", "[]");
      location.reload();
    });
  }
  //#endregion

  const screenModule = {
    bindApi,
    init,
    enter,
    renderFitness,
    renderCards,
    simulateDay,
    runSimulateDay,
    startSimulateHold,
    cancelSimulateHold,
    finishSimulateHold,
    handleNav,
    handleConfirm,
    handleCancel,
    handleAux,
    isModalOpen,
    isEventPageOpen,
    isSelectHoldReady,
    startSelectHold,
    cancelSelectHold,
    cancelDeclineHold,
    resetCareer,
    getFitness,
    getSimDate,
    getSponsorDaysLeft,
    isSponsorActive,
    recordFight,
    // dev / testing: open one simulate-day popup directly (manager | sponsor | interview | social | post)
    openEvent: (type, encounter) => events.open(type, encounter),
    getSimDayCount,
    actions: {
      flipCard(el) {
        const card = el && el.classList.contains("sim-card") ? el : api.getFocused();
        if (!card || !card.classList.contains("sim-card") || !card.querySelector(".sim-card__face--back")) {
          api.toast("Select the manager or sponsor card");
          return;
        }
        const open = card.classList.toggle("is-flipped");
        if (card.hasAttribute("aria-expanded")) card.setAttribute("aria-expanded", open);
        api.rumble(60, 0.25);
      },
      holdSimulateDay(el) {
        startSimulateHold(el, "action");
      },
      simulateDay
    }
  };

  // card style changed in Dev Tools: redraw the Random Event tab if it is on screen

  window.MTX_SCREENS.collection = {
    enter() { if (overlay) closeOverlay(true); renderCollection(); },
    // the grid scrolls (Random Event has 21 cards): keep the focused card in view
    focus(el) { if (!window.MTX_POINTER?.isHoverPick?.()) el?.closest?.("#collectionGroups") && el.scrollIntoView({ block: "nearest" }); },
    actions: Object.assign({}, screenModule.actions, { colPrevTab: () => stepColTab(-1), colNextTab: () => stepColTab(1), compareCard, openGroup })
  };
  window.MTX_SCREENS.simulation = screenModule;
  window.MTX_SCREENS.management = screenModule;
})();
