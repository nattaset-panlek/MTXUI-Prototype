/* Component: Skill Slot = the one slot standard for every skill (Decisive, Special, Signature, Perk).
   Spec, data shape and frameType table: docs/SKILL-FRAME-STANDARD.md. Styles: css/skill-frame.css.

   Data first: a slot reads its skill record (mtx/data/skills.json = js/data/skills-data.js, built by tools/skilltree/build-v6.mjs)
     record = { id, name, kind, frameType: "decisive" | "special" | "signature" | "attribute" | "perk", icon: path of the skill's own 256 PNG (none = missing-art placeholder),
                icons: [lv1, lv2, lv3] (perk art per level, optional) }
     MTX_SKILL_FRAME.slot({ styleId, id, tier, state, size, equip })   // id = node id, family id or name
     MTX_SKILL_FRAME.html({ type, icon, tier, state, size })            // same render from plain props (no record)

   One box for every frameType: size = the 144 icon box (Figma), so slots of one size match on every screen.
     decisive / special / signature (FRAMES shape "mv", Figma 1329:151736-151754, 1343:109245): 1 Base Shape (black 128 at 8,8)
       2 Ring (FRAMES ring colour, 114.6)  3 Mask group shade (Clip Shape black 0 > 1, y 45.5 > 80.5, under the Union mask)
       4 Mask Clip art slot (icon = white art in 144 space under the Clip Shape mask, open above the frame)
     perk (shape "perk", Figma Perk Icons 1333:108989 / Perk Frame 1007:83007): Base 128 at 8,8 + tier frame Lv 1 Bronze / 2 Silver /
       3 Gold (perk-t1..3.svg) + icon (116 at 6,6 of the Base; mock pf2-icon-N = masked figure box)
   Options: type | frameType, icon (art src; art = alias), state filled | empty | locked, tier 1-3 (perk), size px (box),
            equip level 1-3 | "E" (Equipment Chip) + equipLabel, cls, style, attrs, selected, icon: false = no art at all.
   Missing art -> placeholder (mtx/assets/img/skills/_placeholder/missing-image.png) + data-missing-art + console.warn. */
