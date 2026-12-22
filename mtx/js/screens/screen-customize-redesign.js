/* Customize redesign (2026-12-11) = Figma eKm2meOcqHG0cFBt4eoWQr, page Prototype, SECTION "Customize redesign - 2026-12-11" 1296:157488.
   Two parts, one renderer (frame px, 1920 x 1080):
   1. Customize Character (standalone overlay #czOverlay): Preset 1297:192495, Country 1297:192804, Head - Skin 1297:193113,
      Head & Face 1296:157489, Eyes 1297:193422, Hair 1297:193731, Body 1297:194040.
      Opened by Create Character (screen-charselect.js) -> Preset. MTX_CUSTOMIZE.openCharacter({ onDone, onCancel }).
   2. Profile - Customize (4th tab of the Profile overlay, screen-loadout.js page 3): Gloves 1296:158002, Shorts 1297:194349,
      Prajied 1297:194706, Mongkol 1297:195063, Tattoos 1297:195420. API like screen-loadout-inventory.js:
      MTX_CUSTOMIZE.tab.html(ctx) / hints(ctx) / handle(a, ctx) / click(e, ctx) / after(view, ctx) / wake().
   Keys (as the Figma glyphs): LT / RT (keyboard Q / E) top tabs, LB / RB (keyboard Z / C) sub category, arrows move,
   Left / Right change an option or slider row, A select / equip, B back, X reset, RS rotate. No Randomize (not supported, user 2026-12-11).
   Layout: left panel x77 (rows MTX / Settings Row 590 x 60, step 68, focus ring 4 px out; slots 137 px, pitch 151, 4 columns),
   fighter 482 x 857 at 719,132, detail x1277 y140. Art: mtx/assets/img/customize/ (exported from those frames).
   Missing in Figma: Shorts / Prajied / Mongkol art (rarity slots only), preset avatars 1 and 2 share one image. */
