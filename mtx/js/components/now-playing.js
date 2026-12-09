/* Component: "Now Playing" toast B, top-right. Motion copied from Figma 1225:170733 (6.5 s timeline).
     MTX_NOW_PLAYING.show({title, artist, hold})  -> slides in from the right, holds, slides back out right
     MTX_NOW_PLAYING.hide()                        -> plays the out motion now
   The vinyl spins nonstop while the toast is up. */
(function () {
  const IMG = "mtx/assets/img/";
  const E = { O: "cubic-bezier(.2,.8,.2,1)", S: "cubic-bezier(.65,0,.35,1)", IN: "cubic-bezier(.55,0,.9,.4)", BACK: "cubic-bezier(.34,1.56,.64,1)", OUT: "cubic-bezier(.33,0,.67,1)", GO: "cubic-bezier(.45,0,.85,.3)" };
  const IN_LEN = 1.6, OUT_LEN = .6;
  let el = null, timer = 0, anims = [];

  // track: [[t (s), value, ease of the segment ending here]]
  function track(node, prop, len, frames) {
    const k = [];
    if (frames[0][0] > 0) k.push({ offset: 0, [prop]: frames[0][1] });
    frames.forEach(([t, v], i) => {
      const f = { offset: t / len, [prop]: v };
      const next = frames[i + 1];
      if (next && next[2]) f.easing = E[next[2]];
      k.push(f);
    });
    const a = node.animate(k, { duration: len * 1000, fill: "forwards" });
    anims.push(a);
    return a;
  }
  const px = (x) => x + "px 0";

  function build({ title, artist, img }) {
    const n = document.createElement("div");
    n.className = "np";
    n.setAttribute("role", "status");
    n.innerHTML = `<div class="np-backdrop"></div><div class="np-toast"><div class="np-toast__panel"></div>
      <div class="np-toast__vinyl"><img src="${IMG}cc-vinyl.webp" alt=""></div>
      <div class="np-toast__cover"></div>
      <span class="np-toast__label">Now Playing</span>
      <b class="np-toast__title"></b>
      <span class="np-toast__artist"></span>
      <div class="np-toast__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>`;
    n.querySelector(".np-toast__title").textContent = title;
    n.querySelector(".np-toast__artist").textContent = artist;
    if (img) n.querySelector(".np-toast__cover").style.background = `#4e4e4e url("${img}") center/cover no-repeat`;
    return n;
  }

  function q(s) { return el.querySelector(s === "backdrop" ? ".np-backdrop" : ".np-toast__" + s); }
  function stopAnims() { anims.forEach((a) => a.cancel()); anims = []; }

  function playIn() {
    const L = IN_LEN;
    track(q("backdrop"), "opacity", L, [[0, 0], [.5, 1, "O"]]);
    track(q("panel"), "opacity", L, [[.15, 0], [.45, 1, "O"]]);
    track(q("panel"), "translate", L, [[.5, px(294)], [.95, px(0), "S"]]);
    for (const s of ["cover", "vinyl"]) {
      track(q(s), "opacity", L, [[.15, 0], [.45, 1, "O"]]);
      track(q(s), "scale", L, [[.15, ".85"], [.45, "1", "BACK"]]);
    }
    track(q("cover"), "translate", L, [[.5, px(299)], [.95, px(0), "S"]]);
    track(q("vinyl"), "translate", L, [[.5, px(339)], [.95, px(40), "S"], [1.35, px(0), "O"]]);
    ["label", "title", "artist"].forEach((s, i) => {
      const t = 1 + i * .06;
      track(q(s), "opacity", L, [[t, 0], [t + .3, 1, "O"]]);
      track(q(s), "translate", L, [[t, px(20)], [t + .3, px(0), "O"]]);
    });
    track(q("eq"), "opacity", L, [[.85, 0], [1.1, 1, "O"]]);
  }

  function playOut(done) {
    if (!el) return;
    stopAnims();
    const L = OUT_LEN, node = el;
    // one continuous slide right, no stops: text fades first, the vinyl tucks behind the cover while everything moves
    ["label", "title", "artist", "eq"].forEach((s) => track(q(s), "opacity", L, [[0, 1], [.16, 0, "OUT"]]));
    track(q("vinyl"), "translate", L, [[.06, px(0)], [.56, px(339), "GO"]]);
    track(q("cover"), "translate", L, [[.06, px(0)], [.56, px(299), "GO"]]);
    track(q("panel"), "translate", L, [[.06, px(0)], [.56, px(294), "GO"]]);
    track(q("backdrop"), "opacity", L, [[.12, 1], [.6, 0, "OUT"]]);
    const last = ["panel", "cover", "vinyl"].map((s) => track(q(s), "opacity", L, [[.3, 1], [.6, 0, "OUT"]]))[0];
    last.onfinish = () => { if (el === node) { stopAnims(); node.remove(); el = null; } done?.(); };
  }

  function show({ title = "Ram Muay", artist = "Sarama", img = "", hold = 3.4 } = {}) {
    clearTimeout(timer);
    stopAnims();
    el?.remove();
    el = build({ title, artist, img });
    (document.getElementById("stage") || document.body).appendChild(el);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(hide, (IN_LEN + hold) * 1000);
      return;
    }
    playIn();
    timer = setTimeout(() => playOut(), (IN_LEN + hold) * 1000);
  }

  function hide() { clearTimeout(timer); if (el && !anims.length) { el.remove(); el = null; return; } playOut(); }

  window.MTX_NOW_PLAYING = { show, hide, isShown: () => !!el };
})();

/* Dev tool: top bar "Now Playing" button shows the toast with a random song (never the same one twice in a row). */
(function () {
  const SONGS = [
    { title: "Ram Muay", artist: "Sarama" },
    { title: "Last Bell", artist: "Drums" },
    { title: "Fast Feet", artist: "Rock" },
    { title: "Isan Storm", artist: "Locked" }
  ];
  let last = -1;
  function random() {
    let i;
    do { i = Math.floor(Math.random() * SONGS.length); } while (i === last && SONGS.length > 1);
    last = i;
    window.MTX_NOW_PLAYING.show(SONGS[i]);
  }
  window.MTX_NOW_PLAYING.random = random;
  const bind = () => document.getElementById("npBtn")?.addEventListener("click", (e) => { random(); e.currentTarget.blur(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
})();
