/* Management cards: ONE renderer for every Manager / Sponsor card (window.MTX_MGMT).
   Figma "Management Cards - Mockups" 1047:84542 (page Prototype): rows Manager Front / Back, Sponsor Inactive Front / Back,
   Sponsor Active Front / Back x Tier 1-5. Card 383x544. Parts: Track Badge 1047:83490, Tier Tag 1047:83517.
   Data: window.MTX_MGMT_DATA (mtx/js/data/mgmt-cards.js, built from card-prototype/data by tools/build-mgmt-cards.mjs).

   Models (made here, used by screen-manager.js and sim-events.js):
     manager(id)                 -> { kind:"mgr", id, name, role, track, tier, desc, photo, placeholder, benefits, conditions, ... }
     contract(id, tier, li)      -> { kind:"spon", id, name, track, tier, level, days, deadline, benefits, challenges, logo, ... }
       benefits / conditions rows = [label, value, neg, unique]   challenges = [name, target, chIndex]
   Render (x = a card ID like "MGR_93" / "SPN_13|3|0", or a model):
     card(x, opts)      -> the whole card: .sim-card host + front + back (.is-flipped shows the back)
     front(x, opts) / back(x, opts) -> one face
     faces(x, opts)  -> front + back face html (class sim-card__face, so a .sim-card host flips them in 3D;
                           an .ev-card host (offer popups) shows the back with .ev-back)
       opts.state    "inactive" | "active"   (sponsor; default inactive)
       opts.progress { chIndex: value } -> challenge rows read "v/target" (default: "0/target" when opts.offer, else target only)
       opts.left     days left shown on the Days Chip / contract rows (live sponsor)
     vacant(kind) / locked(card) -> one front face for an empty slot / a Collection card not unlocked yet */
