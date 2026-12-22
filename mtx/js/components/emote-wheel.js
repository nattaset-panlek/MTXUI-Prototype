/* Emote wheel (2026-12-21) = Figma eKm2meOcqHG0cFBt4eoWQr, page Prototype, SECTION "Emote - 2026-12-21" 1450:180139.
   Customize "Wheel - slots" 1450:180773 is the master; In-game Console 1450:180512 / PC 1452:180897 use the same wheel x1.1835.
   No dependencies: the prototype (screen-customize-redesign.js) and the standalone pack (mtx-emote-pack) load this same file.

   MTX_EMOTE.EMOTES                       owned emotes (id, name, rarity, icon, desc); icon = file stem in the icon folder or ""
   MTX_EMOTE.wheelHtml(o)                 -> HTML string
     o.slots   [up, right, down, left]    emote index per slot, -1 = empty
     o.target  0..3                       highlighted slot (Up, Right, Down, Left), -1 = none
     o.scale   1 (Customize, disk 436 px) | 1.1835 (in-game, disk 516 px)
     o.hub     HTML for the centre (the key that opens the wheel)
     o.icons   icon folder url (ends with /)
     o.keys    optional ["1","2","3","4"]: keycaps around the hub (PC)
     o.rot     highlight angle in deg (pass the last value + shortest step, see MTX_EMOTE.turn) so the sweep animates the short way
   MTX_EMOTE.turn(prevRot, slot)          -> new rot for slot, shortest way from prevRot
   MTX_EMOTE.dirOf(x, y, dead)            -> slot 0..3 from a stick / mouse vector (screen axes, y down), -1 inside the dead zone */