(function () {
  //#region [Data]
  const IMG = "mtx/assets/img/customize/";
  const IMG_ABS = new URL(IMG, location.href).href;   // mask urls in --m resolve against the stylesheet, so pass them absolute
  // selected / equipped mark (user 2026-12-11): yellow circle with a dark tick, top right of the slot
  const CHECK = '<i class="cz-check" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.2 6.2l1.9 1.9 3.8-4" fill="none" stroke="#16181f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const glyph = b => window.MTX_UI?.glyph?.(b) || `<span class="glyph" data-btn="${b}">${b.toUpperCase()}</span>`;
  const isMouse = () => !!window.MTX_POINTER?.isMouse?.();

  const FLAGS = ["Thailand", "Japan", "China", "Australia", "United Kingdom", "Ukraine", "Lithuania", "Italy", "Spain", "Brazil", "Wales",
    "Mexico", "South Africa", "USA", "Albania", "Serbia"];
  const HAIR_COLORS = [
    { name: "Black", hex: "#181718" },
    { name: "Dark Brown", hex: "#3b2820" },
    { name: "Chestnut", hex: "#5e3824" },
    { name: "Light Brown", hex: "#8c6244" },
    { name: "Bleached", hex: "#e6d2a2" },
    { name: "Platinum", hex: "#d8d6d2" },
    { name: "Ash Grey", hex: "#808288" },
    { name: "Silver White", hex: "#c8cad0" },
    { name: "Red Tint", hex: "#7a2220" },
    { name: "Crimson", hex: "#a82428" },
    { name: "Copper", hex: "#a6522e" },
    { name: "Navy Black", hex: "#1e2638" }
  ];
  const flagSrc = n => `${IMG}flag-${n.toLowerCase().replace(/ /g, "-")}.svg`;
  const sld = (key, label, desc, def = 50) => ({ t: "sld", key, label, desc, def });
  const opt = (key, label, vals, desc) => ({ t: "opt", key, label, vals, desc, def: 0 });
  const slots = (key, label, part, items, o = {}) => ({ t: "slots", key, label, part, items, ...o });
  const n8 = (pfx, ext = "webp") => Array.from({ length: 8 }, (_, i) => ({ name: `${pfx} ${i + 1}` }));

  // Character pages. blocks = what the left panel shows top to bottom (labels + rows + slot grids).
  const PAGES = {
    preset: { tab: 0, label: "Fighter", blocks: [
      { t: "label", text: "Fighter" },
      { t: "inp", key: "name", label: "Name", max: 16, desc: "Your fighter name. Shown on the profile card and in the fight intro." },
      { t: "inp", key: "aka", label: "Aka", max: 18, desc: "Nickname the announcer calls before the fight." },
      { t: "link", key: "country", target: "country", label: "Country", desc: "Shown on your profile card and in the fight intro. Press A to pick a country." },
      opt("gender", "Gender", ["Male", "Female"], "Body base for this fighter."),
      { t: "label", text: "Preset" },
      slots("preset", "Preset", "preset", [1, 2, 3, 4].map(i => ({ name: `Preset ${i}`, art: `preset-${i}` })),
        { of: "Preset", desc: "Pick a starting look. Head, body and skin can still be changed after.", def: 1 })
    ] },
    country: { tab: 0, back: "preset", backKey: "country", blocks: [
      { t: "label", text: "Country" },
      slots("country", "Country", "country", FLAGS.map(n => ({ name: n, flag: flagSrc(n) })),
        { ofLine: (i, n) => `${i + 1} of ${n} countries`, desc: "Shown on your profile card and in the fight intro.", def: 0 })
    ] },
    skin: { tab: 1, sub: 0, blocks: [
      { t: "label", text: "Skin tone" },
      slots("tone", "Skin tone", "skin", ["#ffedd6", "#d2b6a1", "#4d331e", "#331f0f"].map((c, i) => ({ name: `Skin tone ${i + 1}`, color: c })),
        { of: "Tone", desc: "Base skin tone. Color shifts the tint on top of it.", def: 2 }),
      { t: "label", text: "Color" },
      slots("tint", "Color", "skin", ["#f3d9c4", "#e0b896", "#b98a66", "#8e6244", "#6e4a33", "#5a3a27", "#45291a", "#2b1a10"].map((c, i) => ({ name: `Color ${i + 1}`, color: c })),
        { of: "Color", desc: "Tint on top of the skin tone.", def: 0 })
    ] },
    face: { tab: 1, sub: 1, zoom: "head", blocks: [
      { t: "label", text: "Head & Face" },
      sld("headSize", "Head Size", "Scales the whole head. Hair and headwear follow the new size.", 52),
      sld("headHeight", "Head Height", "Stretches the head up or down."),
      sld("headProt", "Head Protrusion", "Moves the back of the head in or out.", 0),
      sld("browShape", "Brow Shape", "Flat or arched brow bone."),
      sld("browHeight", "Brow Height", "Moves the brow up or down."),
      sld("browWidth", "Brow Width", "Narrow or wide brow."),
      sld("browProt", "Brow Protrusion", "How far the brow sticks out over the eyes."),
      sld("noseWidth", "Nose Width", "Narrow or wide nose."),
      sld("noseBridge", "Nose Bridge", "Low or high nose bridge.")
    ] },
    eyes: { tab: 1, sub: 2, zoom: "eyes", blocks: [
      { t: "label", text: "Eyes" },
      sld("eyeShape", "Eye Shape", "Opens or narrows the eye. 0 is narrow, 100 is round."),
      sld("eyeHeight", "Eyes Height", "Moves both eyes up or down."),
      sld("eyeDepth", "Eyes Depth", "Sets the eyes deeper or further out."),
      { t: "label", text: "Eye color" },
      slots("eyeColor", "Eye color", "eye", Array.from({ length: 8 }, (_, i) => ({ name: `Eye color ${i + 1}`, art: `eye-color-${i + 1}`, wide: 1 })),
        { of: "Color", desc: "Iris color.", def: 0 }),
      { t: "label", text: "Eyebrows" },
      slots("brow", "Eyebrows", "brow", Array.from({ length: 4 }, (_, i) => ({ name: `Eyebrows ${i + 1}`, art: `eyebrow-${i + 1}`, wide: 1 })),
        { of: "Style", desc: "Eyebrow shape. Uses the hair color.", def: 0 })
    ] },
    // Hair (Hairstyle, Facial Hair and their colors) moved to Profile - Customize (user 2026-12-15): changed any time, no ticket
    body: { tab: 2, label: "Body type", blocks: [
      { t: "label", text: "Body type" },
      slots("bodyType", "Body type", "body", Array.from({ length: 4 }, (_, i) => ({ name: `Body type ${i + 1}`, art: `body-${i + 1}` })),
        { of: "Type", desc: "Base build. Mass and muscle fine tune it.", def: 0 }),
      sld("bodyMass", "Body Mass", "Overall weight look. Does not change fight stats."),
      sld("muscle", "Muscle Definition", "How sharp the muscles look.")
    ] }
  };
  const TABS = ["Preset", "Head", "Body"];
  const HEAD_SUBS = [["skin", "Skin", "sub-skin"], ["face", "Head & Face", "sub-face"], ["eyes", "Eyes", "sub-eyes"]];
  const TAB_PAGE = ["preset", "skin", "body"];

  // Profile - Customize (cosmetics). Gloves = Figma 1296:158002 names / rarities / art; the others have no art in Figma yet.
  const RAR = ["legendary", "legendary", "legendary", "epic", "epic", "rare", "rare", "rare", "rare", "standard", "normal", "normal"];
  const GLOVES = ["Golden Mongkol", "Ivory Kru", "Phra Nakhon Royal Gloves", "MTX Classic Black", "Midnight Camp", "MTX26 Street Art", "Sakura Kru",
    "Iron Shin", "MTX Classic Gloves", "MTX 2026 Collection", "Temple Fair", "Shadow Teep"];
  const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const itemDesc = n => window.MTX_ITEMS?.all?.()?.find?.(x => x.name === n)?.desc;
  const noArt = (kind, first) => RAR.map((r, i) => ({ id: `cz_${kind}_${i}`, name: i === 0 && first ? first : `${kind} ${i + 1}`, rarity: r, img: "", desc: "Art for this item is not in the file yet." }));
  const KIT = [
    { id: "gloves", label: "Gloves", items: GLOVES.map((n, i) => ({ id: `cz_glove_${i}`, name: n, rarity: RAR[i], img: `customize/glove-${slug(n)}`, desc: itemDesc(n) || "Gloves. Fight look only, no stat change." })), eq: 8 },
    { id: "shorts", label: "Shorts", items: noArt("Shorts", "Seux Phen Shorts"), eq: 0 },
    { id: "prajied", label: "Prajied", items: noArt("Prajied"), eq: 0 },
    { id: "mongkol", label: "Mongkol", items: noArt("Mongkol"), eq: 0 },
    // Ankle (user 2026-12-11): items worn around the foot (ankle wraps, anklets); no art yet
    { id: "ankle", label: "Ankle", items: noArt("Ankle"), eq: 0 },
    // Hairstyle / Facial Hair (moved from Customize Character, user 2026-12-15): same grid, a Color row on top (zones row, label "Color")
    // Color (user 2026-12-21): the row opens a colour slot grid like Head - Skin 1297:193113 (A / Enter pick, B / Esc back)
    { id: "hair", label: "Hairstyle", zoneLabel: "Color", zones: HAIR_COLORS.map(c => c.name), colors: HAIR_COLORS, colorDesc: "Hair color. The eyebrows use it too.", zoom: "hair",
      items: Array.from({ length: 8 }, (_, i) => ({ id: `cz_hair_${i}`, name: `Hairstyle ${i + 1}`, rarity: "normal", img: `customize/hair-${i + 1}`, desc: "Hairstyle. The color applies to the hair and the eyebrows." })), eq: 3 },
    { id: "facial", label: "Facial Hair", zoneLabel: "Color", zones: HAIR_COLORS.map(c => c.name), colors: HAIR_COLORS, colorDesc: "Facial hair color.", zoom: "head",
      items: ["None", "Stubble", "Goatee", "Moustache"].map((n, i) => ({ id: `cz_facial_${i}`, name: n, text: n, rarity: "normal", img: "", desc: i ? "Facial hair. Uses the color above." : "No facial hair. The face stays clean." })), eq: 0 },
    // Tattoos: placed by Area (user 2026-12-11, was "Zone"). No locked slots anywhere: only owned items, the rest of the grid is empty slots
    { id: "tattoos", label: "Tattoos", zoneLabel: "Area", zones: ["Chest", "Back", "Arm left", "Arm right"],
      items: [{ id: "cz_tattoo_skull", name: "Skull", rarity: "normal", img: "customize/tattoo-skull", desc: "Chest area. One tattoo per area." }], eq: 0 },
    // Emote (Figma 1450:180140, user 2026-12-21): grid = owned emotes, right panel = the 4-slot emote wheel (components/emote-wheel.js).
    // Flow (user 2026-12-21): pick an emote on the left first (A), then the wheel lights a slot to put it in: D-pad / right stick / RS / mouse
    // picks the slot, A places it, B cancels. In the grid, X takes the focused emote off the wheel.
    { id: "emote", label: "Emote", emote: true, owned: "12 / 16 owned",
      items: (window.MTX_EMOTE?.EMOTES || []).map(e => ({ id: e.id, name: e.name, rarity: e.rarity, img: "", icon: e.icon, desc: "Emote. " + e.desc })), eq: -1 }
  ];
  const EMO_ABS = new URL("mtx/assets/img/emote/", location.href).href;
  const EMO_DIR = ["up", "right", "down", "left"];
  // slot chip on a grid card (Figma: PS5 D-pad glyph, 28 px, card +8 +8): the arm of the assigned slot is lit
  const dpad = d => `<i class="cz-emo-dir" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M11 3h6v8h8v6h-8v8h-6v-8H3v-6h8z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="${{ up: "M11 3h6v8h-6z", right: "M17 11h8v6h-8z", down: "M11 17h6v8h-6z", left: "M3 11h8v6H3z" }[d]}" fill="#fff"/></svg></i>`;
  //#endregion

  //#region [Shared builders] (frame px)
  const ROW_STEP = 68, SLOT = 137, PITCH = 151;
  const valOf = (st, b) => st.v[b.key] ?? b.def;

  // lay out blocks from y0: returns [{ b, y, h, line[] }] where focusable lines are rows (1 item) or slot rows (up to 4)
  function layout(blocks, y0) {
    let y = y0, prev = null;
    const out = [], lines = [];
    for (const b of blocks) {
      if (b.t === "label") { if (prev === "slots") y += 6; else if (prev === "row") y += 12; out.push({ b, y }); y += 26; prev = "label"; continue; }
      if (b.t === "slots") {
        if (prev === "row") y += 8;
        const rows = Math.ceil(b.items.length / 4);
        out.push({ b, y });
        for (let r = 0; r < rows; r++) lines.push({ b, y: y + r * PITCH, cols: b.items.slice(r * 4, r * 4 + 4).map((_, c) => r * 4 + c) });
        y += rows * PITCH - 14; prev = "slots"; continue;
      }
      if (prev === "slots") y += 16;
      out.push({ b, y }); lines.push({ b, y, cols: [0] });
      y += ROW_STEP; prev = "row";
    }
    return { out, lines };
  }

  function partIcon(part) { return `<i class="cz-part cz-part--${part}" style="--m:url('${IMG_ABS}part-${part}.svg')" aria-hidden="true"></i>`; }
  function slotArt(b, it) {
    if (it.color) return `<span class="cz-swatch" style="background:${it.color}"></span>`;
    if (it.flag) return `<img class="cz-flag" src="${it.flag}" alt="">`;
    if (it.text) return `<span class="cz-slot__txt">${esc(it.text)}</span>`;   // placeholder until the part has art
    return `<img class="cz-art${it.wide ? " is-wide" : ""}" src="${IMG}${it.art}.webp" alt="">`;
  }
  // --o = enter stagger order (top to bottom, 50 ms each, capped)
  const ord = y => Math.min(8, Math.max(0, Math.round((y - 140) / 68)));
  function slotHtml(b, it, i, x, y, st) {
    const sel = valOf(st, b) === i, foc = st.focus && st.focus.b === b && st.focus.i === i;
    const pop = st.pop === `${b.key}:${i}`;
    return `<span class="cz-slot${sel ? " is-selected" : ""}${foc ? " is-focused" : ""}${pop ? " is-equip" : ""}" style="left:${x}px;top:${y}px;--o:${ord(y)}" data-cz-slot="${b.key}" data-cz-i="${i}" role="option" aria-selected="${sel}" aria-label="${esc(it.name)}">
      ${slotArt(b, it)}<span class="cz-slot__band"></span>${partIcon(b.part)}<span class="cz-slot__line"></span>${sel ? CHECK : ""}</span>`;
  }
  function rowHtml(b, y, st) {
    const foc = st.focus && st.focus.b === b, off = b.off?.(st.v);
    let right = "";
    if (b.t === "sld") {
      const v = valOf(st, b);
      right = `<span class="cz-row__num">${v}</span><span class="cz-row__bar" data-cz-bar><i style="width:${(v * 1.52).toFixed(1)}px"></i></span>`;
    } else if (b.t === "opt") {
      const d = st.optAnim?.key === b.key ? st.optAnim.d : 0;
      right = `<span class="cz-row__opt"><i class="cz-chev cz-chev--l" data-cz-step="-1"></i><b${d ? ` class="cz-optv" style="--d:${d}"` : ""}>${esc(off ? "None" : b.vals[valOf(st, b)])}</b><i class="cz-chev cz-chev--r" data-cz-step="1"></i></span>`;
    } else if (b.t === "link") {
      if (b.colorList) {
        const c = b.colorList[st.v[b.key] ?? 0];
        const sw = off ? "" : `<span class="cz-input__swatch" style="background:${c.hex}"></span>`;
        const text = off ? "None" : c.name;
        right = `<span class="cz-input${sw ? " has-swatch" : ""}">${sw}<b>${esc(text)}</b><i class="cz-input__go" aria-hidden="true"></i></span>`;
      } else {
        const flag = `<img class="cz-input__flag" src="${flagSrc(FLAGS[st.v.country ?? 0])}" alt="">`;
        const text = FLAGS[st.v.country ?? 0];
        right = `<span class="cz-input has-flag">${flag}<b>${esc(text)}</b><i class="cz-input__go" aria-hidden="true"></i></span>`;
      }
    } else {
      right = `<span class="cz-input"><b>${esc(st.v[b.key])}</b></span>`;
    }
    return `<div class="cz-row cz-row--${b.t}${foc ? " is-focused" : ""}${off ? " is-off" : ""}" style="top:${y}px;--o:${ord(y)}" data-cz-row="${b.key}" role="option" aria-label="${esc(b.label)}"><span class="cz-row__label">${esc(b.label)}</span>${right}</div>`;
  }
  function blocksHtml(L, st) {
    return L.out.map(({ b, y }) => {
      if (b.t === "label") return `<span class="cz-label" style="top:${y}px;--o:${ord(y)}">${esc(b.text)}</span>`;
      if (b.t === "slots") return b.items.map((it, i) => slotHtml(b, it, i, 77 + (i % 4) * PITCH, y + Math.floor(i / 4) * PITCH, st)).join("");
      return rowHtml(b, y, st);
    }).join("");
  }
  // sub category rail: LB glyph, 72 px icons from x131 step 84, RB glyph
  function railHtml(subs, active, attr) {
    const icons = subs.map(([id, label, icon], i) => `<span class="cz-sub${i === active ? " is-active" : ""}" style="left:${131 + i * 84}px" ${attr}="${i}" role="tab" aria-selected="${i === active}" aria-label="${esc(label)}" title="${esc(label)}"><i style="--m:url('${IMG_ABS}${icon}.svg?v=3')"></i></span>`).join("");
    return `<nav class="cz-rail" role="tablist"><span class="cz-rail__k" style="left:77px">${glyph("zl")}</span>${icons}<span class="cz-rail__k" style="left:${131 + subs.length * 84}px">${glyph("zr")}</span></nav>`;
  }
  function detailCard(inner) { return `<span class="cz-dcard">${inner}<span class="cz-slot__band"></span><span class="cz-slot__line"></span></span>`; }
  //#endregion

  //#region [Character overlay]
  let root = null, open = false, cb = {}, vk = null;
  const st = { page: "preset", v: {}, focus: null, line: 0, col: 0, form: { v: { name: "", aka: "" }, vk: null } };
  const DEF_V = () => ({ name: "SX.MTX", aka: "THE MIGHTY", country: 0 });
  const page = () => PAGES[st.page];
  const charLayout = () => layout(page().blocks, page().sub != null ? 240 : 140);
  function syncFocus(L) {
    if (st.line < 0) { st.focus = null; return; }
    st.line = Math.max(0, Math.min(st.line, L.lines.length - 1));
    const ln = L.lines[st.line];
    st.col = Math.max(0, Math.min(st.col, ln.cols.length - 1));
    st.focus = { b: ln.b, i: ln.cols[st.col] };
  }
  function charDetail() {
    const f = st.focus;
    if (!f) return "";
    const b = f.b;
    if (b.t === "slots") {
      const it = b.items[f.i], n = b.items.length;
      const line = b.ofLine ? b.ofLine(f.i, n) : `${b.of} ${f.i + 1} of ${n}`;
      return `<section class="cz-detail has-card">${detailCard(slotArt(b, it))}<span class="cz-dname">${esc(it.name)}</span><span class="cz-dline">${esc(line)}</span><p class="cz-ddesc">${esc(b.desc)}</p></section>`;
    }
    let line;
    if (b.t === "sld") line = `Value ${valOf(st, b)} | Default ${b.def} | Range 0 - 100`;
    else if (b.t === "opt") line = b.off?.(st.v) ? "Not available" : `${b.vals[valOf(st, b)]} | ${valOf(st, b) + 1} of ${b.vals.length}`;
    else if (b.t === "link") {
      if (b.colorList) line = b.off?.(st.v) ? "Not available" : b.colorList[st.v[b.key] ?? 0].name;
      else line = FLAGS[st.v.country ?? 0];
    } else line = st.v[b.key];
    return `<section class="cz-detail"><span class="cz-dname">${esc(b.label)}</span><span class="cz-dline">${esc(line)}</span><p class="cz-ddesc">${esc(b.desc)}</p></section>`;
  }
  function charHints() {
    const p = page(), set = "customize.character";
    // hint bar (user 2026-12-11): Back, Rotate. Select / Tab / Section hints removed (A, Q E, Z C still work);
    // Rotate is a controller hint (data/platform.js PC_HIDE hides it on PC keyboard / mouse). X Reset works, not shown.
    const h = [["b", "Back"], ["rs", "Rotate"]];
    return `<nav class="hint-bar cz-hints" data-hint-set="${set}">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set })).join("")}</nav>`;
  }
  function charRender() {
    if (!root) return;
    st.v.name = st.form.v.name; st.v.aka = st.form.v.aka;
    const L = charLayout(); syncFocus(L);
    const p = page();
    root.dataset.zoom = p.zoom || "full";   // camera focus (user 2026-12-11): Head & Face / Hair = head, Eyes = eyes, others full body
    const tabs = `<nav class="tl-tabs cz-tabs" role="tablist">${glyph("lt")}${TABS.map((t, i) => `<span class="tl-tab${i === p.tab ? " is-active" : ""}" data-cz-tab="${i}" style="width:260px">${esc(t)}</span>`).join("")}${glyph("rt")}</nav>`;
    const rail = p.sub != null ? railHtml(HEAD_SUBS, p.sub, "data-cz-sub") : "";
    // transitions (2026-12-11): one shot per render (open / page / rail / slot pop / option step), cleared right after
    const view = root.querySelector("[data-cz-view]");
    view.dataset.anim = st.anim || ""; view.dataset.rail = st.railIn ? "in" : "";
    view.innerHTML = tabs + rail + `<div class="cz-left" role="listbox">${blocksHtml(L, st)}</div>` + charDetail() + charHints()
      + (st.form.vk ? vk.vkHtml(st.form) : "");
    st.anim = ""; st.railIn = false; st.pop = ""; st.optAnim = null;
    st.lastKey = focusKey();
  }
  const focusKey = () => st.focus ? `${st.focus.b.key}:${st.focus.i}` : "";
  // focus move (keys, mouse hover, row click): toggle the ring in place and swap the detail panel, no re-render,
  // so an enter that is still playing keeps going and the ring grows in (cz-ring-in) only on the new target
  function charPatch() {
    if (!root) return;
    const L = charLayout(); syncFocus(L);
    const key = focusKey(); if (key === st.lastKey) return;
    const f = st.focus, view = root.querySelector("[data-cz-view]");
    view.querySelectorAll(".cz-left .is-focused").forEach(el => el.classList.remove("is-focused", "cz-ring-in"));
    const el = !f ? null : f.b.t === "slots" ? view.querySelector(`[data-cz-slot="${f.b.key}"][data-cz-i="${f.i}"]`) : view.querySelector(`[data-cz-row="${f.b.key}"]`);
    el?.classList.add("is-focused", "cz-ring-in");
    const old = view.querySelector(".cz-detail"), html = charDetail().replace('class="cz-detail', `class="cz-detail ${old ? "is-swap" : "is-open"}`);
    if (old) old.outerHTML = html; else if (html) view.querySelector(".cz-left").insertAdjacentHTML("afterend", html);
    st.lastKey = key;
  }
  // fighter "try on" bump after a pick (class toggle on the static camera, not a re-render)
  function tryOn() {
    const cam = root?.querySelector(".cz-cam"); if (!cam) return;
    cam.classList.remove("is-try"); void cam.offsetWidth; cam.classList.add("is-try");
  }
  function goPage(id, keepFocus, silent) {
    if (id !== st.page && !st.anim) { st.anim = "page"; st.railIn = PAGES[st.page]?.sub == null && PAGES[id].sub != null; }
    st.page = id;
    if (!keepFocus) { st.line = 0; st.col = 0; }
    const L = charLayout();
    // land on the selected slot when the page starts with a grid (Country)
    const first = L.lines[0];
    if (!keepFocus && first?.b.t === "slots") { const v = valOf(st, first.b); const li = L.lines.findIndex(l => l.b === first.b && l.cols.includes(v)); st.line = li; st.col = L.lines[li].cols.indexOf(v); }
    if (!silent) charRender();
  }
  function stepRow(b, d) {
    if (b.t === "sld") { st.v[b.key] = Math.max(0, Math.min(100, valOf(st, b) + d)); return true; }
    if (b.t === "opt" && !b.off?.(st.v)) { st.v[b.key] = (valOf(st, b) + d + b.vals.length) % b.vals.length; return true; }
    return false;
  }
  function charSelect() {
    const f = st.focus; if (!f) return;
    const b = f.b;
    if (b.t === "slots") {
      st.v[b.key] = f.i; st.pop = `${b.key}:${f.i}`; tryOn();
      if (page().back) { goBackSub(); return; }
    } else if (b.t === "link") {
      if (b.off?.(st.v)) return;
      goPage(b.target || "country"); return;
    }
    else if (b.t === "inp") { vk.vkOpen(st.form, { label: b.label, field: b.key, max: b.max }); }
    else if (b.t === "opt") { if (stepRow(b, 1)) st.optAnim = { key: b.key, d: 1 }; }
    rumble(30, .15);
    charRender();
  }
  function goBackSub() {
    const p = page();
    st.anim = "page"; st.page = p.back;
    const L = charLayout();
    const li = p.backKey ? L.lines.findIndex(l => l.b.key === p.backKey) : 0;
    st.line = li >= 0 ? li : 0; st.col = 0;
    charRender();
  }
  function charBlocks() { return page().blocks.filter(b => b.t !== "label" && b.t !== "inp" && b.t !== "link"); }
  function charReset() {
    const b = st.focus?.b; if (!b || b.t === "inp" || b.t === "link") return;
    delete st.v[b.key]; rumble(30, .15); charRender();
  }

  function charMove(a) {
    const L = charLayout();
    if (st.line < 0) { st.line = 0; st.col = 0; charPatch(); return; }
    const ln = L.lines[st.line];
    if (a === "up" || a === "down") {
      const n = st.line + (a === "up" ? -1 : 1);
      if (n < 0 || n >= L.lines.length) return;
      st.line = n; charPatch(); return;
    }
    const d = a === "left" ? -1 : 1;
    if (ln.b.t === "slots") { const c = st.col + d; if (c >= 0 && c < ln.cols.length) { st.col = c; charPatch(); } return; }
    if (stepRow(ln.b, ln.b.t === "sld" ? d * accel(ln.b.key, d) : d)) { if (ln.b.t === "opt") st.optAnim = { key: ln.b.key, d }; rumble(15, .08); charRender(); }
  }
  // press and hold (key / pad repeat, held chevron) speeds a slider up: 1 per step, 2 after 0.5 s, 5 after 1.2 s (user 2026-12-11)
  let rep = null;
  function accel(key, d) {
    const now = performance.now();
    if (!rep || rep.key !== key || rep.d !== d || now - rep.last > 220) rep = { key, d, t0: now, last: now };
    rep.last = now;
    const held = now - rep.t0;
    return held > 1200 ? 5 : held > 500 ? 2 : 1;
  }
  // mouse: drag on a slider bar sets the value under the pointer; hold a chevron to keep stepping
  let drag = null, holdT = 0;
  function barSet(key, x) {
    const bar = root.querySelector(`[data-cz-row="${key}"] [data-cz-bar]`); if (!bar) return;
    const r = bar.getBoundingClientRect(), v = Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * 100);
    if (st.v[key] !== v) { st.v[key] = v; charRender(); }
  }
  function stopHold() { clearTimeout(holdT); holdT = 0; }
  function onDown(e) {
    if (!open || st.form.vk || e.button !== 0 || otherOpen()) return;
    // drag on the fighter (anywhere in the camera box that is not a control) turns him
    const cam = root.querySelector(".cz-cam").getBoundingClientRect();
    if (!e.target.closest("[data-cz-row],[data-cz-slot],[data-cz-tab],[data-cz-sub],.cz-detail,.cz-hints,.cz-tabs") && e.clientX >= cam.left && e.clientX <= cam.right && e.clientY >= cam.top && e.clientY <= cam.bottom) {
      rotDrag = { x: e.clientX, r: rot }; root.setPointerCapture(e.pointerId); root.classList.add("is-rotating"); e.preventDefault(); return;
    }
    const bar = e.target.closest("[data-cz-bar]"), step = e.target.closest("[data-cz-step]");
    const row = (bar || step)?.closest("[data-cz-row]"); if (!row) return;
    const L = charLayout(), li = L.lines.findIndex(l => l.b.key === row.dataset.czRow); if (li < 0) return;
    st.line = li; st.col = 0;
    if (bar && L.lines[li].b.t === "sld") {
      drag = row.dataset.czRow; root.setPointerCapture(e.pointerId); barSet(drag, e.clientX); e.preventDefault(); return;
    }
    if (step) {   // the click does the first step; after 350 ms the hold repeats every 70 ms
      const b = L.lines[li].b, d = +step.dataset.czStep;
      stopHold();
      const tick = () => { if (stepRow(b, b.t === "sld" ? d * accel(b.key, d) : d)) charRender(); holdT = setTimeout(tick, 70); };
      holdT = setTimeout(tick, 350);
    }
  }
  function onMove(e) { if (drag) barSet(drag, e.clientX); if (rotDrag) setRot(rotDrag.r + (e.clientX - rotDrag.x) * .5, true); }
  function onUp() { if (drag) { drag = null; rumble(15, .08); } if (rotDrag) { rotDrag = null; root.classList.remove("is-rotating"); } stopHold(); }
  // Rotate the fighter (user 2026-12-11): mouse drag on the fighter, right stick on a pad, R steps 45 degrees.
  // Only a front picture exists, so this is a flat turn (rotateY) standing in for the 3D model.
  let rot = 0, rotDrag = null;
  function setRot(deg, live) {
    rot = ((deg % 360) + 540) % 360 - 180;
    const img = root?.querySelector(".cz-fighter"); if (!img) return;
    img.classList.toggle("is-live", !!live);
    img.style.setProperty("--ry", rot.toFixed(1) + "deg");
    img.style.setProperty("--lit", (.45 + .55 * Math.abs(Math.cos(rot * Math.PI / 180))).toFixed(2));
  }
  function rotStick(x) { if (open && !otherOpen() && !st.form.vk) setRot(rot + x * 6, true); }
  function charTab(d) {
    const t = (page().tab + d + TABS.length) % TABS.length;
    goPage(TAB_PAGE[t]); rumble(30, .15);
  }
  function charSub(d) {
    const p = page(); if (p.sub == null) return;
    goPage(HEAD_SUBS[(p.sub + d + HEAD_SUBS.length) % HEAD_SUBS.length][0]); rumble(30, .15);
  }
  function charBack() {
    if (page().back) { goBackSub(); return; }
    if (cb.mode === "edit") {   // opened with a Character Customize Ticket
      window.MTX_UI.dialog.open({
        title: "Save changes?",
        body: "Saving uses 1 Character Customize Ticket. Discard keeps the ticket and the old look.",
        primary: "Save", secondary: "Discard",
        onPrimary: () => closeCharacter(true),
        onSecondary: () => closeCharacter(false)
      });
      return;
    }
    window.MTX_UI.dialog.open({
      title: "Create this fighter?",
      body: `${st.v.name} will be added to your character slots. You can change the look later from Profile.`,
      primary: "Create", secondary: "Discard",
      onPrimary: () => closeCharacter(true),
      onSecondary: () => closeCharacter(false)
    });
  }
  function charHandle(a) {
    if (st.form.vk) { vk.vkInput(st.form, a); return; }
    if (["up", "down", "left", "right"].includes(a)) charMove(a);
    else if (a === "a") charSelect();
    else if (a === "back") charBack();
    else if (a === "x") charReset();
    else if (a === "lt" || a === "rt") charTab(a === "lt" ? -1 : 1);
    else if (a === "lb" || a === "rb") charSub(a === "lb" ? -1 : 1);
    else if (a === "rs") { setRot(rot + 45); rumble(15, .08); }   // keyboard R / pad R3: 45 degree step
  }
  const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right",
    Enter: "a", " ": "a", Escape: "back", Backspace: "back", x: "x", q: "lt", e: "rt", z: "lb", c: "rb", r: "rs" };
  const otherOpen = () => window.MTX_UI?.dialog?.isOpen?.() || window.MTX_UI?.modal?.isOpen?.() || window.MTX_OPTIONS?.isOpen?.() || window.MTX_FRIENDS?.isOpen?.();
  function onKey(e) {
    if (!open || otherOpen()) return;
    if (st.form.vk) return;   // the visual keyboard listens itself (vk.vkKey)
    const k = KEYMAP[e.key] || KEYMAP[e.key?.toLowerCase?.()];
    e.preventDefault(); e.stopImmediatePropagation();
    if (!k || (e.repeat && !/^(up|down|left|right)$/.test(k))) return;
    window.MTX?.api?.setDevice?.("kb");
    if (e.isTrusted && isMouse()) window.MTX_POINTER?.setKeys?.();
    charHandle(k);
  }
  // gamepad (app.js routes it here while open)
  function charPad(key, action) {
    window.MTX_POINTER?.setKeys?.();
    const map = { b4: "lt", b5: "rt", b6: "lb", b7: "rb", b11: "rs", b8: "view" };   // as the Profile overlay: L1 / R1 tabs (Q / E), L2 / R2 section (Z / C)
    charHandle(map[key] || action);
  }
  function charClick(e) {
    if (st.form.vk) {
      const k = e.target.closest("[data-vk-r]");
      if (k) { const vs = st.form.vk; vs.row = +k.dataset.vkR; vs.col = +k.dataset.vkC; vk.vkInput(st.form, "a"); }
      return;
    }
    const t = e.target.closest("[data-cz-tab],[data-cz-sub],[data-cz-slot],[data-cz-row],[data-cz-step]");
    if (!t) return;
    if (t.dataset.czTab != null) { const i = +t.dataset.czTab; if (i !== page().tab) goPage(TAB_PAGE[i]); return; }
    if (t.dataset.czSub != null) { goPage(HEAD_SUBS[+t.dataset.czSub][0]); return; }
    const L = charLayout();
    if (t.dataset.czStep != null) {
      const row = t.closest("[data-cz-row]"); const li = L.lines.findIndex(l => l.b.key === row.dataset.czRow);
      st.line = li; st.col = 0; if (stepRow(L.lines[li].b, +t.dataset.czStep) && L.lines[li].b.t === "opt") st.optAnim = { key: L.lines[li].b.key, d: +t.dataset.czStep }; charRender(); return;
    }
    if (t.dataset.czSlot != null) {
      const i = +t.dataset.czI, li = L.lines.findIndex(l => l.b.key === t.dataset.czSlot && l.cols.includes(i));
      st.line = li; st.col = L.lines[li].cols.indexOf(i); charSelect(); return;
    }
    const li = L.lines.findIndex(l => l.b.key === t.dataset.czRow); st.line = li; st.col = 0;
    const b = L.lines[li].b;
    const bar = e.target.closest("[data-cz-bar]");
    if (b.t === "sld" && bar) { return; }   // set by the pointer drag (onDown / onMove)
    if (b.t === "inp" || b.t === "link") { charSelect(); return; }
    charPatch();
  }
  function buildChar() {
    root = document.createElement("div");
    root.className = "cz";
    root.id = "czOverlay";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Customize Character");
    root.innerHTML = `<div class="cz-bg" style="background-image:url('${IMG}bg.webp')"></div><div class="cz-tex" style="background-image:url('${IMG}left-texture.webp')"></div>
      <div class="cz-cam"><img class="cz-fighter" src="${IMG}fighter.webp?v=2" alt="Fighter"></div><div class="cz-shade"></div><div data-cz-view></div>`;
    (document.getElementById("stage") || document.body).appendChild(root);
    root.addEventListener("click", charClick);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", stopHold);
    root.addEventListener("contextmenu", e => { if (!open || otherOpen()) return; e.preventDefault(); charHandle("back"); });
    // mouse hover moves the focus (detail panel follows)
    root.addEventListener("mousemove", e => {
      if (!open || st.form.vk || !e.isTrusted) return;
      const t = e.target.closest("[data-cz-slot],[data-cz-row]"); if (!t) return;
      const L = charLayout();
      let li, col = 0;
      if (t.dataset.czSlot != null) { const i = +t.dataset.czI; li = L.lines.findIndex(l => l.b.key === t.dataset.czSlot && l.cols.includes(i)); col = L.lines[li].cols.indexOf(i); }
      else li = L.lines.findIndex(l => l.b.key === t.dataset.czRow);
      if (li !== st.line || col !== st.col) { st.line = li; st.col = col; charPatch(); }
    });
    vk = window.MTX_UI.createVk({ host: () => open ? st.form : null, render: charRender, rumble, esc, ico: () => "", pinShown: () => false, togglePin: () => {} });
    addEventListener("keydown", vk.vkKey, true);
  }
  // the fighter's look (mock save): Create and Save write it, a ticket opens on it
  const LOOK_KEY = "mtx.customize.look";
  function loadLook() { try { return JSON.parse(localStorage.getItem(LOOK_KEY) || "{}"); } catch { return {}; } }
  function saveLook() { try { localStorage.setItem(LOOK_KEY, JSON.stringify(st.v)); } catch { /* private mode */ } }
  function rumble(ms, s) { window.MTX?.api?.rumble?.(ms, s); }
  function openCharacter(opts = {}) {
    if (!root) buildChar();
    cb = opts;
    // Create starts from the defaults; a ticket (mode "edit") starts from the saved look
    window.MTX_UI.rStickRotate = rotStick;   // app.js: right stick X turns the fighter while this is open
    st.v = DEF_V(); if (opts.mode === "edit") Object.assign(st.v, loadLook()); Object.assign(st.v, opts.values || {});
    st.form = { v: { name: st.v.name, aka: st.v.aka }, vk: null };
    open = true; root.hidden = false;
    // open: backdrop + camera come in on the root (class, cleared after), the panels on the view (one shot data-anim)
    clearTimeout(outT); root.classList.remove("is-out", "is-in"); void root.offsetWidth; root.classList.add("is-in");
    clearTimeout(inT); inT = setTimeout(() => root.classList.remove("is-in"), 900);
    st.anim = "open";
    goPage(opts.page || "preset", false, true);
    setRot(0);   // every visit starts facing front
    if (isMouse()) st.line = -1;
    charRender();
  }
  let inT = 0, outT = 0;
  function closeCharacter(done) {
    open = false;
    if (root) {   // close: panels sink and the overlay fades (.22 s), then hidden
      root.classList.remove("is-in"); root.classList.add("is-out");
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      clearTimeout(outT); outT = setTimeout(() => { root.hidden = true; root.classList.remove("is-out"); }, reduce ? 0 : 220);
    }
    const c = cb; cb = {};
    const out = { ...st.v, country: FLAGS[st.v.country ?? 0] };
    if (done) saveLook();
    if (done) c.onDone?.(out); else c.onCancel?.();
  }
  addEventListener("keydown", onKey, true);
  addEventListener("keyup", e => { if (open) e.stopImmediatePropagation(); }, true);
  //#endregion

  //#region [Profile tab: Customize]
  // Transitions (2026-12-11, house enter = loadout.css tl-enter-g / tl-enter-up): page enter rides .tl-anim-x; the rest is derived
  // from what changed since the last render (P.last), so a render plays each one once and a plain re-render plays nothing.
  // Mouse hover patches classes in place (hoverPatch), it never re-renders, so it cannot cut an enter animation.
  const P = { cat: 0, zone: "grid", cell: 0, hov: -1, scroll: 0, eq: KIT.map(k => k.eq), zv: KIT.map(() => 0), bound: false, last: null, deny: -1, zStep: 0,
    wheel: [0, 1, 3, -1], slot: -1, rot: 0, rotPrev: 0, assign: -1, place: -1, pick: -1, pickAnim: "" };   // pick = focused slot in the colour picker (-1 = closed)   // place = emote picked, waiting for a slot (-1 = browsing the grid)   // Emote wheel: emote index per slot (Up, Right, Down, Left), highlighted slot, highlight angle
  // start placing emote i: light the slot it is in, else the first empty slot, else Up
  function emoPick(i) { P.place = i; const at = P.wheel.indexOf(i), free = P.wheel.indexOf(-1); emoTarget(at >= 0 ? at : free >= 0 ? free : 0); }
  function emoPlace() { const i = P.place, was = P.wheel.indexOf(i); if (was >= 0) P.wheel[was] = -1; P.wheel[P.slot] = i; P.assign = P.slot; P.place = -1; P.slot = -1; }
  function emoTarget(s) { P.rotPrev = P.rot; P.rot = window.MTX_EMOTE.turn(P.rot, s); P.slot = s; }
  const emoIcon = it => it.icon ? `<i class="cz-emo-ic" style="--m:url('${EMO_ABS}emote-${it.icon}.svg')" aria-hidden="true"></i>` : "";
  const K = () => KIT[P.cat];
  const pShown = ctx => ctx.mouse && P.hov >= 0 ? P.hov : P.cell;
  function kitDetail(sh, cls) {
    const it = K().items[sh];
    if (!it) return "";
    const r = window.MTX_ITEMS?.RARITY?.[it.rarity];
    const emo = K().emote, card = emo ? kitCard(it, "cz-kdcard").replace(/<\/a>\s*$/, emoIcon(it) + "</a>") : kitCard(it, "cz-kdcard");
    return `<section class="cz-detail has-card${emo ? " cz-detail--emote" : ""}${cls ? " " + cls : ""}">${card}
      <span class="cz-dname">${esc(it.name)}</span>${r ? `<span class="cz-chip${it.rarity === "standard" ? " is-dark" : ""}" style="--chip:${r.color}">${esc(r.label)}</span>` : ""}
      <p class="cz-ddesc">${esc((sh === P.eq[P.cat] ? "Equipped. " : "") + it.desc)}</p></section>`;
  }
  // mouse hover: move the ring (focus-ring in / out transition) and swap the detail panel, no re-render
  function hoverPatch() {
    const sec = document.querySelector("#tlOverlay .cz--tab"); if (!sec) return;
    const sh = pShown({ mouse: true });
    sec.querySelectorAll("[data-czk-cell]").forEach(c => c.querySelector(".item-card")?.classList.toggle("is-focused", +c.dataset.czkCell === sh));
    const old = sec.querySelector(".cz-detail"), html = kitDetail(sh, old ? "is-swap" : "is-open");
    if (old) old.outerHTML = html || ""; else if (html) sec.insertAdjacentHTML("beforeend", html);
    if (P.last) { P.last.ring = sh; P.last.shown = sh; }
  }
  function kitCard(it, cls) {
    let h = window.MTX_UI.itemCard({ ...it, img: it.img || "customize/fighter" }, { label: "", cls, attrs: "tabindex=\"-1\"" });
    if (!it.img) h = h.replace(/<img class="reward-tile__art[^>]*>/, "");
    return h;
  }
  // Colour picker (Hairstyle / Facial Hair): slots 137 at x77 + c * 151, y266 + r * 151 (Figma 1297:193113), detail = swatch card
  const pickOpen = () => P.pick >= 0 && !!K().colors;
  function pickDetail(cls) {
    const k = K(), c = k.colors[P.pick]; if (!c) return "";
    return `<section class="cz-detail has-card${cls ? " " + cls : ""}">${detailCard(`<span class="cz-swatch" style="background:${c.hex}"></span>`)}<span class="cz-dname">${esc(c.name)}</span><span class="cz-dline">Color ${P.pick + 1} of ${k.colors.length}</span><p class="cz-ddesc">${esc(k.colorDesc)}</p></section>`;
  }
  function pickHtml(anim) {
    const k = K(), v = P.zv[P.cat];
    const slots = k.colors.map((c, i) => `<span class="cz-slot${i === v ? " is-selected" : ""}${i === P.pick ? " is-focused" : ""}" style="left:${77 + (i % 4) * PITCH}px;top:${266 + Math.floor(i / 4) * PITCH}px;--r:${Math.floor(i / 4)}" data-czk-color="${i}" role="option" aria-selected="${i === v}" aria-label="${esc(c.name)}">
      <span class="cz-swatch" style="background:${c.hex}"></span><span class="cz-slot__band"></span>${partIcon("hair")}<span class="cz-slot__line"></span>${i === v ? CHECK : ""}</span>`).join("");
    return `<section class="cz cz--tab cz--pick" data-zoom="${P.lastZoom || "full"}"${anim ? ` data-anim="${anim}"` : ""}>
      <div class="cz-cam"><img class="cz-fighter" src="${IMG}fighter.webp?v=2" alt="Fighter"></div>
      ${railHtml(KIT.map(c => [c.id, c.label, `sub-${c.id}`]), P.cat, "data-czk-cat")}
      <span class="cz-label" style="top:240px">${esc(k.label)} color</span><div class="cz-pick" role="listbox">${slots}</div>${pickDetail("")}</section>`;
  }
  function pickOpenAt() { P.pick = P.zv[P.cat]; P.pickAnim = "pick"; }
  function pickClose(ok) { if (ok) P.zv[P.cat] = P.pick; P.pick = -1; P.zone = "zone"; P.pickAnim = ok ? "pick equip" : "pick"; }
  function pickPatch() {   // mouse hover in the picker: ring + detail swap, no re-render
    const sec = document.querySelector("#tlOverlay .cz--pick"); if (!sec) return;
    sec.querySelectorAll("[data-czk-color]").forEach(el => el.classList.toggle("is-focused", +el.dataset.czkColor === P.pick));
    sec.querySelector(".cz-detail")?.remove(); sec.insertAdjacentHTML("beforeend", pickDetail("is-swap"));
  }
  function tabHtml(ctx) {
    if (ctx.enter) { P.zone = K().zones ? "zone" : "grid"; P.cell = ctx.mouse ? -1 : 0; P.hov = -1; P.scroll = 0; }
    if (ctx.enter) P.pick = -1;
    if (!ctx.mouse) P.hov = -1;
    const pa = P.pickAnim; P.pickAnim = "";
    if (pickOpen()) return pickHtml(pa);
    const k = K(), subs = KIT.map(c => [c.id, c.label, `sub-${c.id}`]);
    const top = k.zones ? 342 : 266, ring = (P.zone === "grid" || ctx.mouse) ? pShown(ctx) : -1;
    // the grid always fills the panel (user 2026-12-11): every visible row is drawn, cells with no item are empty slots
    const n = Math.max(Math.ceil((856 - top) / 151) * 4, Math.ceil(k.items.length / 4) * 4);
    const sh = pShown(ctx), eq = P.eq[P.cat];
    // what changed since the last render (one shot each): category, ring, shown item, equipped item, locked press
    const prev = P.last || {}, same = !ctx.enter && prev.cat === P.cat;
    const ringIn = same && ring >= 0 && prev.ring !== ring, eqNew = same && prev.eq !== eq;
    const anim = ctx.enter ? "" : pa ? pa : prev.cat !== P.cat ? "cat" : eqNew ? "equip" : "";
    const dCls = same && prev.shown !== sh ? (k.items[prev.shown] ? "is-swap" : "is-open") : "";
    const deny = P.deny; P.deny = -1;
    const zStep = P.zStep; P.zStep = 0;
    P.last = { cat: P.cat, ring, shown: sh, eq };
    let cells = "";
    for (let i = 0; i < n; i++) {
      const it = k.items[i], cls = (i === eq ? " is-eq" : "") + (eqNew && i === eq ? " is-equip" : "") + (i === deny ? " is-deny" : "");
      const pickCls = k.emote && P.place >= 0 ? (i === P.place ? " is-pick" : " is-dim") : "";
      const emoIn = k.emote && it ? emoIcon(it) + `<span class="cz-cell__txt${it.icon ? " is-bottom" : ""}">${esc(it.name)}</span>` + (P.wheel.indexOf(i) >= 0 ? dpad(EMO_DIR[P.wheel.indexOf(i)]) : "") : "";
      cells += it ? `<span class="cz-cell${cls}${pickCls}" style="--r:${Math.min(4, Math.floor(i / 4))}" data-czk-cell="${i}">${kitCard(it, i === ring ? "is-focused" + (ringIn ? " cz-ring-in" : "") : "")}${it.text ? `<span class="cz-cell__txt">${esc(it.text)}</span>` : ""}${emoIn}${i === eq ? CHECK : ""}</span>` : `<span class="cz-cell is-empty" style="--r:${Math.min(4, Math.floor(i / 4))}" aria-hidden="true"></span>`;
    }
    const zv = zStep ? ` class="cz-optv" style="--d:${zStep}"` : "";
    const cz = k.colors?.[P.zv[P.cat]];
    const zoneRow = cz ? `<div class="cz-row cz-row--link${P.zone === "zone" ? " is-focused" : ""}" style="top:266px" data-czk-zone role="option" aria-label="${esc(k.zoneLabel)}"><span class="cz-row__label">${esc(k.zoneLabel)}</span><span class="cz-input has-swatch"><span class="cz-input__swatch" style="background:${cz.hex}"></span><b>${esc(cz.name)}</b><i class="cz-input__go" aria-hidden="true"></i></span></div>`
      : k.zones ? `<div class="cz-row cz-row--opt${P.zone === "zone" ? " is-focused" : ""}" style="top:266px" data-czk-zone role="option" aria-label="${esc(k.zoneLabel)}"><span class="cz-row__label">${esc(k.zoneLabel)}</span><span class="cz-row__opt"><i class="cz-chev cz-chev--l" data-czk-zstep="-1"></i><b${zv}>${esc(k.zones[P.zv[P.cat]])}</b><i class="cz-chev cz-chev--r" data-czk-zstep="1"></i></span></div>` : "";
    const emoPanel = k.emote ? `<span class="cz-label cz-owned" style="top:240px">${esc(k.owned)}</span><span class="cz-label cz-emo-lab" style="top:140px">Emote wheel</span>
      <div class="cz-emo-wheel${P.place >= 0 ? " is-placing" : ""}" data-czk-wheel>${window.MTX_EMOTE.wheelHtml({ slots: P.wheel, target: P.slot, scale: 1, hub: '<kbd class="emo-key is-hub cz-emo-kb">N</kbd>' + window.MTX_UI.glyph("rs", { cls: "cz-emo-pad" }), icons: EMO_ABS, rot: P.rotPrev })}</div>` : "";
    const detail = emoPanel + kitDetail(sh, dCls);
    // camera (user 2026-12-11): only Tattoos zooms, to the picked zone; render with the last zoom, after() moves it (transition)
    return `<section class="cz cz--tab" data-zoom="${P.lastZoom || "full"}"${anim ? ` data-anim="${anim}"` : ""}>
      <div class="cz-cam"><img class="cz-fighter" src="${IMG}fighter.webp?v=2" alt="Fighter"></div>
      ${railHtml(subs, P.cat, "data-czk-cat")}
      <span class="cz-label" style="top:240px">${esc(k.label)}</span>${zoneRow}
      <div class="cz-gv" data-czk-gv style="top:${top - 7}px;height:${856 - top + 14}px"><div class="cz-grid">${cells}</div></div>
      <div class="scrollbar cz-sb" data-czk-sb aria-hidden="true"><span class="scrollbar__thumb"></span></div>
      ${detail}</section>`;
  }
  function tabHints(ctx) {
    if (pickOpen()) { const set = "loadout.customize.color"; return `<nav class="hint-bar tl-hints" data-hint-set="${set}">${[["b", "Back"], ["a", "Select"], ["menu", "Options"]].map(([k, v]) => window.MTX_UI.hintItem(k, v, { set })).join("")}</nav>`; }
    const set = K().emote ? "loadout.customize.emote" : "loadout.customize", it = K().items[P.cell];
    const zoneA = K().colors && P.zone === "zone" && !ctx.mouse;
    let h = !K().emote ? null : P.place >= 0 ? [["b", "Cancel"], ["a", "Place"], ["dall", "Pick slot"], ["menu", "Options"], ["view", "Friends"]]
      : [["b", "Close"], ["a", { label: "Select", off: P.zone !== "grid" || !it }], ["x", { label: "Remove", off: P.wheel.indexOf(P.cell) < 0 }], ["y", { label: "Preview", off: !it }], ["menu", "Options"], ["view", "Friends"]];
    h = h || [["b", "Close"], zoneA ? ["a", "Color"] : ["a", { label: "Equip", off: P.zone !== "grid" || !it }], ["x", "Reset"], ["menu", "Options"], ["view", "Friends"], ["rs", "Rotate"]];
    if (ctx.device !== "kb") h = h.filter(([k]) => k !== "view");
    return `<nav class="hint-bar tl-hints" data-hint-set="${set}">${h.map(([k, v]) => window.MTX_UI.hintItem(k, v, { set })).join("")}</nav>`;
  }
  function setCat(i) { P.pick = -1; P.place = -1; P.slot = -1; P.cat = (i + KIT.length) % KIT.length; P.zone = K().zones ? "zone" : "grid"; P.cell = isMouse() ? -1 : (K().zones ? 0 : 0); P.hov = -1; P.scroll = 0; }
  function tabHandle(a, ctx) {
    const k = K(), N = k.items.length;
    if (pickOpen()) {   // colour picker owns the input: arrows move, A picks and goes back, B backs out unchanged
      const n = k.colors.length, c = P.pick;
      if (a === "up") { if (c >= 4) P.pick -= 4; return true; }
      if (a === "down") { if (c + 4 < n) P.pick += 4; return true; }
      if (a === "left") { if (c % 4 > 0) P.pick--; return true; }
      if (a === "right") { if (c % 4 < 3 && c + 1 < n) P.pick++; return true; }
      if (a === "a") { pickClose(true); ctx.rumble?.(40, .2); return true; }
      if (a === "back") { pickClose(false); ctx.rumble?.(20, .1); return true; }
      return a !== "menu";   // Options still opens; tabs / sections wait until the picker is closed
    }
    if (a === "lb" || a === "rb") { setCat(P.cat + (a === "lb" ? -1 : 1)); ctx.rumble?.(30, .15); return true; }
    if (k.emote && P.place >= 0) {   // placing: the wheel owns the input
      const m = /^emo:(\d)$/.exec(a), dir = ["up", "right", "down", "left"].indexOf(a);
      if (m || dir >= 0) { const s2 = m ? +m[1] : dir; if (s2 !== P.slot) { emoTarget(s2); ctx.rumble?.(15, .08); } return true; }
      if (a === "rs") { emoTarget((P.slot + 1) % 4); ctx.rumble?.(15, .08); return true; }
      if (a === "a") { emoPlace(); ctx.rumble?.(40, .2); return true; }
      if (a === "back") { P.place = -1; P.slot = -1; ctx.rumble?.(20, .1); return true; }
      return true;   // nothing else while placing
    }
    if (k.emote) {   // browsing the grid: A picks the emote, X takes it off the wheel, Y Preview is a hint only
      if (/^emo:\d$/.test(a) || a === "rs") return true;
      if (a === "y") return true;   // Preview: hint only (user 2026-12-21), the game dev builds the preview on the fighter
      if (a === "x") { const at = P.wheel.indexOf(P.cell); if (at >= 0) { P.wheel[at] = -1; ctx.rumble?.(30, .15); } return true; }
      if (a === "a" && P.cell >= 0) {
        if (k.items[P.cell]) { emoPick(P.cell); ctx.rumble?.(30, .15); } else { P.deny = P.cell; ctx.rumble?.(80, .4); }
        return true;
      }
    }
    if (a === "rs" || a === "y") return true;   // Y does nothing here (no Randomize); swallowed so the Profile overlay does not act on it
    if (a === "x") { P.eq[P.cat] = KIT[P.cat].eq; if (k.zones) P.zv[P.cat] = 0; ctx.rumble?.(30, .15); return true; }
    if (P.zone === "zone") {
      if (k.colors) { if (a === "a") { pickOpenAt(); ctx.rumble?.(30, .15); return true; } if (a === "left" || a === "right") return true; }
      if (a === "left" || a === "right") { P.zStep = a === "left" ? -1 : 1; P.zv[P.cat] = (P.zv[P.cat] + P.zStep + k.zones.length) % k.zones.length; return true; }
      if (a === "down") { P.zone = "grid"; P.cell = Math.max(P.cell, 0); return true; }
      if (a === "up" || a === "a") return true;
      return false;
    }
    if (P.cell < 0 && ["up", "down", "left", "right", "a"].includes(a)) { P.cell = 0; P.hov = -1; return true; }
    P.hov = -1;
    if (a === "up") { if (P.cell >= 4) P.cell -= 4; else if (k.zones) P.zone = "zone"; return true; }
    if (a === "down") { if (P.cell + 4 < N) P.cell += 4; return true; }
    if (a === "left") { if (P.cell % 4 > 0) P.cell--; return true; }
    if (a === "right") { if (P.cell % 4 < 3 && P.cell + 1 < N) P.cell++; return true; }
    if (a === "a") { const it = k.items[P.cell]; if (it) { P.eq[P.cat] = P.cell; ctx.rumble?.(40, .2); } else { P.deny = P.cell; ctx.rumble?.(80, .4); } return true; }
    return false;
  }
  function tabClick(e, ctx) {
    const ws = e.target.closest("[data-czk-wheel] [data-emo-slot]");
    if (ws) { if (P.place >= 0) { emoTarget(+ws.dataset.emoSlot); emoPlace(); } return true; }   // placing: a click on a slot places there
    if (pickOpen()) {
      const s = e.target.closest("[data-czk-color]");
      if (s) { P.pick = +s.dataset.czkColor; pickClose(true); ctx.rumble?.(40, .2); return true; }
      if (e.target.closest("[data-czk-cat]")) { setCat(+e.target.closest("[data-czk-cat]").dataset.czkCat); return true; }
      return !!e.target.closest(".cz--tab");
    }
    const c = e.target.closest("[data-czk-cat]");
    if (c) { setCat(+c.dataset.czkCat); return true; }
    const zs = e.target.closest("[data-czk-zstep]");
    if (zs) { const k = K(); P.zone = "zone"; P.zStep = +zs.dataset.czkZstep; P.zv[P.cat] = (P.zv[P.cat] + P.zStep + k.zones.length) % k.zones.length; return true; }
    if (e.target.closest("[data-czk-zone]")) { P.zone = "zone"; if (K().colors) { pickOpenAt(); ctx.rumble?.(30, .15); } return true; }
    const g = e.target.closest("[data-czk-cell]");
    if (g && K().emote && P.place >= 0) { e.preventDefault(); P.cell = +g.dataset.czkCell; if (K().items[P.cell]) emoPick(P.cell); return true; }   // placing: a click on another card picks that one instead
    if (g) { e.preventDefault(); P.cell = +g.dataset.czkCell; P.hov = P.cell; P.zone = "grid"; tabHandle("a", ctx); return true; }
    return !!e.target.closest(".cz--tab");
  }
  const TAT_ZOOM = ["chest", "chest", "armL", "armR"];   // Chest, Back (front view: chest), Arm left, Arm right
  const tabZoom = () => K().id === "tattoos" ? TAT_ZOOM[P.zv[P.cat]] : K().zoom || "full";   // Tattoos by area, Hairstyle = hair, Facial Hair = head
  function tabAfter(view, ctx) {
    const sec = view.querySelector(".cz--tab"), z = tabZoom();
    if (sec && sec.dataset.zoom !== z) { void sec.offsetWidth; sec.dataset.zoom = z; }
    P.lastZoom = z;
    const wh = view.querySelector("[data-czk-wheel]");
    if (wh) {
      if (P.rotPrev !== P.rot) { window.MTX_EMOTE.sweep(wh, P.rot); P.rotPrev = P.rot; }
      if (P.assign >= 0) { wh.querySelector(`.emo-slot[data-emo-slot="${P.assign}"]`)?.classList.add("is-assign"); P.assign = -1; }
    }
    if (!P.stick && window.MTX_UI) {   // right stick picks the slot while the Emote category is open (app.js calls MTX_UI.rStickVec)
      P.stick = true;
      window.MTX_UI.rStickVec = (x, y) => {
        if (!(window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 3 && K().emote && P.place >= 0)) return;
        const d = window.MTX_EMOTE.dirOf(x, y, .6);
        if (d >= 0 && d !== P.slot) window.MTX_LOADOUT.handle("emo:" + d);
      };
    }
    if (!P.pickBound) {
      P.pickBound = true;
      window.MTX_POINTER?.hoverPick?.(document.getElementById("tlOverlay"), "[data-czk-color]", el => { const i = +el.dataset.czkColor; if (i !== P.pick) { P.pick = i; pickPatch(); } },
        { when: () => window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 3 && pickOpen() });
    }
    const gv = view.querySelector("[data-czk-gv]"), bar = view.querySelector("[data-czk-sb]");
    if (!gv) return;
    gv.scrollTop = P.scroll;
    const sync = () => { P.scroll = gv.scrollTop; window.MTX_UI?.syncScrollbar?.(gv, bar); };
    gv.addEventListener("scroll", sync, { passive: true });
    if (!ctx.mouse && P.zone === "grid" && P.cell >= 0) {
      const top = Math.floor(P.cell / 4) * PITCH, h = SLOT + 14;
      const want = top < gv.scrollTop ? top : top + h > gv.scrollTop + gv.clientHeight ? top + h - gv.clientHeight : gv.scrollTop;
      if (want !== gv.scrollTop) gv.scrollTop = want;
    }
    sync();   // the bar shows only while the grid overflows (MTX_UI.syncScrollbar)
    if (!P.bound) {
      P.bound = true;
      window.MTX_POINTER?.hoverPick?.(document.getElementById("tlOverlay"), "[data-czk-cell]", el => { const i = +el.dataset.czkCell; if (i !== P.hov) { P.hov = i; hoverPatch(); } },
        { when: () => window.MTX_LOADOUT?.isOpen?.() && window.MTX_LOADOUT.state().page === 3 });
    }
  }
  function tabWake() { P.hov = -1; if (P.cell < 0 && P.zone === "grid") P.cell = 0; }
  //#endregion

  window.MTX_CUSTOMIZE = {
    openCharacter, close: () => open && closeCharacter(false), isOpen: () => open, pad: (k, a) => open && charPad(k, a), handle: a => open && charHandle(a),
    state: () => ({ page: st.page, line: st.line, col: st.col, v: { ...st.v } }),
    tab: { html: tabHtml, hints: tabHints, handle: tabHandle, click: tabClick, after: tabAfter, wake: tabWake,
      state: () => ({ cat: KIT[P.cat].id, zone: P.zone, pick: P.pick, cell: P.cell, eq: P.eq.slice(), zoneV: P.zv[P.cat] }),
      set: o => { if (o?.cat != null) setCat(typeof o.cat === "number" ? o.cat : KIT.findIndex(k => k.id === o.cat)); } }
  };
})();
