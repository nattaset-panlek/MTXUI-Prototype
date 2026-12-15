/* Simulate Day: Choose page for Manager / Sponsor offers (window.MTX_OFFER). Figma "Management · Offer · Manager" 1025:86991.
   Replaces the old #modalPersonalManager / #modalSponsorContract popups (hold to select / hold to decline).

   Method(data):
     MTX_OFFER.calculate(kind, encounter) -> card models (pure, no DOM). kind "mgr" | "spon".
     page.open(kind, encounter)           -> calculates, then shows the page with those cards
     page.open(kind, null)                -> the page with nothing to choose (empty state, B = continue)
   encounter (Manager / Sponsor encounter data, every field optional):
     { count: 3,                 how many cards to offer
       pool: ["MGR_1", ...],     ids to draw from (default: every manager / sponsor in MTX_MGMT_DATA)
       exclude: ["MGR_9"],       ids never offered (e.g. the one hired / signed now)
       player: { e, s, r, gym, days, fans, money },   stats checked against the sheet requirements
                                 ("ELevel >= 8"); a stat left out passes. No player = no requirement check.
       tier: 1-5, level: 0-n }   sponsor contract: fixed tier / level index (default: a random tier the player
                                 meets, level 1-3)
   Input: Move picks a card, A = Choose -> confirm dialog, Y = Flip, B = Decline (dialog); X does nothing (user 2026-12-11)
   unless a manager perk gives it a job (below).
   Manager perks (user 2026-12-15): PERKS lists buff lines that change the offer page. "Reroll" (Talungtung Sahua,
   Business Planner): Sponsor page, hold X = the selected card turns into another random sponsor offer; uses / max on the
   hint ("Reroll (Hold) 1/1"), greyed out at 0/1. Uses reset each time the page opens (= once per encounter).
   host.managerId() says who is hired.
   Hint bar: B Decline only (Y Flip lives under the cards, user 2026-12-01).
   Motion: transition in on open (after the roll), out after Choose / Decline; input is ignored while it plays out.
   Pad / keyboard: the A Choose / Y Flip keys show under the selected card. Mouse: hover picks, click opens the confirm
   dialog, right click flips (hint bar items are clickable too). */
