/* Sequence editor kit (motion-explainer HTML sequence rules): the frame is a pure function of t (s).
   SeqEditor({ duration, beats: [[label, t]], render(t) }) adds the editor bar, fits the 1920x1080 #stage,
   and exposes window.DURATION + window.seek(t) for tools/record.mjs.
   Controls: Space/Enter play, R/X replay, arrows step 1 frame (shift 0.1 s), [ ] or Q E speed, gamepad A X LB RB dpad.
   URL: ?t=1.5  ?k=<beat index>  ?speed=0.5..2  ?play  ?export (recording, no bar). */
window.SeqEditor = function ({ duration, beats, render }) {
  const DURATION = window.DURATION = duration;
  const ui = document.createElement('div'); ui.id = 'ui';
  ui.innerHTML = '<button id="play">PLAY</button><button id="replay">REPLAY</button><span id="time">0.00</span>' +
    '<input id="scrub" type="range" min="0" step="0.001" value="0"><div id="beats"></div>' +
    '<span>SPEED</span><input id="speed" type="range" min="0.5" max="2" step="0.05" value="1" style="flex:0 0 140px">' +
    '<span id="speedV">1.00X</span><a href="../">LIBRARY</a>';
  document.body.appendChild(ui);
  const $ = id => document.getElementById(id);
  const scrub = $('scrub'), timeEl = $('time'), playBtn = $('play'), spd = $('speed'), spdV = $('speedV'), beatsEl = $('beats');
  scrub.max = DURATION;
  let cur = 0, playing = false, last = 0, rate = 1;
  const seekNow = t => { cur = Math.max(0, Math.min(DURATION, t)); render(cur); scrub.value = cur; timeEl.textContent = cur.toFixed(2) + ' / ' + DURATION.toFixed(2); };
  window.seek = async t => { seekNow(t); if (window.seekWait) await window.seekWait(); };
  const setPlay = on => { playing = on; playBtn.textContent = on ? 'PAUSE' : 'PLAY'; last = performance.now(); if (on) requestAnimationFrame(tick); };
  const tick = now => { if (!playing) return; seekNow(cur + (now - last) / 1000 * rate); last = now; if (cur >= DURATION) setPlay(false); else requestAnimationFrame(tick); };
  const setRate = r => { rate = Math.min(2, Math.max(.5, Math.round(r * 20) / 20)); spd.value = rate; spdV.textContent = rate.toFixed(2) + 'X'; };
  const replay = () => { seekNow(0); setPlay(true); };
  playBtn.onclick = () => { if (cur >= DURATION) seekNow(0); setPlay(!playing); };
  $('replay').onclick = replay;
  spd.oninput = () => setRate(+spd.value);
  scrub.oninput = () => { setPlay(false); seekNow(+scrub.value); };
  beats.forEach(([n, t]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { setPlay(false); seekNow(t); }; beatsEl.appendChild(b); });
  setInterval(() => [...beatsEl.children].forEach((b, i) => b.classList.toggle('on', cur >= beats[i][1] && (i === beats.length - 1 || cur < beats[i + 1][1]))), 150);
  document.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT' && e.code !== 'Space') return;
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); playBtn.onclick(); }
    if (e.code === 'KeyR' || e.code === 'KeyX') replay();
    if (e.code === 'ArrowRight') { setPlay(false); seekNow(cur + (e.shiftKey ? .1 : 1 / 60)); }
    if (e.code === 'ArrowLeft') { setPlay(false); seekNow(cur - (e.shiftKey ? .1 : 1 / 60)); }
    if (e.code === 'BracketLeft' || e.code === 'KeyQ') setRate(rate - .25);
    if (e.code === 'BracketRight' || e.code === 'KeyE') setRate(rate + .25);
  });
  let padPrev = [];
  (function pad() {
    const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
    if (g) { const p = i => g.buttons[i] && g.buttons[i].pressed && !padPrev[i];
      if (p(0)) playBtn.onclick(); if (p(2)) replay(); if (p(4)) setRate(rate - .25); if (p(5)) setRate(rate + .25);
      if (p(14)) seekNow(cur - 1 / 60); if (p(15)) seekNow(cur + 1 / 60); padPrev = g.buttons.map(b => b.pressed); }
    requestAnimationFrame(pad);
  })();
  const stage = $('stage');
  const fit = () => { const s = Math.min(innerWidth / 1920, (innerHeight - 44) / 1080); stage.style.transform = `translate(-50%,-50%) scale(${s})`; stage.style.marginTop = '-22px'; };
  const q = new URLSearchParams(location.search);
  if (q.has('export')) { document.body.classList.add('export'); stage.style.left = stage.style.top = '0'; }
  else { addEventListener('resize', fit); fit(); }
  if (q.has('speed')) setRate(+q.get('speed'));
  seekNow(q.has('k') ? beats[+q.get('k')][1] : +(q.get('t') || 0));
  if (q.has('play')) setPlay(true);
};

/* shared helpers */
window.SK = {
  clamp: x => x < 0 ? 0 : x > 1 ? 1 : x,
  fade: (t, a, d) => SK.clamp((t - a) / d),
  expoOut: x => (x = SK.clamp(x), x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  expoIn: x => (x = SK.clamp(x), x === 0 ? 0 : Math.pow(2, 10 * x - 10)),
  quadInOut: x => (x = SK.clamp(x), x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  cubicOut: x => (x = SK.clamp(x), 1 - Math.pow(1 - x, 3)),
  rng: seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647,   // deterministic noise for shapes
};
