/* Component: unknown gamepads (R36H / R36S clones, generic HID pads) - learn their buttons once, then they drive the
   prototype like a standard controller. Dev > System > Input > Unknown pad.

   Known pad   = Gamepad.mapping === "standard" (Xbox, PlayStation, most modern pads): untouched, app.js reads it as before.
   Unknown pad = anything else. Its raw buttons / axes / hat are mapped to the standard layout with a map learned in
                 Learn mode and saved per Gamepad.id in localStorage "mtx.padmap" { [id]: { map, glyphs } }.
                 With no map yet the pad is read raw (as before) and a toast points to Learn mode.

   Map entry (one per standard slot):  { t: "b", i }        raw button i
                                       { t: "a", i, v }     raw axis i at value v (|v| > .9 = a direction, anything
                                                            else = a hat position, matched within .12)
   Sticks: lsx / lsy / rsx / rsy = { i, s } (raw axis i, s = +1 / -1 so right / down are positive).

   window.MTX_PADMAP = {
     unknown(gp)       true for a non-standard pad
     wrap(gp)          a standard-shaped copy of gp (buttons[0..15], axes[0..3]) when it has a map, else gp itself
     glyphs(id)        the glyph set picked for that pad: "xbox" (default) | "ps" | "switch" | "generic"
     learning()        true while Learn mode runs (app.js ignores pad input meanwhile)
   }
   Revert: remove the script tag (index.html) and the MTX_PADMAP lines in app.js (detect, loop). */