(function () {
  const RAR = { legendary: "Legendary", epic: "Epic", rare: "Rare", standard: "Standard", normal: "Normal" };
  // Figma Customize grid 1450:180194 (names, rarity corners). Icons exist for the first 4 (Figma 1452:180891, 1254 px source).
  const EMOTES = [
    ["Hello", "legendary", "hello", "Raise a glove and greet the crowd."],
    ["Muscle Flex", "legendary", "muscle-flex", "Double biceps flex to show your power."],
    ["Come at Me", "legendary", "come-at-me", "Open both arms and call your opponent in."],
    ["Bow", "epic", "bow", "Bow with respect to your opponent."],
    ["Crowd Roar", "epic", "", "Lift both arms and get the crowd loud."],
    ["Mongkol Touch", "rare", "", "Touch the mongkol and pray before the round."],
    ["Kru Nod", "rare", "", "A short nod to your kru in the corner."],
    ["Teep Taunt", "rare", "", "A slow teep in the air to taunt."],
    ["Victory Fist", "rare", "", "Raise a gloved fist to the crowd. Plays for 2 sec between rounds or after a win."],
    ["Clinch Shrug", "standard", "", "Shrug off the clinch and reset your stance."],
    ["Belt Raise", "normal", "", "Raise the belt over your head."],
    ["Corner Wave", "normal", "", "Wave to your corner team."]
  ].map(([name, rarity, icon, desc], i) => ({ id: `emote_${icon || name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, i, name, rarity, rarityLabel: RAR[rarity], icon, desc }));
  const SLOTS = ["Up", "Right", "Down", "Left"];
  const ANG = [-90, 0, 90, 180];          // slot centre angle, screen axes (y down)
  const ROT = [90, 180, 270, 0];          // highlight is drawn on Left; rotate it to the slot

  // geometry at scale 1 (Customize disk 436): r outer 218, hub 80, faint rings 93 / 210, arc r215 w6, slot content r148
  const R = 218, HUB = 80, SLOT_R = 148, ICON = 84;
  const pt = (r, a) => [(r * Math.cos(a * Math.PI / 180)).toFixed(2), (r * Math.sin(a * Math.PI / 180)).toFixed(2)];
  const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
    return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
  const arc = (r, a0, a1) => { const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1); return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function wheelSvg(rot, target) {
    const lines = [45, 135, 225, 315].map(a => { const [x0, y0] = pt(HUB, a), [x1, y1] = pt(R, a); return `<path d="M${x0} ${y0}L${x1} ${y1}"/>`; }).join("");
    const hits = ANG.map((a, i) => `<path class="emo-hit" data-emo-slot="${i}" d="${sector(HUB, R, a - 45, a + 45)}"/>`).join("");
    return `<svg class="emo-svg" viewBox="-240 -240 480 480" aria-hidden="true">
      <circle r="${R}" fill="#0b1018" fill-opacity=".86"/>
      <g class="emo-hl${target < 0 ? " is-off" : ""}" style="transform:rotate(${rot}deg)">
        <path d="${sector(HUB, R, 135, 225)}" fill="#f4dd2f" fill-opacity=".1"/>
        <path d="${arc(HUB, 135, 225)}" fill="none" stroke="#f4dd2f" stroke-opacity=".7" stroke-width="2"/>
      </g>
      <g fill="none" stroke="#373737" stroke-width="2"><circle r="${R}"/><circle r="${HUB}"/>${lines}</g>
      <g fill="none" stroke="#fff" stroke-opacity=".074" stroke-width="2"><circle r="93"/><circle r="210"/></g>
      <g class="emo-hl${target < 0 ? " is-off" : ""}" style="transform:rotate(${rot}deg)">
        <path d="${arc(215, 135, 225)}" fill="none" stroke="#f4dd2f" stroke-width="6"/>
        <path d="M-234 0L-213 -11L-213 11Z" fill="#f4dd2f"/>
      </g>${hits}</svg>`;
  }
  function slotHtml(si, ei, target, icons) {
    const e = EMOTES[ei], [x, y] = pt(SLOT_R, ANG[si]);
    const cls = `emo-slot emo-slot--${SLOTS[si].toLowerCase()}${si === target ? " is-target" : ""}${e ? "" : " is-empty"}`;
    const inner = !e ? `<b class="emo-slot__name">Empty</b>`
      : (e.icon ? `<i class="emo-ic" style="--m:url('${icons}emote-${e.icon}.svg')"></i>` : `<i class="emo-ic is-none"></i>`) + `<b class="emo-slot__name">${esc(e.name)}</b>`;
    return `<span class="${cls}" style="--x:${x};--y:${y}" data-emo-slot="${si}">${inner}</span>`;
  }
  // keys: optional [k1..k4] keycaps around the hub key, one per slot direction (PC in-game: N + 1 2 3 4, Figma 1452:180971)
  function hubKeys(keys, target) {
    if (!keys) return "";
    return keys.map((k, si) => { const [x, y] = pt(64, ANG[si]); return `<kbd class="emo-key emo-hk${si === target ? " is-target" : ""}" style="--x:${x};--y:${y}">${esc(k)}</kbd>`; }).join("");
  }
  function wheelHtml(o = {}) {
    const slots = o.slots || [-1, -1, -1, -1], target = o.target ?? -1, s = o.scale || 1;
    const rot = o.rot ?? ROT[Math.max(0, target)];
    return `<div class="emo-wheel" style="--s:${s}">${wheelSvg(rot, target)}${slots.map((ei, si) => slotHtml(si, ei, target, o.icons || "")).join("")}<span class="emo-hub">${o.hub || ""}</span>${hubKeys(o.keys, target)}</div>`;
  }
  function turn(prev, slot) {
    if (slot < 0) return prev ?? 0;
    const want = ROT[slot];
    let d = ((want - (prev ?? want)) % 360 + 540) % 360 - 180;   // -180..180
    return (prev ?? want) + d;
  }
  function dirOf(x, y, dead = .5) {
    if (Math.hypot(x, y) < dead) return -1;
    return Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0);
  }
  // render with the old angle, then sweep(root, newRot): the highlight turns the short way (.18 s, CSS .is-sweep)
  function sweep(root, rot) {
    const g = root?.querySelectorAll(".emo-hl"); if (!g?.length) return;
    void root.offsetWidth;
    g.forEach(el => { el.classList.add("is-sweep"); el.style.transform = `rotate(${rot}deg)`; });
  }
  window.MTX_EMOTE = { EMOTES, SLOTS, RARITY: RAR, wheelHtml, turn, dirOf, sweep, GEOM: { R, HUB, SLOT_R, ICON } };
})();