(function () {
  const D = () => window.MTX_MGMT_DATA || { managers: [], sponsors: [], challenges: [] };
  const IMG = "mtx/assets/img/", SVG = "mtx/assets/svg/";

  // role / sponsor focus -> track (Track Badge E / S / R). Money has no track in Figma: placeholder "$" badge, green chip.
  const TRACK = { "Match Analyst": "e", "Fight Tactician": "s", "Media Expert": "r", "Business Planner": "m", EXP: "e", SXP: "s", RXP: "r", Money: "m" };
  const TIER_NAME = ["", "Normal", "Standard", "Rare", "Epic", "Legendary"];
  // 2026-12-18: replaced by MTX_Manager_Cards (comic cards, full width, only the label band cut: crop 1915 x 2340 at 0,0 -> 670 x 818 WebP q65,
  //   shown vertical fit in the 383 x 544 card), ?v=v6.
  // Manager portraits (2026-12-14): MTX_Managers_v4_GameStyle PNGs (1856 x 2304, cover-cropped) -> mtx/assets/img/managers/MGR_001.webp
  // (672 x 840 = 2x the 336 x 406 photo box). Id MGR_1 -> MGR_001.webp. A missing file falls back to the placeholder (onerror).
  // PHOTO_CROP: [face x %, face y %, zoom] zoomed crop for portraits where the person is small -> object-view-box: inset(...).
  // v4 set: every portrait is waist-up, so none needs a crop (the 2026-12-08 list was for the old art and would cut the name strip).
  const MGR_PHOTO_COUNT = 112;
  const PHOTO_CROP = {};
  function photoCropStyle(id) {
    const c = PHOTO_CROP[id];
    if (!c) return "";
    const [fx, fy, z] = c, s = 1 / z, cl = (v, max) => Math.min(Math.max(v, 0), max);
    const l = cl(fx / 100 - s / 2, 1 - s), t = cl(fy / 100 - s * .3, 1 - s);
    const p = v => `${(v * 100).toFixed(2)}%`;
    return `object-view-box:inset(${p(t)} ${p(1 - l - s)} ${p(1 - t - s)} ${p(l)})`;
  }
  const photoOf = id => { const n = +String(id).replace(/^MGR_/i, ""); return n >= 1 && n <= MGR_PHOTO_COUNT ? `${IMG}managers/MGR_${String(n).padStart(3, "0")}.webp?v=v6` : ""; };   // ?v: art set version (v4 GameStyle 2026-12-14)
  const LOGOS = {
    SPN_1: SVG + "sponsor-sharkspark.svg",
    SPN_2: SVG + "sponsor-beefybuff.svg",
    SPN_3: SVG + "sponsor-kronix.svg",
    SPN_4: SVG + "sponsor-arken.svg",
    SPN_5: SVG + "sponsor-twinsspecial.svg",
    SPN_6: SVG + "sponsor-stryke.svg",
    SPN_7: SVG + "sponsor-strikesense.svg",
    SPN_8: SVG + "sponsor-horizon.svg",
    SPN_9: SVG + "sponsor-superb.svg",
    SPN_10: SVG + "sponsor-vrtx.svg",
    SPN_11: SVG + "sponsor-crownbrew.svg",
    SPN_12: SVG + "sponsor-thaipride.svg",
    SPN_13: SVG + "sponsor-bronto.svg",
    SPN_14: SVG + "sponsor-apex.svg",
    SPN_15: SVG + "sponsor-risingwaves.svg",
    SPN_16: SVG + "sponsor-cryptopulse.svg",
  };
  const PH_PHOTO = IMG + "manager-thanong.webp", PH_LOGO = IMG + "sponsor-bronto.webp";

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = n => Number(n).toLocaleString("en-US");
  const days = n => `${n} ${n === 1 ? "day" : "days"}`;

  // sheet stat [label, value, unit] -> row [label, value, neg, unique]
  function row(s, neg) {
    if (s[0] === "*") return [s[1], "", false, true];
    if (s[0] === "") return [s[1], "", neg, false];
    const [label, v, unit] = s;
    const sign = v > 0 && !/^Credit/i.test(label) ? "+" : "";
    return [unit === "per day" ? `${label} per day` : label, `${sign}${fmt(v)}${unit === "%" ? "%" : ""}`, !!neg, false];
  }

  const cache = {};
  function manager(id) {
    if (cache[id]) return cache[id];
    const m = D().managers.find(x => x.id === id);
    if (!m) return null;
    const track = TRACK[m.role] || "m";
    return (cache[id] = {
      kind: "mgr", id: m.id, name: m.name, role: m.role, track, tier: m.tier, special: m.special,
      desc: m.quote, quote: m.quote, req: m.req, challenge: m.challenge,
      photo: photoOf(m.id) || PH_PHOTO, placeholder: !photoOf(m.id), photoPos: photoCropStyle(m.id),
      benefits: m.buffs.map(s => row(s, false)).concat(m.drawbacks.map(s => row(s, true))),
      conditions: m.drawbacks.map(s => row(s, true))
    });
  }
  function sponsorBase(id) { return D().sponsors.find(x => x.id === id) || null; }
  // one contract offer: sponsor + tier (1-5) + level index inside that tier
  function contract(id, tier, li) {
    const s = sponsorBase(id);
    if (!s) return null;
    const T = s.tiers.find(t => t.tier === +tier) || s.tiers[0];
    const L = T.levels[Math.max(0, Math.min(T.levels.length - 1, +li || 0))];
    const [level, chLevel, quests, dur, dl, ben] = L;
    const ch = D().challenges;
    return {
      kind: "spon", id: s.id, name: s.name, focus: s.focus, role: `${s.focus} focus`, track: TRACK[s.focus] || "m",
      tier: T.tier, li: T.levels.indexOf(L), level, days: dur, deadline: dl, req: T.req,
      desc: s.quote || `${s.focus} focused sponsor.`,
      logo: LOGOS[s.id] || PH_LOGO, placeholder: !LOGOS[s.id],
      benefits: ben.map(b => row(b, false)),
      challenges: ch.slice(0, quests).map((c, i) => [c[0], c[1][Math.min(c[1].length, chLevel) - 1], i])
    };
  }
  const managers = () => D().managers.map(m => manager(m.id));
  const sponsorIds = () => D().sponsors.map(s => s.id);

  // ---------------------------------------------------------------- parts
  // Money / Business Planner has no Figma track: placeholder "$" badge (green) until a design exists
  const TRACK_LETTER = { e: "E", s: "S", r: "R", m: "$" };
  // Figma Track Badge 1047:83490: track icon (same SVGs as the tag), letter layer hidden (user 2026-12-03)
  // Sponsor cards (user 2026-12-17, Figma 1411:149470): no Track Badge; the track icon sits as a 10 % watermark low left, front and back
  const wm = t => `<img class="mc-wm" src="${IMG}sponsor-wm/${t}.webp" alt="" aria-hidden="true" decoding="async">`;
  const badge = t => `<span class="mc-badge mc-badge--${t}" aria-hidden="true"><img class="mc-badge__icon" src="${SVG}track-icon-${t}.svg" alt=""></span>`;
  // Tier Tag 1047:83517 (vectors exported 2026-12-01): band (light) + corner (dark); Side=Back = the same paths mirrored
  const tierTag = (tier, back) => `<svg class="mc-tier${back ? " mc-tier--back" : ""}" viewBox="0 0 383 61" preserveAspectRatio="none" aria-hidden="true">
      <path class="mc-tier__lo" d="M320.754 55.1764C320.423 55.1939 320.126 55.1928 319.867 55.1764H320.754C324.323 54.9877 331.92 52.6441 339.867 44.1411C348.553 34.8482 372.331 10.8417 382.997 0V37.1715L366.11 55.1764H320.754Z"/>
      <path class="mc-tier__hi" d="M342.63 55.117H0V60.8038H369.722L383 46.9865V24.918L359.355 48.7287C353.819 54.3039 345.898 55.3106 342.63 55.117Z"/></svg>` +
    // rarity flow over the band (Tier 2+) and the Legendary holo over the whole face (Tier 5); CSS in screens.css, hidden on lock cards
    (tier >= 2 ? `<i class="mc-tier-flow${back ? " mc-tier-flow--back" : ""}" aria-hidden="true"></i>` : "") +
    (tier >= 5 ? `<i class="mc-holo" aria-hidden="true"></i>` : "");
  const CLOCK = `<svg class="mc-days__icon" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 4.6V9.4l3 1.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const BOX_OFF = `<svg class="mc-status__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="1.8" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
  const BOX_ON = `<svg class="mc-status__icon" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="2.67" fill="currentColor"/><path d="M10.58 14.02 7.61 11.06 5.73 12.94l5.03 5.03 7.6-9.12-2.05-1.71Z" fill="#000"/></svg>`;

  const rowHtml = ([k, v, neg, uni], cls = "") => uni
    ? `<div class="mc-row mc-row--unique ${cls}"><span>&#10022; ${esc(k)}</span></div>`
    : `<div class="mc-row${neg ? " is-neg" : ""} ${cls}"><span>${esc(k)}</span>${v !== "" ? `<b>${esc(v)}</b>` : ""}</div>`;
  const section = (title, tone, rows) => rows.length ? `<div class="mc-sec"><p class="mc-sec__title mc-sec__title--${tone}">${title}</p>${rows.join("")}</div>` : "";

  // ---------------------------------------------------------------- faces
  function frontFace(c, o) {
    const live = c.kind === "spon";
    const active = live && o.state === "active";
    const art = c.kind === "mgr"
      ? `<img class="mc-photo${c.placeholder ? " is-placeholder" : ""}" src="${c.photo}" alt="${c.placeholder ? "" : esc(c.name)}" loading="lazy" decoding="async"${c.photoPos ? ` style="${c.photoPos}"` : ""} onerror="this.onerror=null;this.src='${PH_PHOTO}'">`
      : `<img class="mc-logo${c.placeholder ? " is-placeholder" : ""}" src="${c.logo}" alt="${c.placeholder ? "" : esc(c.name)}" loading="lazy" decoding="async">`;
    const left = o.left ?? (active ? c.days : c.deadline);
    const chip = live ? `<span class="mc-days${active ? " is-active" : ""}">${CLOCK}<b>${active ? "Duration" : "Remaining"} ${days(left)}</b></span>` : "";
    // the [ ] Active label looked like a checkbox players tried to click (user 2026-12-02): not shown; the chip (Remaining / Duration) tells the state
    const status = "";
    return `
          <div class="sim-card__face sim-card__face--front mc mc--front mc--${c.kind}" data-tier="${c.tier}" data-track="${c.track}">
            ${art}
            <hr class="mc-divider">
            <p class="mc-name">${esc(c.name)}</p>
            <p class="mc-desc">${esc(c.desc)}</p>
            ${status}
            ${chip}
            ${c.kind === "spon" ? "" : badge(c.track)}
            ${tierTag(c.tier, false)}
            ${c.kind === "spon" ? wm(c.track) : ""}
          </div>`;
  }

  function backFace(c, o) {
    let body, rows;
    if (c.kind === "mgr") {
      const buffs = c.benefits.filter(r => !r[2]);
      rows = buffs.length + c.conditions.length;
      body = `<span class="mc-role mc-role--${c.track}"><img class="mc-role__icon" src="${SVG}track-icon-${c.track}.svg" alt=""><b>${esc(c.role)}</b></span>` +
        section("Benefits", "good", buffs.map(r => rowHtml(r))) +
        section("Conditions", "bad", c.conditions.map(r => rowHtml(r)));
    } else {
      const active = o.state === "active";
      const prog = o.progress || null;
      const chRows = c.challenges.map(([name, target, i]) => {
        const v = prog ? Math.min(target, prog[i] || 0) : 0;
        const done = !!prog && v >= target;
        return rowHtml([name, prog || o.offer ? `${fmt(v)}/${fmt(target)}` : fmt(target), false, false], `mc-row--ch${done ? " is-done" : ""}`);
      });
      const left = o.left;
      const contract = [
        rowHtml(["Challenge Deadline", days(!active && left != null ? left : c.deadline), false, false], "mc-row--deadline"),
        rowHtml(["Bonus Duration", days(active && left != null ? left : c.days), false, false], "mc-row--duration")
      ];
      const ben = c.benefits.map(r => rowHtml(r, active ? "" : "is-locked"));
      rows = (active ? 0 : c.challenges.length) + c.benefits.length + 2;
      body = active
        ? section("Benefits", "good", ben) + section("Contract", "white", contract)   // active: challenges done, so hidden (user 2026-12-01)
        : section("Challenges to unlock benefits", "white", chRows) + section("Benefits", "good", ben) + section("Contract", "white", contract);   // sponsor back: Challenges / Contract titles white (user 2026-12-04)
    }
    return `
          <div class="sim-card__face sim-card__face--back mc mc--back mc--${c.kind}${rows > 10 ? " mc--dense" : ""}" data-tier="${c.tier}" data-track="${c.track}">
            ${c.kind === "spon" ? wm(c.track) : ""}
            <div class="mc-back">${body}</div>
            ${tierTag(c.tier, true)}
          </div>`;
  }

  // Method(ID): a card from its id alone. "MGR_93" = manager, "SPN_13" = sponsor Tier 1 level 1, "SPN_13|3|0" = Tier 3 level 1.
  // A model object (from manager() / contract()) works too.
  function resolve(x) {
    if (x && typeof x === "object") return x;
    const [id, tier, li] = String(x || "").split("|");
    if (/^MGR_/i.test(id)) return manager(id);
    if (/^SPN_/i.test(id)) return contract(id, +tier || 1, +li || 0);
    return null;
  }
  const keyOf = c => c.kind === "mgr" ? c.id : `${c.id}|${c.tier}|${c.li}`;
  const faces = (x, o = {}) => { const c = resolve(x); return c ? frontFace(c, o) + backFace(c, o) : ""; };
  const frontOf = (x, o = {}) => { const c = resolve(x); return c ? frontFace(c, o) : ""; };
  const backOf = (x, o = {}) => { const c = resolve(x); return c ? backFace(c, o) : ""; };
  // whole card (383x544 .sim-card host, flips front / back in 3D with .is-flipped): card("MGR_93"), card("SPN_13|3|0", { state: "active" })
  //   o.flipped = start on the back, o.cls = extra classes, o.attrs = extra HTML attributes (data-nav, ...)
  function card(x, o = {}) {
    const c = resolve(x);
    if (!c) return "";
    return `<div class="sim-card mc-card${o.flipped ? " is-flipped" : ""}${o.cls ? " " + o.cls : ""}" data-card-id="${keyOf(c)}" aria-label="${esc(c.name)}, Tier ${c.tier}"${o.attrs ? " " + o.attrs : ""}>${frontFace(c, o)}${backFace(c, o)}</div>`;
  }

  // empty Management slot (no manager hired / no sponsor signed)
  function vacant(kind) {
    const mgr = kind === "mgr";
    return `
          <div class="sim-card__face sim-card__face--front sim-card__vacant sim-card__vacant--${kind}">
            <img class="sim-card__vacant-art" src="${IMG}${mgr ? "card-no-mgr-art.webp" : "card-no-spon-art.webp"}" alt="">
            <h3 class="sim-card__vacant-title">NO ${mgr ? "MANAGER" : "SPONSOR"}<br>AVAILABLE</h3>
            <div class="sim-card__vacant-scratch"></div>
          </div>`;
  }
  // Collection card not unlocked yet: silhouette of its art + lock
  function locked(c) {
    const art = c.kind === "mgr"
      ? `<img class="col-lock__art mc-lock__photo" src="${c.photo}" alt="" loading="lazy"${c.photoPos ? ` style="${c.photoPos}"` : ""} onerror="this.onerror=null;this.src='${PH_PHOTO}'">`
      : `<img class="col-lock__art mc-lock__logo" src="${c.logo}" alt="" loading="lazy">`;
    return `
          <div class="sim-card__face sim-card__face--front col-lock mc-lock" data-tier="${c.tier}">
            ${art}
            <i class="col-lock__icon" aria-hidden="true"></i>
            <p class="col-lock__name">???</p>
            ${tierTag(c.tier, false)}
          </div>`;
  }

  window.MTX_MGMT = { TRACK_LETTER, manager, contract, managers, sponsorIds, resolve, keyOf, card, faces, front: frontOf, back: backOf, vacant, locked, TIER_NAME, esc };
})();
