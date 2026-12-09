/* MTX transition library: picker, playback, controller input, snippet export. */
(() => {
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), scene = $('#scene');
  const st = { idx: 0, speed: 1, anims: [], master: null, total: 0, dir: 1 };

  /* ---- fit the 1920x1080 stage ---- */
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transformOrigin = '50% 50%';
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  addEventListener('resize', fit); fit();

  /* ---- list ---- */
  const list = $('#list');
  GROUPS.forEach((g, gi) => {
    const h = document.createElement('div'); h.className = 'list__grp'; h.textContent = g; list.appendChild(h);
    TRANSITIONS.forEach((t, i) => {
      if (t.group !== gi) return;
      const b = document.createElement('button'); b.className = 'item'; b.dataset.i = i;
      b.innerHTML = `<span class="item__no">${String(i + 1).padStart(2, '0')}</span><span class="item__name">${t.name}</span>`;
      b.onclick = () => { select(i); play(1); };
      list.appendChild(b);
    });
  });

  /* ---- build scene + create animations paused at frame 0 ---- */
  function prepare() {
    const t = TRANSITIONS[st.idx];
    st.anims.forEach(a => a.cancel());
    scene.innerHTML = SCENES[t.scene]();
    const c = { root: scene, A: scene.querySelector('.scr--a,.pane--a'), B: scene.querySelector('.scr--b,.pane--b') };
    t.run(c);
    st.anims = scene.getAnimations({ subtree: true });
    st.total = Math.max(...st.anims.map(a => a.effect.getComputedTiming().endTime));
    st.master = scene.animate([{ opacity: 1 }, { opacity: 1 }], { duration: st.total, fill: 'both' });
    st.anims.push(st.master);
    st.anims.forEach(a => { a.pause(); a.currentTime = 0; });
    st.dir = 1;
    $('#mDur').textContent = (st.total / 1000).toFixed(2) + ' s';
  }
  function play(dir) {
    prepare();
    st.dir = dir;
    st.anims.forEach(a => {
      a.playbackRate = dir * st.speed;
      a.play();
      if (dir < 0) a.currentTime = st.total;
    });
    $('#bRev').classList.toggle('is-on', dir < 0);
  }
  function playOrResume() {
    const m = st.master;
    if (m && m.playState === 'paused' && m.currentTime === 0 && st.dir > 0) st.anims.forEach(a => { a.playbackRate = st.speed; a.play(); });
    else play(1);
    $('#bRev').classList.remove('is-on');
  }
  function setSpeed(v) {
    st.speed = Math.min(2, Math.max(0.25, Math.round(v * 20) / 20));
    $('#speed').value = st.speed; $('#speedV').textContent = st.speed + 'x';
    st.anims.forEach(a => a.updatePlaybackRate(st.dir * st.speed));
  }

  /* ---- panel text ---- */
  const camel = id => id.replace(/-(\w)/g, (_, ch) => ch.toUpperCase());
  function snippet(t) {
    const used = [...new Set(['out', ...t.eases])];
    const src = t.run.toString();
    const css = used.map(k => `  --mtx-ease-${k.toLowerCase()}: ${E[k]};`).join('\n');
    return `/* MTX transition: ${t.name} | ${Math.round(st.total)} ms
   ${t.ref}
   Use for: ${t.use}
   c = { root: 1920x1080 container, A: outgoing screen or pane, B: incoming one }
   Scene markup used in the demo: transitions/library.js SCENES.${t.scene}
   Reverse = set every animation's playbackRate to -1 from the end. */

/* CSS easing tokens */
:root{
${css}
}

/* JS, Web Animations API, no library */
const E = ${JSON.stringify(E, null, 2)};
${tw.toString()}
${seq.toString()}
${cut.toString()}
${fx.toString()}
${/rng\(/.test(src) ? rng.toString() + '\n' : ''}
const ${camel(t.id)} = ${src};

/* usage: ${camel(t.id)}({ root, A, B }); then root.getAnimations({ subtree: true }) to pause, speed up or reverse */`;
  }
  function select(i) {
    st.idx = (i + TRANSITIONS.length) % TRANSITIONS.length;
    const t = TRANSITIONS[st.idx];
    document.querySelectorAll('.item').forEach(b => b.classList.toggle('is-on', +b.dataset.i === st.idx));
    document.querySelector(`.item[data-i="${st.idx}"]`).scrollIntoView({ block: 'nearest' });
    $('#mGroup').textContent = GROUPS[t.group];
    $('#mName').textContent = t.name;
    $('#mRef').textContent = t.ref;
    $('#mUse').textContent = t.use;
    $('#mEase').innerHTML = t.eases.map(k => `<div class="ease"><b>${({ out: 'Expo out', in: 'Expo in', inOut: 'Expo in out', snap: 'Snap', lin: 'Linear', step: 'Stepped' })[k]}</b><code>${E[k]}</code></div>`).join('');
    prepare();
    $('#steps').innerHTML = [...t.steps, [Math.round(st.total), 'End, everything at rest']].map(([ms, txt]) => `<div class="step" data-t="${ms}"><span class="step__t">${ms} ms</span><span>${txt}</span></div>`).join('');
    $('#vptag').textContent = `Demo scene ${t.scene}`;
    $('#code').textContent = snippet(t);
  }

  /* ---- clock + step highlight, text only ---- */
  function tick() {
    if (st.master) {
      const now = Math.max(0, Math.min(st.total, st.master.currentTime || 0));
      $('#clock').innerHTML = `${(now / 1000).toFixed(2)} <small>/ ${(st.total / 1000).toFixed(2)} s</small>`;
      const steps = [...document.querySelectorAll('.step')];
      let cur = -1; steps.forEach((s, k) => { if (+s.dataset.t <= now + 0.5) cur = k; });
      steps.forEach((s, k) => { s.classList.toggle('is-now', k === cur && now > 0); s.classList.toggle('is-done', k < cur); });
    }
    pollPad();
    requestAnimationFrame(tick);
  }

  /* ---- copy ---- */
  function copy() {
    const txt = $('#code').textContent;
    const done = () => { $('#toast').classList.add('is-on'); setTimeout(() => $('#toast').classList.remove('is-on'), 1200); };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
  }

  /* ---- input ---- */
  const act = {
    prev: () => select(st.idx - 1), next: () => select(st.idx + 1),
    play: playOrResume, replay: () => play(1), rev: () => play(-1), reset: prepare,
    slower: () => setSpeed(st.speed - 0.25), faster: () => setSpeed(st.speed + 0.25), copy
  };
  $('#bPlay').onclick = act.play; $('#bReplay').onclick = act.replay; $('#bRev').onclick = act.rev; $('#bCopy').onclick = copy;
  $('#speed').oninput = e => setSpeed(+e.target.value);
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow')) return;
    const k = e.key.toLowerCase();
    const map = { arrowup: 'prev', arrowleft: 'prev', arrowdown: 'next', arrowright: 'next', enter: 'play', ' ': 'play', a: 'play',
      x: 'replay', r: 'replay', y: 'rev', v: 'rev', b: 'reset', escape: 'reset', q: 'slower', '[': 'slower', e: 'faster', ']': 'faster', c: 'copy' };
    if (map[k]) { e.preventDefault(); act[map[k]](); }
  });
  const PAD = { 0: 'play', 1: 'reset', 2: 'replay', 3: 'rev', 4: 'slower', 5: 'faster', 9: 'copy', 12: 'prev', 13: 'next', 14: 'prev', 15: 'next' };
  let prevBtns = {}, stickAt = 0;
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      for (const b in PAD) {
        const down = p.buttons[b] && p.buttons[b].pressed;
        if (down && !prevBtns[b]) act[PAD[b]]();
        prevBtns[b] = down;
      }
      const y = p.axes[1] || 0, now = performance.now();
      if (Math.abs(y) > 0.6 && now - stickAt > 220) { stickAt = now; act[y > 0 ? 'next' : 'prev'](); }
      break;
    }
  }

  select(0);
  requestAnimationFrame(tick);
  window.__mtxTransitions = { select, play, st };
})();
