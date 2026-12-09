(function () {
  window.MTX_SCREENS = window.MTX_SCREENS || {};

  //#region [Variables/Fields]
  let api = null;
  const STYLES = {
    // panel copy: name / desc / traits (style brief); title stays the short name used by other screens
    north:      { color: "#4b00d6", dark: "#230064", fg: "#ffffff", title: "Thasao", lines: "Thasao", region: "Northern style", name: "Muay Tha Sao",
                  desc: "A traditional fighting style renowned for its exceptional speed and agility. It emphasizes swift footwork, rapid engagement and disengagement, and continuous attacks to outmaneuver opponents and seize the initiative.",
                  traits: ["Speed", "Agility", "Quick Timing"] },
    west:       { color: "#f96000", dark: "#6e2a00", fg: "#ffffff", title: "Lopburi", lines: "Lopburi", region: "Western style", name: "Muay Lopburi",
                  desc: "A technical fighting style distinguished by its precision, deception, and tactical intelligence. It focuses on accurate punches, evasive movements, and reading opponents to create openings for decisive counterattacks.",
                  traits: ["Technique", "Precision", "Deception"] },
    phranakhon: { color: "#e6003f", dark: "#680920", fg: "#ffffff", title: "Phranakhon", lines: "Phranakhon", region: "Central style", name: "Muay Phra Nakhon",
                  desc: "A versatile fighting style that combines techniques from various traditional Muay Thai schools. Emphasizing a balance of offense, defense, and adaptability, it represents an important foundation in the evolution of modern Muay Thai.",
                  traits: ["Versatility", "Balance", "Adaptability"] },
    isan:       { color: "#c9ff00", dark: "#76980a", fg: "#141414", title: "Korat", lines: "Korat", region: "Isan style", name: "Muay Korat",
                  desc: "A powerful traditional fighting style known for its devastating strikes and overwhelming force. It emphasizes heavy punches and wide, sweeping kicks, including its signature technique, the \"Buffalo Swing Punch.\"",
                  traits: ["Power", "Heavy Strikes", "Devastating Force"] },
    south:      { color: "#5fc8e6", dark: "#1c5163", fg: "#141414", title: "Chaiya", lines: "Chaiya", region: "Southern style", name: "Muay Chaiya",
                  desc: "A defensive traditional fighting style built around tight guards, precise deflections, and effective counterattacks. Following the principles of \"Guard, Deflect, Cover, and Open,\" it excels in close-range combat using elbows and knees.",
                  traits: ["Defense", "Counterattacks", "Close Combat"] },
  };
  // Lock (user 2026-12-09): a new player always starts on Phranakhon, pre-selected. Every other style is Locked
  // (browse and read only; Select disabled, no hold) until Dev tools > "Unlock all Tactical styles" (mtx.styleUnlockAll = "1").
  const DEFAULT_STYLE = "phranakhon";
  const UNLOCK_KEY = "styleUnlockAll";
  let selStyle = DEFAULT_STYLE;
  // the player's style is always set (Phranakhon on first entry), so its node is marked as picked (beam)
  let chosen = true;
  let preview = "phranakhon";
  // The screen opens on the whole map (zoomed out, no panel). A on a style zooms in to the panel;
  // B / Y zooms back out first, a second B leaves. Changing style is a hold on A (or the mouse) for HOLD_MS.
  let zoomed = false;
  let holdDoneAt = 0;
  const HOLD_MS = 1000;
  let hold = null;   // MTX_UI.createHold (made in init: needs isMine / STYLES)
  // Camera on .tactical__world (frame px, origin top-left). Zoomed out = whole map; zoomed in = 1:1 with the
  // previewed style centred in the map area left of the panel. It eases (frame-rate independent lerp) to its target.
  const ZOOM_OUT = { x: 560, y: 90, s: 0.5 };
  const FOCUS_AT = { x: 677, y: 540 };
  const CAM_RATE = 9;   // higher = snappier
  let cam = { ...ZOOM_OUT }, camRaf = 0, camLast = 0;
  //#endregion

  //#region [Properties]
  function getSelStyle() {
    return selStyle;
  }

  function getPreviewStyle() {
    return preview;
  }

  function getStyles() {
    return STYLES;
  }

  function isUnlockAll() {
    return api?.store?.get(UNLOCK_KEY, "0") === "1";
  }

  function isLocked(styleId) {
    return styleId !== DEFAULT_STYLE && !isUnlockAll();
  }

  // Dev tools toggle. Off again: a locked style the player had goes back to Phranakhon.
  function setUnlockAll(on) {
    api.store.set(UNLOCK_KEY, on ? "1" : "0");
    if (!on && isLocked(selStyle)) {
      selStyle = DEFAULT_STYLE;   // the panel keeps the style on view (now shown Locked)
      applyStyle();
    } else {
      renderLocks();
      renderPanel();
    }
  }

  function setSelStyle(styleId) {
    if (STYLES[styleId] && isLocked(styleId)) {   // dev Style dropdown / #style= while locked: refuse, resync the dropdown
      api.toast?.(STYLES[styleId].title + " is locked (Dev tools > Unlock all Tactical styles)");
      document.dispatchEvent(new CustomEvent("mtx:style", { detail: { id: selStyle } }));
      return;
    }
    if (STYLES[styleId]) {
      selStyle = preview = styleId;
      chosen = true;
      applyStyle();
    }
  }
  //#endregion

  //#region [Public Methods]
  function bindApi(coreApi) {
    api = coreApi;
  }

  function init(coreApi) {
    api = coreApi;
    hold = makeHold();
    const saved = api.store.get("style", "");
    // a saved style from older test runs only counts while it is unlocked
    selStyle = STYLES[saved] && !isLocked(saved) ? saved : DEFAULT_STYLE;
    chosen = true;
    preview = selStyle;
    applyStyle();
    bindMouse();
    moveCam(true);
    // Dev tools header: "Unlock all Tactical styles" (default off = locked)
    const unlockChk = document.getElementById("devStyleUnlock");
    if (unlockChk) {
      unlockChk.checked = isUnlockAll();
      unlockChk.addEventListener("change", () => {
        setUnlockAll(unlockChk.checked);
        api.toast(unlockChk.checked ? "All Tactical styles unlocked" : "Tactical styles locked: Phranakhon only");
      });
    }
  }

  function enter() {
    preview = selStyle;
    cancelHold(false);
    setZoom(false);
    renderPanel();
    moveCam(true);
  }

  function focus(el) {
    if (el && STYLES[el.dataset.id]) {
      preview = el.dataset.id;
      renderPanel();
      moveCam();
    }
  }

  function applyStyle() {
    api.$$("#s-tactical .style-marker").forEach(m => m.classList.toggle("is-selected", chosen && m.dataset.id === selStyle));
    api.screens?.tactical?.classList.toggle("has-style", chosen);
    renderLocks();
    if (api.screens?.tactical?.dataset) api.screens.tactical.dataset.first = selStyle;
    const s = STYLES[selStyle];
    const name = api.bind("styleName");
    if (name) {
      name.textContent = s.title;
      fitName(name, 1488);
    }
    const emblem = api.bind("emblem");
    if (emblem) emblem.src = `mtx/assets/svg/style-${selStyle}-sel.svg`;
    const core = api.bind("coreEmblem");
    if (core) {   // skill tree core = style icon; its focus ring uses the same silhouette
      core.src = `mtx/assets/svg/style-node-${selStyle}.svg`;
      core.closest(".tnode")?.style.setProperty("--fs", `url(../assets/svg/style-node-${selStyle}-shape.svg)`);
    }
    const treeSub = api.bind("treeStyle");
    if (treeSub) treeSub.textContent = s.title + " Mastery";

    const skillTree = api.getScreen("skilltree");
    if (skillTree?.onStyleChanged) skillTree.onStyleChanged(s);

    if (chosen) api.store.set("style", selStyle);
    document.dispatchEvent(new CustomEvent("mtx:style", { detail: { id: selStyle } }));   // Dev Tools style dropdown + per-style dev values (style-dev.js)
    document.documentElement.style.setProperty("--style-color", s.color);
    document.documentElement.style.setProperty("--style-fg", s.fg || "#ffffff");
    renderPanel();
  }
  //#endregion

  //#region [Private Methods]
  function setZoom(on) {
    zoomed = on;
    const t = api.screens.tactical;
    t.classList.toggle("is-zoomed", on);
    const btn = api.bind("selectBtn", t);
    // the Select button is only a focus stop while the panel is on screen
    if (on && !isLocked(preview)) btn.setAttribute("data-nav", "");
    else {
      btn.removeAttribute("data-nav");
      if (api.getFocused() === btn) api.setFocus(api.$(`#s-tactical .style-marker[data-id="${preview}"]`));
    }
    setHint("b", on ? "Zoom out" : "Back");
    setHint("a", on ? (isMine() ? "Hold to enter" : "Hold to select") : "Choose style");
    setHintOff("a", false);
    renderPanel();
    moveCam();
  }

  function camTarget() {
    const m = zoomed && api.$(`#s-tactical .style-marker[data-id="${preview}"]`);
    if (!m) return ZOOM_OUT;
    return { x: FOCUS_AT.x - parseFloat(m.style.left), y: FOCUS_AT.y - parseFloat(m.style.top), s: 1 };
  }

  function applyCam() {
    const w = api.$("#s-tactical .tactical__world");
    if (!w) return;
    w.style.transform = `translate(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px) scale(${cam.s.toFixed(4)})`;
  }

  function moveCam(snap = false) {
    if (snap) {
      cancelAnimationFrame(camRaf);
      camRaf = 0;
      cam = { ...camTarget() };
      applyCam();
      return;
    }
    if (camRaf) return;
    camLast = performance.now();
    camRaf = requestAnimationFrame(stepCam);
  }

  function stepCam(now) {
    const dt = Math.min(0.064, (now - camLast) / 1000);
    camLast = now;
    const t = camTarget(), k = 1 - Math.exp(-dt * CAM_RATE);
    cam.x += (t.x - cam.x) * k;
    cam.y += (t.y - cam.y) * k;
    cam.s += (t.s - cam.s) * k;
    const done = Math.abs(t.x - cam.x) < 0.3 && Math.abs(t.y - cam.y) < 0.3 && Math.abs(t.s - cam.s) < 0.0005;
    if (done) cam = { ...t };
    applyCam();
    camRaf = done ? 0 : requestAnimationFrame(stepCam);
  }

  function setHint(btn, label) {
    const g = api.$(`#s-tactical .hint-bar .glyph[data-btn="${btn}"]`);
    const span = g && g.closest(".hint")?.lastElementChild;
    if (span) span.textContent = label;
    window.MTX_UI?.markPcHide?.(g?.closest(".hint"));   // PC hide list (data/platform.js) depends on the label
  }

  function setHintOff(btn, off) {
    const h = api.$(`#s-tactical .hint-bar .glyph[data-btn="${btn}"]`)?.closest(".hint");
    h?.classList.toggle("is-off", off);
  }

  // Locked tag (lock icon + "Locked") on each locked marker and on the panel art; made once, toggled by class
  const LOCK_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>`;
  function lockTag(cls) {
    const t = document.createElement("span");
    t.className = cls;
    t.innerHTML = LOCK_SVG + "<b>Locked</b>";
    return t;
  }
  function renderLocks() {
    api.$$("#s-tactical .style-marker").forEach(m => {
      const on = isLocked(m.dataset.id);
      m.classList.toggle("is-locked", on);
      if (on && !m.querySelector(".style-marker__lock")) m.appendChild(lockTag("style-marker__lock"));
    });
  }

  // B / Y on this screen: zoom out first; the caller goes back only when this returns false
  function onBack() {
    if (!zoomed) return false;
    cancelHold(false);
    setZoom(false);
    api.rumble(50, 0.2);
    return true;
  }

  // the previewed style is the one the player already picked
  function isMine() {
    return chosen && preview === selStyle;
  }

  function isHoldReady() {
    if (api.getCur() !== "tactical" || !zoomed || isLocked(preview)) return false;   // the player's own style: hold = Enter; locked: no hold
    const f = api.getFocused();
    return !!f && (f.classList.contains("style-marker") || f === api.bind("selectBtn", api.screens.tactical));
  }

  function startHold() {
    if (hold.active || !isHoldReady()) return false;
    return hold.start(api.bind("selectBtn", api.screens.tactical));
  }

  function cancelHold(hint = true) {
    hold?.cancel(hint);
  }

  function makeHold() {
    return window.MTX_UI.createHold({
      ms: HOLD_MS,
      onCancel({ quick, notify }) {
        if (notify && quick) window.MTX_UI.holdHint(isMine() ? "enter" : `select ${STYLES[preview].title}`);
      },
      onDone() {
        holdDoneAt = performance.now();
        api.rumble(140, 0.5);
        // already the player's style: Enter returns to the page that opened the map (the style / Mastery hub)
        if (isMine()) {
          api.back();
          return;
        }
        selStyle = preview;
        chosen = true;
        applyStyle();
        api.toast(STYLES[selStyle].title + " style selected");   // stay on the map: the button now reads "Enter"
      }
    });
  }

  function bindMouse() {
    const btn = api.bind("selectBtn", api.screens.tactical);
    if (!btn || btn.dataset.holdBound) return;
    btn.dataset.holdBound = "1";
    btn.addEventListener("mousedown", e => { if (e.button === 0) { if (api.getFocused() !== btn) api.setFocus(btn); startHold(); } });
    ["mouseup", "mouseleave"].forEach(ev => btn.addEventListener(ev, () => cancelHold(ev === "mouseup")));
  }

  // panel name: largest size (50 -> 30 px) that keeps it on one line inside the panel
  function fitPanelName(el) {
    let size = 50;
    el.style.fontSize = size + "px";
    while (el.scrollWidth > el.clientWidth + 1 && size > 30) el.style.fontSize = (size -= 2) + "px";
  }

  function fitName(el, max) {
    el.style.transform = "";
    const w = el.scrollWidth;
    if (w > max) el.style.transform = `scaleX(${max / w})`;
  }

  function renderPanel() {
    const s = STYLES[preview];
    const t = api.screens.tactical;
    if (!s || !t) return;
    // zoomed in, the previewed node keeps its colour even while focus sits on the Select button
    api.$$("#s-tactical .style-marker").forEach(m => m.classList.toggle("is-viewing", zoomed && m.dataset.id === preview));
    t.style.setProperty("--preview-color", s.color);
    t.style.setProperty("--preview-dark", s.dark || `color-mix(in srgb, ${s.color} 45%, #000)`);
    const reg = api.bind("region", t);
    if (reg) reg.textContent = s.region;
    const em = api.bind("panelEmblem", t);
    if (em) em.src = `mtx/assets/svg/style-${preview}-sel.svg`;
    const nm = api.bind("name", t);
    if (nm) {
      nm.textContent = s.name;
      fitPanelName(nm);
    }
    const d = api.bind("desc", t);
    if (d) d.textContent = s.desc;
    const tr = api.bind("traits", t);
    if (tr) tr.innerHTML = s.traits.map(x => `<span>${x}</span>`).join("");
    const locked = isLocked(preview);
    t.classList.toggle("is-preview-locked", locked);
    const art = t.querySelector(".style-panel__art");
    if (art && !art.querySelector(".style-panel__lock")) art.appendChild(lockTag("style-panel__lock"));
    const sel = api.bind("selectBtn", t);
    if (sel) {
      // picked style: "Enter" (hold -> Ultimate Fight); any other: "Select" (hold -> pick it); locked: disabled "Locked"
      sel.classList.remove("is-done");
      sel.classList.toggle("is-locked", locked);
      sel.setAttribute("aria-disabled", locked ? "true" : "false");
      sel.querySelector(".btn-cta__label").textContent = locked ? "Locked" : isMine() ? "Enter" : "Select";
      if (locked) {
        cancelHold(false);
        sel.removeAttribute("data-nav");
      } else if (zoomed) sel.setAttribute("data-nav", "");
      if (zoomed) {
        setHint("a", locked ? "Locked" : isMine() ? "Hold to enter" : "Hold to select");
        setHintOff("a", locked);
      }
    }
  }
  //#endregion

  window.MTX_SCREENS.tactical = {
    bindApi,
    init,
    enter,
    focus,
    applyStyle,
    renderPanel,
    getSelStyle,
    hasStyle: () => chosen,
    getPreviewStyle,
    getStyles,
    setSelStyle,
    isLocked,
    isUnlockAll,
    setUnlockAll,
    onBack,
    isHoldReady,
    startHold,
    cancelHold,
    isZoomed: () => zoomed,
    actions: {
      // A on a style: zoomed out it opens that style's panel; zoomed in, the change itself is a hold
      pickStyle(el) {
        preview = el.dataset.id;
        if (!zoomed) {
          setZoom(true);
          renderPanel();
          api.rumble(60, 0.25);
          return;
        }
        if (isLocked(preview)) api.toast("Locked");
        else if (isMine()) api.toast("Already your style");
      },
      confirmStyle() {
        if (performance.now() - holdDoneAt < 600) return;   // the click that ends a mouse hold
        if (isLocked(preview)) api.toast("Locked");
        else if (isMine()) api.toast("Already your style");
      }
    }
  };
})();