(function () {
  "use strict";
  const ASSET = "mtx/assets/svg/skill-frame/";
  const BOX = 144, BASE = 128;
  // every frame type in one map: a new type = one entry. detail = Node Detail type colour (labels).
  const FRAMES = {
    decisive:  { shape: "mv", ring: "#FF4060", detail: "#FF4060", label: "Decisive" },
    special:   { shape: "mv", ring: "#C3FD0B", detail: "#C7F029", label: "Special" },
    signature: { shape: "mv", ring: "#9AA0AB", detail: "#4DA3FF", label: "Signature" },   // Figma Move Slot 1174:121405 swatch (no Signature 144 icon frame in Figma yet)
    // Attribute (user 2026-12-15): symbol icon kept INSIDE the frame (art box 40,40 64 x 64 under the Union mask, not the open-top
    // Mask Clip), whole frame drawn at .8 of the box so it reads smaller than move slots. Green = Skill Tree Attribute glow.
    attribute: { shape: "mv", ring: "#3FD28B", detail: "#3FD28B", label: "Attribute", scale: .8 },
    perk:      { shape: "perk", variants: 3, label: "Perk" }                               // Lv 1 Bronze / Lv 2 Silver / Lv 3 Gold
  };
  const EMPTY = "#29292E";
  // Missing art (user 2026-12-15): when a skill's art can't be resolved (no icon in the record or not a path,
  // or the image fails to load) the art slot shows this placeholder inside the normal
  // frame of its frameType; the slot gets data-missing-art="<id>" and console.warn once per id. List: MTX_SKILL_FRAME.missing().
  const MISSING = "mtx/assets/img/skills/_placeholder/missing-image.png?v=1";
  const MISS_MV = 'x="24" y="24" width="96" height="96"';   // placeholder inside the Base (144 space), not under the Mask Clip
  const missingIds = new Map();
  function warnMissing(id, type) {
    if (missingIds.has(id)) return;
    missingIds.set(id, type);
    console.warn(`[skill-frame] missing art: ${id} (${type})`);
  }
  const artBox = F => `x="${F.art[0]}" y="${F.art[1]}" width="${F.art[2]}" height="${F.art[3]}"`;
  const missMv = F => `<image class="sf__art sf__missing" href="${MISSING}" ${F?.art ? artBox(F) : MISS_MV}/>`;
  const missPk = () => `<img class="sf__art sf__missing" src="${MISSING}" style="${box(PERK.art)}" alt="">`;
  // an art element failed to load (inline onerror): swap it for the placeholder and mark the slot
  function onArtError(el) {
    const sf = el.closest(".sf");
    if (!sf || el.classList.contains("sf__missing")) return;
    const id = sf.dataset.skill || sf.dataset.missingArt || "no-id", type = (sf.className.match(/sf--(decisive|special|signature|attribute|perk)/) || [])[1];
    const host = el;
    const tmp = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    if (sf.classList.contains("sf--perk")) host.outerHTML = missPk();
    else { tmp.innerHTML = missMv(FRAMES[type]); host.replaceWith(tmp.firstChild); }
    sf.dataset.missingArt = id;
    warnMissing(id, type);
  }
  const ERR = 'onerror="MTX_SKILL_FRAME.onArtError(this)"';
  const PERK = {
    // tier frame box in Base units [x, y, w, h]: Bronze / Silver = Base box, Gold rings reach out (-11, -12.8, 151 x 154 at 128)
    frame: { 0: [0, 0, 1, 1], 1: [0, 0, 1, 1], 2: [0, 0, 1, 1], 3: [-11 / 128, -12.8 / 128, 151 / 128, 154 / 128] },
    art: [6 / 128, 6 / 128, 116 / 128, 116 / 128],   // perk-icon 116 at 6,6 (1333:108995)
    mock: [-.479, -.1186, 1.889, .992],              // Mask Clip box of the mock masked figure (loadout/pf2-icon-N)
    lockedTier: 2
  };
  // Decisive / Special / Signature frame geometry (Figma 1329:151742, same in all 11 icons), 144 space
  const MV = {
    "base": "M95.9162 31.9187L96.1121 32.1167C98.8693 34.9344 100.835 38.2606 101.996 41.8033C105.511 42.9439 108.833 44.8947 111.662 47.6617L111.86 47.8573L111.861 47.8583L136 72L111.861 96.1417L111.86 96.1427C108.988 99.0136 105.593 101.029 101.996 102.196C100.807 105.822 98.7766 109.221 95.9168 112.08L72 136L48.0828 112.081C45.2232 109.221 43.1922 105.822 42.0038 102.196C38.4066 101.029 35.0116 99.0135 32.14 96.1427L32.139 96.1417L8 72L32.139 47.8583L32.14 47.8573C35.0117 44.9865 38.4066 42.9706 42.0038 41.8033C43.1924 38.1772 45.2237 34.778 48.0839 31.9187L72 8L95.9162 31.9187Z",
    "ring": "M109.083 51.8072C106.014 48.7384 101.946 46.8002 97.6388 46.3542C97.4773 44.7698 97.1082 43.2162 96.562 41.7319C95.616 39.1861 94.1317 36.848 92.1935 34.9098L92.0013 34.7176L71.9966 14.7129L51.7996 34.9098C50.2615 36.448 49.0155 38.2247 48.0926 40.1705C47.1696 42.1087 46.5773 44.2007 46.3543 46.3542C42.0473 46.8002 37.9787 48.7307 34.9099 51.8072L14.7207 72.0042L34.9176 92.1934C37.8326 95.1084 41.5165 96.9543 45.5775 97.5464L46.3082 97.6387H46.362C46.5697 99.6922 47.1235 101.677 47.9619 103.538C48.9 105.591 50.1923 107.476 51.8073 109.091L56.6759 113.959L72.0043 129.288L85.8945 115.397L92.1935 109.098C95.2623 106.03 97.2005 101.969 97.6465 97.6541C101.953 97.208 106.022 95.2699 109.091 92.2011L129.28 72.0119L109.091 51.8226L109.083 51.8072ZM105.73 88.8401C103.392 91.1782 100.431 92.5856 97.1543 92.9241L93.3241 93.3163L92.9242 97.1465C92.5857 100.423 91.1706 103.392 88.8402 105.722L87.2096 107.353L71.9966 122.566L61.5213 112.09L55.1606 105.73C52.8225 103.392 51.4151 100.431 51.0768 97.1542L50.7844 94.3315L50.6767 93.3163L46.8697 92.9241L46.239 92.8472C43.201 92.401 40.4475 91.0167 38.2709 88.8401L21.4274 72.0042L38.2709 55.1605C40.6015 52.8224 43.5701 51.415 46.8467 51.0767L50.6767 50.6843L51.0691 46.8541C51.4074 43.5777 52.8225 40.6089 55.1529 38.2785L71.989 21.435L88.8325 38.2785C91.1706 40.6166 92.578 43.5777 92.9165 46.8541L93.3087 50.692L93.4394 50.7074L97.1389 51.092C100.415 51.4304 103.384 52.8455 105.715 55.1759L122.55 72.0119L105.715 88.8478L105.73 88.8401Z",
    "union": "M92.1934 34.9102C94.1314 36.8483 95.6165 39.1857 96.5625 41.7314C97.1087 43.2158 97.4772 44.77 97.6387 46.3545C101.946 46.8005 106.014 48.7388 109.083 51.8076L109.091 51.8223L129.28 72.0117L109.091 92.2012C106.022 95.2699 101.953 97.2083 97.6465 97.6543C97.2004 101.969 95.2621 106.03 92.1934 109.099L72.0039 129.288L51.8076 109.091C50.1926 107.476 48.9001 105.592 47.9619 103.538C47.1236 101.677 46.5699 99.6922 46.3623 97.6387H46.3086L45.5771 97.5469C41.5164 96.9547 37.8329 95.1082 34.918 92.1934L14.7207 72.0039L34.9102 51.8076C37.9789 48.7312 42.0475 46.8005 46.3545 46.3545C46.5775 44.2011 47.1699 42.109 48.0928 40.1709C49.0157 38.2251 50.2617 36.4483 51.7998 34.9102L71.9971 14.7129L92.1934 34.9102Z",
    "clip": "M207.775 -11.7617L105.764 88.8623L105.778 88.8555C103.44 91.1933 100.479 92.601 97.2031 92.9395L93.373 93.3311L92.9727 97.1611C92.6341 100.438 91.219 103.407 88.8887 105.737L72.0459 122.58L55.21 105.744C52.8719 103.406 51.4643 100.445 51.126 97.1689L50.833 94.3467L50.7256 93.3311L46.9189 92.9395L46.2881 92.8623C43.2501 92.4161 40.4959 91.032 38.3193 88.8555L-63.7305 -11.7812H-68.1758L207.775 -11.7617Z"
  };
  // Equipment Chip 1201:126755 (36 x 84.2 at 49,83 of the 135 slot, behind it): fill #0B090D, gold stroke 2 inside
  const FLAG = { inner: "M3.69535 2L3.69536 65.5L8.738 70.311C9.53803 71.074 10.5524 71.5066 11.5962 71.6087C11.7042 72.6048 12.1575 73.5722 12.9576 74.3352L18 79.1463L23.0426 74.3352C23.8427 73.5722 24.2958 72.6048 24.4038 71.6087C25.4476 71.5066 26.462 71.074 27.262 70.311L32.3046 65.5L32.3046 2H3.69535Z",
    outer: "M0.000118256 111.552L6.17297 117.441C6.91678 118.151 7.76274 118.696 8.6593 119.082C9.04056 119.879 9.55778 120.624 10.2081 121.284L10.3917 121.465L18.0001 128.725L25.6085 121.465L25.6154 121.458L25.6232 121.451L25.7238 121.353L25.7325 121.345L25.7404 121.337C26.415 120.665 26.9479 119.9 27.339 119.083C28.2363 118.697 29.0829 118.151 29.8273 117.441L36.0001 111.552L36 0H0L0.000118256 111.552Z" };
  let sprite = false;
  function ensureSprite() {
    if (sprite || typeof document === "undefined" || !document.body) return;
    sprite = true;
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = `<svg width="0" height="0">` +
      `<defs><mask id="sf-mv-union" maskUnits="userSpaceOnUse" x="14" y="14" width="116" height="116" style="mask-type:alpha"><path d="${MV.union}" fill="#fff"/></mask>` +
      `<mask id="sf-mv-clip" maskUnits="userSpaceOnUse" x="-69" y="-12" width="277" height="135" style="mask-type:alpha"><path d="${MV.clip}" fill="#fff"/></mask>` +
      `<linearGradient id="sf-mv-shade" x1="69.8" y1="45.5" x2="69.8" y2="80.5" gradientUnits="userSpaceOnUse"><stop stop-opacity="0"/><stop offset="1"/></linearGradient></defs>` +
      `<symbol id="sf-mv" viewBox="0 0 144 144" overflow="visible"><path d="${MV.base}" fill="#000"/><path d="${MV.ring}" style="fill:var(--sf-ring,#C3FD0B)"/>` +
      `<g mask="url(#sf-mv-union)"><path d="${MV.clip}" fill="url(#sf-mv-shade)"/></g></symbol>` +
      // same frame without the Mask group shade (FRAMES shade:false; no type uses it now, Attribute has the shade again 2026-12-15)
      `<symbol id="sf-mv-flat" viewBox="0 0 144 144" overflow="visible"><path d="${MV.base}" fill="#000"/><path d="${MV.ring}" style="fill:var(--sf-ring,#C3FD0B)"/></symbol>` +
      `<symbol id="sf-mv-plus" viewBox="0 0 144 144"><path d="M72 61.05V82.95M61.05 72H82.95" stroke="#fff" stroke-opacity=".55" stroke-width="2.74" fill="none"/></symbol>` +
      `<linearGradient id="sf-flag-gold-t" x1="0" y1="0" x2="1" y2=".07"><stop stop-color="#F2DF57"/><stop offset=".82" stop-color="#F3AD3B"/><stop offset=".98" stop-color="#F2DF57"/></linearGradient>` +
      `<symbol id="sf-flag" viewBox="0 0 36 128.73"><defs><linearGradient id="sf-flag-gold" x1="35.73" y1="79.3" x2="-.62" y2="82.04" gradientUnits="userSpaceOnUse"><stop stop-color="#F2DF57"/><stop offset=".82" stop-color="#F3AD3B"/><stop offset=".98" stop-color="#F2DF57"/></linearGradient>` +
      `<clipPath id="sf-flag-in"><path d="${FLAG.outer}"/></clipPath></defs><path d="${FLAG.outer}" fill="#0B090D"/>` +
      `<path d="${FLAG.outer}" fill="none" style="stroke:var(--sf-flag-stroke,#FFF7E1)" stroke-width="4" clip-path="url(#sf-flag-in)"/></symbol></svg>`;
    document.body.appendChild(d);
  }
  if (typeof document !== "undefined") {
    if (document.body) ensureSprite(); else document.addEventListener("DOMContentLoaded", ensureSprite, { once: true });
  }
  const n1 = v => +(+v).toFixed(2);
  const box = ([x, y, w, h]) => `left:${n1(x * 100)}%;top:${n1(y * 100)}%;width:${n1(w * 100)}%;height:${n1(h * 100)}%`;
  const clampTier = t => Math.min(3, Math.max(1, +t || 1));
  // icon = the skill's own PNG path (mtx/assets/img/skills/<Style>/<Type>/<id>.png, 256 x 256), one file per skill / perk level
  const perkArt = icon => /pf2-icon-/.test(icon) ? `<img class="sf__icon" src="${icon}" style="${box(PERK.mock)}" alt="" ${ERR}>`
    : `<img class="sf__art" src="${icon}" style="${box(PERK.art)}" alt="" ${ERR}>`;
  const resolvable = icon => typeof icon === "string" && !!icon;

  function html(o = {}) {
    ensureSprite();
    const type = FRAMES[o.type || o.frameType] ? (o.type || o.frameType) : "perk", F = FRAMES[type], state = o.state || "filled";
    const icon = o.icon ?? o.art, size = o.size ?? BOX;
    const cls = ["sf", F.shape === "perk" ? "sf--perk" : "sf--move", "sf--" + type, "is-" + state, o.selected ? "is-selected" : "", o.cls || ""].filter(Boolean).join(" ");
    // equip: level 1-3 or "E" / true (no level, reads "Equip") -> Equipment Chip flag + Edge Label (Dev tools > Equipped tag)
    const noLv = o.equip === true || o.equip === "E", gold = +o.equip >= 3;
    const flag = o.equip == null || o.equip === false ? "" : `<span class="sf__flag${gold ? " is-gold" : ""}"${o.equipLabel ? ` role="img" aria-label="${o.equipLabel}" title="${o.equipLabel}"` : ""}><svg viewBox="0 0 36 128.73" aria-hidden="true"><use href="#sf-flag"/></svg><b class="sf__flag-n${noLv ? " is-word" : ""}">${gold ? `<svg aria-hidden="true"><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${o.equip}</text></svg>` : noLv ? "Equip" : o.equip}</b></span>`;
    const elabT = noLv ? "Equip" : "LV " + String(o.equip).padStart(2, "0");
    const elab = flag && `<b class="sf__elab${gold ? " is-gold" : ""}" aria-hidden="true">${gold ? `<svg><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${elabT}</text></svg>` : ""}<i>${elabT}</i></b>`;
    // missing art: filled / locked slot whose icon can't be resolved (icon: false = deliberately none)
    const miss = state !== "empty" && icon !== false && !resolvable(icon);
    const missId = miss ? (o.skillId || "no-id") : "";
    if (miss) warnMissing(missId, type);
    const attrs = `${o.skillId ? `data-skill="${o.skillId}" ` : ""}${miss ? `data-missing-art="${missId}" ` : ""}style="--sf:${n1(size)}px;${F.shape === "mv" ? `--sf-ring:${state === "empty" ? EMPTY : o.color || F.ring};` : ""}${o.style || ""}" ${o.attrs || ""}`;
    if (F.shape === "perk") {
      // Base 128 at 8,8 of the 144 box (.sf__pk), tier frame + icon inside it in Base units
      const tier = state === "empty" ? 0 : state === "locked" ? (o.tier || PERK.lockedTier) : clampTier(o.tier);
      let pk = flag + elab + `<img class="sf__frame" src="${ASSET}perk-t${tier}.svg" style="${box(PERK.frame[tier])}" alt="">`;
      if (state === "empty") pk += `<i class="sf__plus"></i>`;
      else if (miss) pk += missPk();
      else if (icon !== false) pk += perkArt(icon);
      return `<span class="${cls}" data-tier="${tier}" ${attrs}><span class="sf__pk" data-tier="${tier}">${pk}</span></span>`;
    }
    // Decisive / Special / Signature: base > ring > shade > Mask Clip art slot (icon = white art; unresolved = placeholder)
    // the 256 icon PNG = the 144 icon space: one <image> under the Mask Clip
    const art = state === "empty" || icon === false ? "" : miss ? missMv(F)
      : `<image class="sf__art" href="${icon}" ${F.art ? artBox(F) : 'width="144" height="144"'} mask="url(#${F.mask || "sf-mv-clip"})" ${ERR}/>`;
    return `<span class="${cls}" ${attrs}>${flag}${elab}<svg class="sf__svg" viewBox="0 0 144 144" overflow="visible" aria-hidden="true"${F.scale ? ` style="transform:scale(${F.scale})"` : ""}><use href="#${F.shade === false ? "sf-mv-flat" : "sf-mv"}"/>` +
      (state === "empty" ? `<use href="#sf-mv-plus"/>` : art) + `</svg></span>`;
  }

  // skill record by node id, family id or name (decisive / special / signature / perk nodes of the style)
  function record(styleId, key) {
    const st = window.MTX_SKILLS?.styles?.[styleId];
    if (!st || key == null) return;
    if (typeof key === "object") return key;
    const own = n => n.frameType;
    return st.nodes.find(n => own(n) && n.id === key) || st.nodes.find(n => own(n) && n.family === key && n.tier === 1)
      || st.nodes.find(n => own(n) && n.name === key);
  }
  // icon path of a record at a tier (perk art per level when it has it)
  const iconOf = (rec, tier) => rec && (rec.icons?.[clampTier(tier) - 1] || rec.icon) || undefined;
  // the slot: record -> frameType + icon; o.frameType is the fallback when the id is not in the data (mock moves)
  function slot(o = {}) {
    const rec = record(o.styleId, o.node || o.id);
    const type = rec?.frameType || o.frameType || o.type;
    return html({ ...o, type, icon: o.icon ?? iconOf(rec, o.artTier ?? o.tier), skillId: rec?.id || (typeof o.id === "string" ? o.id : undefined) });
  }
  const skillIcon = (styleId, key) => iconOf(record(styleId, key));
  // focus ring vars (skill-frame.css :root): --fm = outline mask, --fk = ring box / slot size; perk Lv 3 Gold is wider
  function focus(type, tier) {
    const F = FRAMES[type];
    return !F ? "" : F.shape === "mv" ? `--fm:var(--sf-focus-mv);--fk:${F.scale ? `calc(var(--sf-focus-mv-k) * ${F.scale})` : "var(--sf-focus-mv-k)"}`
      : `--fm:var(--sf-focus-pk);--fk:var(--sf-focus-pk${+tier >= 3 ? "3" : ""}-k)`;
  }

  const missing = () => [...missingIds].map(([id, type]) => ({ id, type }));
  window.MTX_SKILL_FRAME = { html, slot, record, iconOf, skillIcon, focus, missing, onArtError, MISSING, FRAMES, BOX, BASE, ASSET, ensureSprite };
})();