(function () {
  const MG = () => window.MTX_MGMT;
  const UI = () => window.MTX_UI;
  const STAT = { ELevel: "e", SLevel: "s", RLevel: "r", GymLevel: "gym", "Total Simulated day": "days", Fanbase: "fans", Money: "money" };
  const OPS = { ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, "<": (a, b) => a < b, "=": (a, b) => a === b };

  // "ELevel >= 68" against player stats; unknown text or a stat the player data does not have = passes
  function meets(reqs, player) {
    if (!player) return true;
    return (reqs || []).every(t => {
      const m = /^(.*?)\s*(>=|<=|>|<|=)\s*([\d,]+)$/.exec(String(t).trim());
      if (!m) return true;
      const key = STAT[m[1].trim()];
      if (!key || player[key] == null) return true;
      return OPS[m[2]](+player[key], +m[3].replace(/,/g, ""));
    });
  }
  const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function calculate(kind, enc) {
    if (!enc || !MG()) return [];
    const count = enc.count ?? 3, exclude = new Set(enc.exclude || []);
    const D = window.MTX_MGMT_DATA || { managers: [], sponsors: [] };
    if (kind === "mgr") {
      const ids = (enc.pool || D.managers.map(m => m.id)).filter(id => !exclude.has(id));
      return shuffle(ids.map(id => MG().manager(id)).filter(m => m && meets(m.req, enc.player))).slice(0, count);
    }
    const ids = (enc.pool || D.sponsors.map(s => s.id)).filter(id => !exclude.has(id));
    const offers = ids.map(id => {
      const s = D.sponsors.find(x => x.id === id);
      if (!s) return null;
      const ok = s.tiers.filter(t => meets(t.req, enc.player));
      const T = enc.tier ? s.tiers.find(t => t.tier === +enc.tier) : ok[Math.floor(Math.random() * ok.length)];
      if (!T) return null;
      const li = enc.level ?? Math.floor(Math.random() * Math.min(3, T.levels.length));
      return MG().contract(id, T.tier, li);
    }).filter(Boolean);
    return shuffle(offers).slice(0, count);
  }

  const TEXT = {
    mgr: { title: "Personal Manager", sub: "Your manager will help shape your career. Each manager has unique bonuses and specialties.",
      empty: "No manager offers today", verb: "Hire", noun: "manager" },
    spon: { title: "Sponsor Contract", sub: "Sign sponsor contracts to earn additional bonuses. Complete the challenges to unlock the benefits.",
      empty: "No sponsor offers today", verb: "Sign", noun: "sponsor" }
  };
  const key = c => c.kind === "mgr" ? c.id : `${c.id}|${c.tier}|${c.li}`;

  // buff line ("*" rows of MTX_MGMT_DATA) -> what it unlocks on the offer page; uses = per encounter
  const PERKS = [
    { id: "reroll", kind: "spon", uses: 1, test: /reroll the sponsor proposal/i }
  ];
  function perksOf(managerId) {
    const m = (window.MTX_MGMT_DATA?.managers || []).find(x => x.id === managerId);
    const lines = (m?.buffs || []).filter(b => b[0] === "*").map(b => String(b[1]));
    return PERKS.filter(p => lines.some(t => p.test.test(t)));
  }

  /* host (screen-manager.js through sim-events.js):
       choose(kind, card)   -> hire / sign it; returns the toast text (or "" = nothing happened)
       decline(kind)        -> the offer is declined (toast + day goes on)
       replaceNote(kind)    -> "" or the line (plain text) about what the choice replaces */
  const IN_MS = 820, OUT_MS = 480;
  const animated = () => UI().motion?.enabled !== false && !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function create(api, host) {
    let kind = null, cards = [], index = 0, leaving = false, timer = 0, encounter = null;
    let reroll = null;   // { left, max } while the hired manager's perk applies to this page
    const root = () => api.$("#modalOffer");
    const slots = () => api.$$("#offerCards > .offer__slot");
    // hold A / mouse on a card to choose (user 2026-12-02): the focused card ring fills clockwise; let go or move = cancel
    let hold = null;
    const getHold = () => hold || (hold = UI().createHold({ ms: 1000, flash: "is-unlocked-flash",
      onDone: () => choose(),
      onCancel: ({ quick }) => { if (quick && kind) api.toast("Hold to choose"); } }));
    const canHold = () => !!kind && !leaving && !rrBusy && cards.length > 0;
    function startHold(source) {
      const card = slots()[index]?.querySelector(".ev-card");
      if (!canHold() || !card) return false;
      return getHold().start(card, { source });
    }
    const cancelHold = () => { hold?.cancel(); };

    // hold X = reroll the selected card (manager perk); the bar under the X hint fills while held
    let rrHold = null;
    const getRerollHold = () => rrHold || (rrHold = UI().createHold({ ms: 1000, flash: null,
      onDone: () => doReroll(),
      onCancel: ({ quick, notify }) => { if (quick && notify && kind) api.toast("Hold to reroll"); } }));
    const rerollHint = () => api.$('#offerHints .hint[data-hint-key="x"]');
    let rrBusy = false;   // the corner wipe is playing
    const canReroll = () => !!reroll && reroll.left > 0 && !!kind && !leaving && !rrBusy && cards.length > 0 && !hold?.active;
    function startReroll(source) {
      if (!canReroll()) { if (reroll && reroll.left <= 0 && kind && !leaving) api.toast("Reroll already used this encounter"); return false; }
      const el = rerollHint();
      return !!el && getRerollHold().start(el, { source });
    }
    const cancelReroll = notify => { rrHold?.cancel(notify); };
    const slotHtml = (c, i, keys) => `
        <div class="offer__slot" data-i="${i}" style="--i:${i}" data-flow-id="${key(c)}">
          <div class="ev-card ev-card--mc focus-ring" tabindex="0" aria-label="${MG().esc(c.name)}, Tier ${c.tier}">${MG().faces(key(c), { offer: true })}</div>
          <div class="offer__keys" aria-hidden="true">${keys}</div>
        </div>`;
    function renderBar() {
      const empty = !cards.length, bar = api.$("#offerHints");
      const patch = reroll && !empty ? { x: { label: `Reroll (Hold) ${reroll.left}/${reroll.max}`, off: reroll.left <= 0 } } : null;
      bar.innerHTML = UI().hintItems(empty ? "offer.empty" : "offer", { patch, after: '<i class="offer-hold" aria-hidden="true"></i>' });
      bar.dataset.hintSet = empty ? "offer.empty" : "offer";
    }
    // a new random offer for the selected slot: a sponsor not on the page (the same sponsor at another tier / level only if none is left)
    function doReroll() {
      if (!reroll || reroll.left <= 0 || leaving || !cards[index]) return;
      const cur = cards[index], onPage = cards.map(c => c.id);
      const pool = calculate(kind, { ...(encounter || {}), count: 999, exclude: [...(encounter?.exclude || []), ...onPage] });
      const next = pool[0] || calculate(kind, { ...(encounter || {}), count: 999 }).find(c => !cards.some(o => key(o) === key(c)));
      if (!next) { api.toast("No other sponsor to offer"); return; }
      reroll.left--;
      cards[index] = next;
      // the new card wipes in over the old one from the top right corner (soft diagonal edge), the old one dims away under it
      const i = index, slot = slots()[i], tmp = document.createElement("div");
      tmp.innerHTML = slotHtml(next, i, UI().hintItems("offer.card"));
      const fresh = tmp.firstElementChild;
      fresh.querySelectorAll(".sim-card__face--back").forEach(b => b.classList.add("ev-back"));
      const old = slot?.querySelector(".ev-card"), card = fresh.querySelector(".ev-card");
      if (slot && old && animated()) {
        rrBusy = true;
        slot.dataset.flowId = key(next);
        card.classList.add("is-reroll-in", "is-focused");
        old.classList.add("is-reroll-old");
        old.after(card);
        setTimeout(() => { old.remove(); card.classList.remove("is-reroll-in"); rrBusy = false; focus(i, true); }, 560);
      } else if (slot) { slot.replaceWith(fresh); focus(i, true); }
      renderBar();
      api.rumble(90, 0.35);
      api.toast(`Sponsor rerolled: ${cur.name} to ${next.name}`);
      api.log(`Reroll (manager perk): ${cur.name} T${cur.tier} to ${next.name} T${next.tier}, ${reroll.left}/${reroll.max} left`, "action");
    }

    function render() {
      const t = TEXT[kind], box = api.$("#offerCards"), empty = !cards.length;
      api.$("#offerTitle").textContent = t.title;
      api.$("#offerSub").textContent = t.sub;
      // what the choice replaces is not shown on the page (user 2026-12-02; the hold is the confirm, no dialog)
      api.$("#offerNote").hidden = true;
      api.$("#offerEmpty").hidden = !empty;
      api.$("#offerEmpty").textContent = t.empty;
      const keys = UI().hintItems("offer.card");   // data/hints.js
      box.innerHTML = cards.map((c, i) => slotHtml(c, i, keys)).join("");
      box.querySelectorAll(".sim-card__face--back").forEach(b => b.classList.add("ev-back"));
      box.dataset.count = cards.length;
      renderBar();
      focus(0, true);
    }

    function focus(i, force) {
      const list = slots();
      if (!list.length) return;
      const next = (i + list.length) % list.length;
      if (next !== index) { cancelHold(); cancelReroll(false); }
      index = next;
      list.forEach((s, k) => {
        s.classList.toggle("is-focused", k === index);
        s.querySelector(".ev-card").classList.toggle("is-focused", k === index);
      });
    }

    function open(k, enc) {
      kind = k === "manager" ? "mgr" : k === "sponsor" ? "spon" : k;
      encounter = enc;
      cards = calculate(kind, enc);
      // manager perk: fresh uses every encounter (= every time the page opens)
      const perk = perksOf(host.managerId?.()).find(p => p.id === "reroll" && p.kind === kind);
      reroll = perk ? { left: perk.uses, max: perk.uses } : null;
      clearTimeout(timer);
      leaving = false;
      render();
      const el = root();
      el.classList.remove("is-leaving", "is-chosen", "is-entering");
      el.style.display = "flex";
      if (animated()) { void el.offsetWidth; el.classList.add("is-entering"); timer = setTimeout(() => el.classList.remove("is-entering"), IN_MS); }
      api.rumble(60, 0.25);
      api.log(`Offer page (${TEXT[kind].noun}): ${cards.length ? cards.map(c => `${c.name} T${c.tier}`).join(", ") : "nothing to choose"}`, "action");
    }
    function close() {
      if (!kind) return;
      cancelHold();
      cancelReroll(false);
      clearTimeout(timer);
      const el = root();
      el.style.display = "none";
      el.classList.remove("is-entering", "is-leaving", "is-chosen");
      kind = null; cards = []; index = 0; leaving = false; encounter = null; reroll = null;
    }
    // transition out, then close and hand over; input is ignored until then
    function leave(chosen, then) {
      if (leaving || !kind) return;
      const k = kind;
      const done = () => { close(); then(k); };
      if (!animated()) { done(); return; }
      leaving = true;
      cancelReroll(false);
      clearTimeout(timer);
      const el = root();
      el.classList.remove("is-entering");
      el.classList.toggle("is-chosen", chosen);
      void el.offsetWidth;
      el.classList.add("is-leaving");
      timer = setTimeout(done, OUT_MS);
    }

    function flip() {
      if (leaving) return false;
      const card = slots()[index]?.querySelector(".ev-card");
      if (!card) return false;
      card.classList.toggle("is-flipped");
      card.classList.remove("is-flipping");
      void card.offsetWidth;
      card.classList.add("is-flipping");
      api.rumble(50, 0.2);
      return true;
    }

    // the hold finished: choose the focused card (no confirm dialog any more, the hold is the confirm)
    function choose() {
      const c = cards[index];
      if (!c || leaving) return;
      leave(true, k => host.choose(k, c));
    }
    function askDecline() {
      if (leaving) return;
      if (!cards.length) { leave(false, k => host.decline(k, true)); return; }
      UI().dialog.open({
        title: "Decline this offer?",
        body: `Going back counts as declining the ${TEXT[kind].noun} offer.`,
        primary: "Decline", secondary: "Cancel",
        onPrimary: () => leave(false, k => host.decline(k, false))
      });
    }

    const handleNav = dir => { if (leaving) return true; const d = { left: -1, right: 1 }[dir]; if (d) { focus(index + d); api.rumble(30, 0.15); } return true; };
    const handleConfirm = () => { if (leaving) return true; if (cards.length) { if (!hold?.active) api.toast("Hold to choose"); } else askDecline(); return true; };
    const handleCancel = () => { cancelHold(); askDecline(); return true; };
    const handleAux = (btn, source) => { if (leaving) return true; if (btn === "y") flip(); if (btn === "x" && reroll) startReroll(source); return true; };

    function bind() {
      const box = api.$("#offerCards");
      if (!box) return;
      // mouse: hover picks the card (no scroll), click asks, right click flips
      box.addEventListener("mouseover", e => {
        const s = e.target.closest(".offer__slot");
        if (s && kind && !leaving && document.body.classList.contains("input-mouse")) focus(+s.dataset.i);
      });
      // press and hold a card to choose it; let go / leave the card = cancel
      const press = e => {
        const s = e.target.closest(".offer__slot");
        if (!s || !kind || leaving) return;
        focus(+s.dataset.i);
        startHold(e.type === "touchstart" ? "touch" : "mouse");
      };
      box.addEventListener("mousedown", e => { if (e.button === 0) press(e); });
      box.addEventListener("touchstart", press, { passive: true });
      ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach(ev => box.addEventListener(ev, cancelHold));
      box.addEventListener("contextmenu", e => {
        const s = e.target.closest(".offer__slot");
        if (!s || !kind || leaving) return;
        e.preventDefault();
        focus(+s.dataset.i);
        flip();
      });
    }

    return { open, close, bind, flip, isOpen: () => !!kind, kind: () => kind, cards: () => cards.slice(),
      handleNav, handleConfirm, handleCancel, handleAux, canHold, startHold, cancelHold,
      cancelReroll, rerollState: () => reroll && { ...reroll } };
  }

  window.MTX_OFFER = { calculate, meets, create };
})();
