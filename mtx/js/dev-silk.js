/* Dev: Skill tree look Old / New + Ribbon VFX panel (2026-11-27, user: "choose old and new; new shows a VFX panel; colour by style; opacity").
   Dev > Skill tree: #treeLook (store mtx.treeLook = old | new, default old) + #silkPanelOn (mtx.treeSilkPanel, default on).
   New = class .tree-look-new on #s-skilltree (CSS hides the yantra ornament + link lines) + MTX_SILK ribbons (components/skilltree-silk.js).
   The panel (#silkPanel) sits in #tools (keys there never reach the game, Hide UI hides it), shown only on the Mastery screen in New.
   Values saved as mtx.treeSilk_<key>. WebGL failure -> back to Old with a toast. */
(function () {
  "use strict";
  const SILK = window.MTX_SILK, scr = document.getElementById("s-skilltree"), sel = document.getElementById("treeLook");
  if (!SILK || !scr || !sel) return;
  const get = (k, d) => { try { return localStorage.getItem("mtx." + k) ?? d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem("mtx." + k, v); } catch (e) {} };
  const toast = m => window.MTX?.api?.toast?.(m);

  // panel rows: key, label, min, max, step, value text
  const ROWS = [
    ["opacity", "Opacity", 0, 1, 0.01, v => Math.round(v * 100) + " %"],
    ["width", "Ribbon width", 6, 40, 1, v => v + " px"],
    ["layers", "Silk layers", 2, 5, 1, v => String(v)],
    ["twist", "Twist and fold", 0.5, 4.5, 0.05, v => v.toFixed(2)],
    ["rim", "Rim crispness", 0.55, 2.6, 0.05, v => v.toFixed(2)],
    ["speed", "Flow speed", 0, 3, 0.05, v => v.toFixed(2) + "x"],
    ["grain", "Grain", 0, 1.2, 0.02, v => v.toFixed(2)],
    ["glow", "Glow", 0.2, 1.8, 0.05, v => v.toFixed(2)],
    ["sparks", "Sparks", 0, 2, 0.05, v => v.toFixed(2)],
    ["res", "Resolution", 50, 100, 5, v => v + " %"]
  ];
  const D = SILK.DEFAULTS;
  ROWS.forEach(([k]) => SILK.set(k, +get("treeSilk_" + k, D[k])));
  SILK.set("fps", +get("treeSilk_fps", D.fps));

  const tools = document.getElementById("tools");
  const panel = document.createElement("section");
  panel.id = "silkPanel";
  panel.hidden = true;
  panel.innerHTML = `<header class="silk-p__head"><b>Ribbon VFX</b><span class="silk-p__sub">Skill tree New look</span>
      <button type="button" class="silk-p__x" data-silk="close" title="Hide panel (Dev > Skill tree to show again)">×</button></header>
    <div class="silk-p__body">${ROWS.map(([k, label, mn, mx, st]) => `<label class="silk-p__row"><span>${label}</span><output data-out="${k}"></output>
      <input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}"></label>`).join("")}
      <label class="silk-p__row silk-p__row--sel"><span>Frame rate</span><select data-k="fps"><option value="60">60 fps</option><option value="30">30 fps</option></select></label>
      <button type="button" class="chip silk-p__reset" data-silk="reset">Reset to default</button></div>`;
  (tools || document.body).appendChild(panel);

  const fmt = Object.fromEntries(ROWS.map(r => [r[0], r[5]]));
  function syncPanel() {
    const c = SILK.get();
    panel.querySelectorAll("[data-k]").forEach(inp => { inp.value = c[inp.dataset.k]; });
    panel.querySelectorAll("[data-out]").forEach(o => { o.textContent = fmt[o.dataset.out](+c[o.dataset.out]); });
  }
  panel.addEventListener("input", e => {
    const k = e.target.dataset?.k;
    if (!k) return;
    SILK.set(k, e.target.value); put("treeSilk_" + k, e.target.value);
    const o = panel.querySelector(`[data-out="${k}"]`);
    if (o) o.textContent = fmt[k](+e.target.value);
  });
  panel.addEventListener("change", e => { if (e.target.dataset?.k === "fps") { SILK.set("fps", e.target.value); put("treeSilk_fps", e.target.value); } });
  panel.addEventListener("click", e => {
    const b = e.target.closest("[data-silk]");
    if (!b) return;
    if (b.dataset.silk === "close") { showChk && (showChk.checked = false); put("treeSilkPanel", false); syncVis(); }
    if (b.dataset.silk === "reset") { Object.keys(D).forEach(k => { SILK.set(k, D[k]); put("treeSilk_" + k, D[k]); }); syncPanel(); toast("Ribbon VFX: defaults"); }
  });

  const showChk = document.getElementById("silkPanelOn");
  if (showChk) {
    showChk.checked = String(get("treeSilkPanel", "true")) !== "false";
    showChk.addEventListener("change", () => { put("treeSilkPanel", showChk.checked); syncVis(); });
  }
  const isNew = () => scr.classList.contains("tree-look-new") || scr.classList.contains("tree-look-mix");   // panel in New and Old + Astral
  function syncVis() {
    panel.hidden = !(isNew() && scr.classList.contains("is-active") && (!showChk || showChk.checked));
  }
  new MutationObserver(syncVis).observe(scr, { attributes: true, attributeFilter: ["class"] });

  function apply(look, quiet) {
    let ok = true;
    // mix (2026-12-15, trial): Old link lines at 50 % + the ribbons at 50 % on top, yantra hidden (screens.css .tree-look-mix)
    SILK.setPath?.(look === "mix" ? "line" : "curve");   // mix: ribbons run along the Old lines
    if (look === "new" || look === "mix") ok = SILK.enable(true);
    else SILK.enable(false);
    const val = ok ? look : "old";
    scr.classList.toggle("tree-look-new", val === "new");
    scr.classList.toggle("tree-look-mix", val === "mix");
    scr.classList.toggle("tree-look-oldplus", val === "oldplus");   // Old A+: Old + flowing links (screen-skilltree flowHold / flowInLinks)
    sel.value = val;
    syncVis();
    if (!quiet) toast(ok ? `Skill tree look: ${{ new: "New Astral Silk", mix: "Old + Astral", oldplus: "Old A+" }[val] || "Old"}` : "WebGL not available: Old look");
    return ok;
  }
  SILK.onFail = () => { scr.classList.remove("tree-look-new", "tree-look-mix"); sel.value = "old"; put("treeLook", "old"); syncVis(); toast("Ribbon VFX stopped (WebGL): Old look"); };
  sel.addEventListener("change", () => { if (apply(sel.value)) put("treeLook", sel.value); else put("treeLook", "old"); });

  syncPanel();
  apply(["new", "mix", "oldplus"].includes(get("treeLook", "old")) ? get("treeLook", "old") : "old", true);
  window.MTX_SCREENS?.skilltree?.updateTree?.();   // push link states to the ribbons
})();