(() => {
  //#region [Data] what Learn mode asks for, in order. std = standard button index / stick axis.
  const STEPS = [
    { k: "a",  std: 0,  label: "A / Confirm" },
    { k: "b",  std: 1,  label: "B / Back" },
    { k: "x",  std: 2,  label: "X" },
    { k: "y",  std: 3,  label: "Y" },
    { k: "lb", std: 4,  label: "LB / L1" },
    { k: "rb", std: 5,  label: "RB / R1" },
    { k: "lt", std: 6,  label: "LT / L2" },
    { k: "rt", std: 7,  label: "RT / R2" },
    { k: "sel", std: 8, label: "Select / View" },
    { k: "start", std: 9, label: "Start / Menu" },
    { k: "du", std: 12, label: "D-pad Up" },
    { k: "dd", std: 13, label: "D-pad Down" },
    { k: "dl", std: 14, label: "D-pad Left" },
    { k: "dr", std: 15, label: "D-pad Right" },
    { k: "lsx", stick: 0, label: "Left stick: push Right" },
    { k: "lsy", stick: 1, label: "Left stick: push Down" },
    { k: "rsx", stick: 2, label: "Right stick: push Right (skip if none)" },
    { k: "rsy", stick: 3, label: "Right stick: push Down (skip if none)" },
  ];
  const GLYPH_SETS = [["xbox", "Xbox"], ["ps", "PlayStation"], ["switch", "Switch"], ["generic", "Generic"]];
  const KEY = "mtx.padmap";
  //#endregion

  //#region [State]
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
  let learn = null;   // { gp index, id, step, base: {buttons, axes}, map, waitRelease }
  const toast = m => window.MTX?.api?.toast?.(m);
  //#endregion

  //#region [Mapping]
  const unknown = gp => !!gp && gp.mapping !== "standard";
  const axisOn = (raw, v) => Math.abs(v) > .9 ? Math.sign(raw) === Math.sign(v) && Math.abs(raw) > .5 : Math.abs(raw - v) < .12;
  function wrap(gp) {
    if (!unknown(gp)) return gp;
    const m = saved[gp.id]?.map; if (!m) return gp;
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    for (const [std, e] of Object.entries(m)) {
      if (!/^\d+$/.test(std) || !e) continue;
      const on = e.t === "b" ? !!gp.buttons[e.i]?.pressed : axisOn(gp.axes[e.i] ?? 0, e.v);
      buttons[+std] = { pressed: on, value: on ? 1 : 0 };
    }
    const axes = [0, 1, 2, 3].map(n => { const s = m["s" + n]; return s ? (gp.axes[s.i] ?? 0) * s.s : 0; });
    return { id: gp.id, index: gp.index, mapping: "standard", connected: gp.connected, buttons, axes, vibrationActuator: gp.vibrationActuator };
  }
  //#endregion

  //#region [Learn mode]
  const snap = gp => ({ buttons: gp.buttons.map(b => !!b.pressed), axes: gp.axes.slice() });
  const pad = () => { const ps = navigator.getGamepads ? navigator.getGamepads() : []; return learn ? ps[learn.index] : [...ps].find(unknown) || [...ps].find(Boolean); };
  function start() {
    const gp = pad(); if (!gp) { toast("Plug in the pad and press any button first"); return; }
    learn = { index: gp.index, id: gp.id, step: 0, base: snap(gp), map: {}, waitRelease: true };
    render();
  }
  function stop(done) {
    if (done && learn) {
      saved[learn.id] = { ...(saved[learn.id] || {}), map: learn.map };
      save(); toast("Pad learned: it now works like a controller");
      window.MTX_PADMAP_onChange?.();
    }
    learn = null; render();
  }
  function next() { if (!learn) return; learn.step++; learn.waitRelease = true; if (learn.step >= STEPS.length) stop(true); else render(); }
  function record(e) {
    const st = STEPS[learn.step];
    if (st.stick != null) { if (e.t !== "a") return; learn.map["s" + st.stick] = { i: e.i, s: Math.sign(e.v) || 1 }; }
    else learn.map[st.std] = e;
    next();
  }
  // one capture per frame while learning: a button that went down, or an axis that moved .5 away from rest
  function tick() {
    if (learn) {
      const gp = pad();
      if (gp) {
        const now = snap(gp);
        const idle = !now.buttons.some((b, i) => b && !learn.base.buttons[i]) && !now.axes.some((v, i) => Math.abs(v - (learn.base.axes[i] ?? 0)) > .35);
        if (learn.waitRelease) { if (idle) learn.waitRelease = false; }
        else {
          const bi = now.buttons.findIndex((b, i) => b && !learn.base.buttons[i]);
          if (bi >= 0 && STEPS[learn.step].stick == null) record({ t: "b", i: bi });
          else {
            let best = -1, d = .5;
            now.axes.forEach((v, i) => { const dd = Math.abs(v - (learn.base.axes[i] ?? 0)); if (dd > d) { d = dd; best = i; } });
            if (best >= 0) { const v = now.axes[best]; record({ t: "a", i: best, v: Math.abs(v) > .9 ? Math.sign(v) : +v.toFixed(3) }); }
          }
        }
      }
    }
    if (panel && !panel.closest("[hidden]") && panel.offsetParent) live();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  //#endregion

  //#region [Dev UI] built under the Glyphs select of Dev > System > Input
  let panel = null;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function mount() {
    const anchor = document.getElementById("device")?.closest("label"); if (!anchor || panel) return;
    panel = document.createElement("div"); panel.id = "padLearn"; panel.className = "padlearn";
    anchor.after(panel);
    panel.addEventListener("click", e => {
      const b = e.target.closest("[data-pl]"); if (!b) return;
      const a = b.dataset.pl, gp = pad();
      if (a === "learn") start();
      else if (a === "skip") next();
      else if (a === "cancel") stop(false);
      else if (a === "reset" && gp) { delete saved[gp.id]; save(); toast("Pad map reset"); window.MTX_PADMAP_onChange?.(); render(); }
    });
    panel.addEventListener("change", e => {
      if (!e.target.matches("[data-pl-glyphs]")) return;
      const gp = pad(); if (!gp) return;
      saved[gp.id] = { ...(saved[gp.id] || {}), glyphs: e.target.value }; save();
      window.MTX_PADMAP_onChange?.();
    });
    render();
  }
  function render() {
    if (!panel) return;
    const gp = pad(), id = gp?.id || "", has = !!saved[id]?.map;
    const head = `<div class="pl__head"><b>Unknown pad</b> <small>${gp ? (unknown(gp) ? (has ? "learned" : "not learned") : "standard pad, no learning needed") : "no pad"}</small></div>`;
    const idRow = `<div class="pl__id" title="Gamepad.id">${gp ? esc(id) + ` <i>mapping: ${esc(gp.mapping || "none")}</i>` : "Plug in the pad and press any button"}</div>`;
    const glyphs = `<label>Pad glyphs <select data-pl-glyphs ${gp ? "" : "disabled"}>${GLYPH_SETS.map(([v, l]) => `<option value="${v}"${glyphsOf(id) === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
    const ctl = learn
      ? `<div class="pl__step">Step ${learn.step + 1} / ${STEPS.length}: press <b>${esc(STEPS[learn.step].label)}</b></div>
         <div class="pl__btns"><button type="button" data-pl="skip">Skip</button><button type="button" data-pl="cancel">Cancel</button></div>`
      : `<div class="pl__btns"><button type="button" data-pl="learn" ${gp ? "" : "disabled"}>Learn mode</button><button type="button" data-pl="reset" ${has ? "" : "disabled"}>Reset map</button></div>`;
    panel.innerHTML = head + idRow + glyphs + ctl + `<div class="pl__live" aria-live="off"></div>`;
  }
  let lastLive = "";
  function live() {
    const gp = pad(), el = panel.querySelector(".pl__live"); if (!el) return;
    const s = !gp ? "" : `Buttons: ${gp.buttons.map((b, i) => b.pressed ? i : null).filter(v => v != null).join(" ") || "none"}\nAxes: ${gp.axes.map((v, i) => `${i}:${v.toFixed(2)}`).join("  ")}`;
    if (s !== lastLive) { lastLive = s; el.textContent = s; }
    if (!learn && (panel.dataset.id || "") !== (gp?.id || "")) { panel.dataset.id = gp?.id || ""; render(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  addEventListener("gamepadconnected", () => render());
  addEventListener("gamepaddisconnected", () => render());
  //#endregion

  const glyphsOf = id => saved[id]?.glyphs || "xbox";
  window.MTX_PADMAP = { unknown, wrap, glyphs: glyphsOf, learned: id => !!saved[id]?.map, learning: () => !!learn, STEPS };
})();
