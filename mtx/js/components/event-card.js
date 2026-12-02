/* Event Card = Figma COMPONENT_SET "Event Card" 1109:113474 (Type = All Negative | All Positive | Trade Off | Appear Random |
   Manager Special), 430 x 601. One renderer for every Random Event hand (sim-events.js).
     MTX_EVENT_CARD.html(ev, variant, attrs) -> card markup (variant = the outcome shown; Appear Random = the rolled one)
     MTX_EVENT_CARD.pickVariant(ev, rng)   -> one variant by Variant Weight
     MTX_EVENT_CARD.stats(variant)         -> [{ k, v, good }] as the card shows them
   Parts (Figma px): photo 430x305 (per-type art, mtx/assets/img/events/random-event/type/<pool>.webp), title row at 24,318
   (type chip + event title in the type colour), quote at 24,349, stats rows of 3 (118 wide, 14 gap) from the bottom (24, 27).
   CSS: screens.css block "Event Card (event-card.js)". */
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
  const art = ev => `${ART}${(TYPE[ev?.type] || TYPE["Trade Off"]).pool}.webp`;

  function html(ev, variant, attrs = "") {
    const t = TYPE[ev.type] || TYPE["Trade Off"];
    const v = variant || ev.variants?.[0];
    const quote = (v?.quote || ev.description || "").replace(/"([^"]*)"/g, "“$1”");
    const list = stats(v);
    const rows = [];
    for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
    return `<div class="evc focus-ring" tabindex="0" style="--evc-acc:${t.color}" data-type="${esc(ev.type)}" data-rows="${rows.length}" ${attrs}>
        <div class="evc__img"><img src="${art(ev)}" alt=""></div>
        <div class="evc__text">
          <div class="evc__head"><span class="evc__chip">${esc(t.chip)}</span><b class="evc__title">${esc(ev.name)}</b></div>
          <p class="evc__quote">${esc(quote)}</p>
        </div>
        <div class="evc__stats">${rows.map(r => `<div class="evc__row">${r.map(s =>
          `<div class="evc__stat"><span class="evc__k">${esc(s.k)}</span><span class="evc__v evc__v--${s.good ? "pos" : "neg"}">${esc(s.v)}</span></div>`).join("")}</div>`).join("")}</div>
      </div>`;
  }

  window.MTX_EVENT_CARD = { html, art, pickVariant, stats, TYPE };
})();
