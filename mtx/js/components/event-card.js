/* Random Event card, Silver Flip (the only style, user 2026-12-04), 430 x 601. One renderer for every Random Event hand
   (sim-events.js), the day result (sim-result.js) and the Collection (screen-manager.js).
     MTX_EVENT_CARD.html(ev, variant, attrs) -> card markup (variant = the outcome shown; Appear Random = the rolled one)
     MTX_EVENT_CARD.locked(ev, attrs)        -> Collection placeholder for a card not collected yet (type icon + "???")
     MTX_EVENT_CARD.pickVariant(ev, rng)   -> one variant by Variant Weight
     MTX_EVENT_CARD.stats(variant)         -> [{ k, v, good }] as the card shows them
   Art per type: mtx/assets/img/events/random-event/type/<pool>.webp. CSS: screens.css "Event Card" blocks (.evc--flip). */
(function () {
  const TYPE = {
    "All Negative": { pool: "an", chip: "Negative", color: "#ff6078" },
    "All Positive": { pool: "ap", chip: "Positive", color: "#3fd28b" },
    "Trade Off": { pool: "to", chip: "Trade Off", color: "#ffc94a" },
    "Appear Random": { pool: "ar", chip: "Appear Random", color: "#b583ff" },
    "Manager Special Event": { pool: "ms", chip: "Manager Special", color: "#4fb3ff" }
  };
  const ART = "mtx/assets/img/events/random-event/type/";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Figma labels: "EXP Gain" -> "EXP", "Match Fitness Cost" -> "Fitness Cost"; continuous value "4 DAYS +3%"
  const shortLabel = l => String(l || "").replace(/\s+Gain$/i, "").replace(/^Match Fitness/i, "Fitness");
  function stat(x) {
    if (x.kind === "text") return { k: "Effect", v: x.text, good: !!x.good };
    const unit = x.unit === "%" ? "%" : x.unit === "Days" ? " days" : "";
    const num = (x.value > 0 ? "+" : x.value < 0 ? "-" : "") + Math.abs(x.value).toLocaleString("en-US") + unit;
    const good = x.good != null ? !!x.good : x.value >= 0;
    return x.days ? { k: shortLabel(x.label), v: `${x.days} days ${num}`, good } : { k: x.label, v: num, good };
  }
  const stats = v => [...(v?.instant || []), ...(v?.continuous || [])].map(stat);

  function pickVariant(ev, rng = Math.random) {
    const list = ev?.variants || [];
    if (list.length < 2) return list[0] || null;
    const w = x => (x.variantWeight > 0 ? x.variantWeight : 1);
    let r = rng() * list.reduce((s, x) => s + w(x), 0);
    for (const x of list) { r -= w(x); if (r < 0) return x; }
    return list[list.length - 1];
  }

  // the card's picture (per type for now); also the Random Event page background (sim-events.js setHandArt)
  // own art per event (user 2026-12-17): MTX_Random_Events PNGs, label band cut off, 1536 x 768 WebP in
  // 2026-12-18: 168 events replaced by the MTX_Event_Cards portraits (cream frame + label cut, 600 x 738 WebP q70);
  //   the rest keep the 1536 x 768 art until their new card arrives (object-fit cover handles both).
  // assets/img/events/random-event/art/<id>.webp; an event with several variants has one picture per variant, <id>-<n>.webp.
  // Falls back to the type picture.
  const OWN = "mtx/assets/img/events/random-event/art/";
  const ART_V = "?v=347";   // 2026-12-22: all 347 cards from MTX_Event_Cards; bump when the art changes so browsers drop the cached old art
  const typeArt = ev => `${ART}${(TYPE[ev?.type] || TYPE["Trade Off"]).pool}.webp`;
  function art(ev, v) {
    if (!ev?.id) return typeArt(ev);
    const list = ev.variants || [];
    if (list.length < 2) return `${OWN}${ev.id}.webp${ART_V}`;
    const i = Math.max(0, list.indexOf(v || list[0]));
    return `${OWN}${ev.id}-${i + 1}.webp${ART_V}`;
  }

  // ---- One card style only (user 2026-12-04): Silver Flip. Front = Figma mockups "Mockup - Random Event - Front - <Type>"
  // 1171:115356 / 115388 / 115420 / 115452 / 115484 (never expands), back = "Random Event Card Silver Foil Scratch/Back"
  // 1164:113016 (Instant / Over N days list with row rules). Both faces carry the "Track Background" group (1173:116713,
  // baked into event-card-silver-face-track.webp). Y or a right click flips the card; "Y Flip" sits under the focused card.
  // The old Original / Stats B / Silver styles and the Dev Tools style picker are gone.
  try { localStorage.removeItem("mtx.re.cardStyle"); } catch (e) {}
  const fmt = x => (x.value > 0 ? "+" : x.value < 0 ? "-" : "") + Math.abs(x.value).toLocaleString("en-US") + (x.unit === "%" ? "%" : x.unit === "Days" ? " days" : "");
  const good = x => (x.good != null ? !!x.good : x.value >= 0);
  const nameOf = x => (x.kind === "text" ? x.text : x.label);
  function flipCard(ev, v, attrs) {
    const t = TYPE[ev.type] || TYPE["Trade Off"];
    const quote = (v?.quote || ev.description || "").replace(/"([^"]*)"/g, "\u201C$1\u201D");
    const inst = v?.instant || [], cont = v?.continuous || [], all = [...inst, ...cont];
    const uniq = a => [...new Set(a)];
    const gains = uniq(all.filter(good).map(nameOf)), losses = uniq(all.filter(x => !good(x)).map(nameOf));
    const val = x => x.kind === "text" ? "" : fmt(x);
    const li = (k, x) => `<div class="evc__li"><span class="evc__lk">${esc(k)}</span><span class="evc__lv evc__lv--${good(x) ? "pos" : "neg"}">${esc(val(x))}</span></div>`;
    function groups() {
      const g = [];
      if (inst.length) g.push(["Instant", inst]);
      for (const d of uniq(cont.map(x => x.days || 0))) g.push([d ? `Over ${d} days` : "Over time", cont.filter(x => (x.days || 0) === d)]);
      return g;
    }
    const sumHtml = () => [gains.length ? `<p class="evc__sumrow evc__sumrow--pos">${esc(gains.join(", "))}</p>` : "",
      losses.length ? `<p class="evc__sumrow evc__sumrow--neg">${esc(losses.join(", "))}</p>` : ""].join("");
    // back list = Figma Back "Group 1244834769": uppercase section titles, 33 px rows with a 1 px #454545 rule
    const back = groups().map(([h, rows]) => `<div class="evc__grp"><p class="evc__gh">${esc(h)}</p>${rows.map(x => li(nameOf(x), x)).join("")}</div>`).join("");
    return `<div class="evc evc--flip focus-ring" tabindex="0" style="--evc-acc:${t.color}" data-type="${esc(ev.type)}" data-rows="${all.length}" ${attrs}>
        <div class="evc__flipper">
          <div class="evc__face evc--silver">
            <div class="evc__img"><img src="${art(ev, v)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${typeArt(ev)}'"></div>
            <i class="evc__wm evc__lock-icon--${t.pool}" aria-hidden="true"></i>
            <div class="evc__text"><div class="evc__titlerow"><b class="evc__title" aria-label="${esc(t.chip)}: ${esc(ev.name)}">${esc(ev.name)}</b></div><p class="evc__quote">${esc(quote)}</p></div>
            <div class="evc__sum">${sumHtml()}</div>
          </div>
          <div class="evc__face evc__face--back evc--silver" aria-hidden="true"><i class="evc__wm evc__lock-icon--${t.pool}" aria-hidden="true"></i><div class="evc__list">${back}</div></div>
        </div>
        <span class="mgmt-keys evc__keys" aria-hidden="true">${window.MTX_UI?.hintItems?.("management.flip") || ""}</span>
      </div>`;
  }
  // a card not collected / met yet (Collection list and group): same placeholder as a locked manager / sponsor (dark face,
  // icon, "???"); the icon is the card TYPE (Figma "Random Event" icons 1170:115355, assets/svg/event-type/<pool>.svg); no art, no name
  function locked(ev, attrs = "") {
    const t = TYPE[ev.type] || TYPE["Trade Off"];
    return `<div class="evc evc--flip evc--locked focus-ring" tabindex="0" data-type="${esc(ev.type)}" data-rows="0" aria-label="${esc(t.chip)} card, not collected yet" ${attrs}>
        <div class="col-lock evc__lock"><i class="evc__lock-icon evc__lock-icon--${t.pool}" aria-hidden="true"></i>
          <p class="col-lock__name">???</p></div>
      </div>`;
  }

  const html = (ev, variant, attrs = "") => flipCard(ev, variant || ev.variants?.[0], attrs);

  // Front title 36 px uppercase, 2 lines (Figma 1371:142883). A few names need 3 lines: those drop to 30 px (class evc__title--fit),
  // checked when a card enters the page.
  const fitIO = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { fitIO.unobserve(e.target); if (e.target.scrollHeight > e.target.clientHeight + 2) e.target.classList.add("evc__title--fit"); } });
  function fitTitles(root) {
    for (const t of root.querySelectorAll?.(".evc--flip .evc__face:not(.evc__face--back) .evc__title:not(.evc__title--fit)") || []) {
      if (!t.clientHeight) { fitIO.observe(t); continue; }   // in a hidden screen: check once it shows
      if (t.scrollHeight > t.clientHeight + 2) t.classList.add("evc__title--fit");
    }
  }
  new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) fitTitles(n.matches?.(".evc--flip") ? n.parentNode || n : n); })
    .observe(document.documentElement, { childList: true, subtree: true });

  // Silver Flip: a right click turns the card over too, anywhere it is shown (pick page, Collection); not in any hint (user 2026-12-04)
  document.addEventListener("contextmenu", e => {
    const c = e.target.closest?.(".evc--flip");
    if (!c) return;
    e.preventDefault();
    c.classList.toggle("is-flipped");
  });

  window.MTX_EVENT_CARD = { html, locked, art, pickVariant, stats, TYPE };
})();
