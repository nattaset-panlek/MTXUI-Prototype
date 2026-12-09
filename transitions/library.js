/* MTX transition library: helpers, mock scenes, and 14 transitions.
   Every transition is plain Web Animations API, so speed and reverse are just playbackRate.
   The helpers below (E, tw, seq, cut, fx) are copied into every "Copy CSS/JS" snippet. */

const E = {
  out:   'cubic-bezier(0.16, 1, 0.3, 1)',     // expo out: hard stop, the default feel
  in:    'cubic-bezier(0.7, 0, 0.84, 0)',     // expo in: exits
  inOut: 'cubic-bezier(0.87, 0, 0.13, 1)',    // expo in-out: full-screen wipes
  snap:  'cubic-bezier(0.2, 0.9, 0.1, 1)',    // quick snap for chips and pops
  lin:   'linear',
  step:  'steps(2, end)'                      // stepped, for glitchy tile builds
};
/* one animation, held at both ends */
function tw(el, k, d, delay = 0, ease = 'out') {
  return el.animate(k, { duration: d, delay, easing: E[ease] || ease, fill: 'both' });
}
/* several phases on ONE element: frames = [[ms, {props}, easeToNext], ...] */
function seq(el, frames, delay = 0) {
  const total = frames[frames.length - 1][0];
  return el.animate(frames.map(([t, p, e]) => Object.assign({ offset: t / total, easing: E[e] || e || 'linear' }, p)),
    { duration: total, delay, fill: 'both' });
}
/* hard cut: show (or hide) an element at a moment */
function cut(el, at, show = true) {
  const a = show ? 'hidden' : 'visible', b = show ? 'visible' : 'hidden';
  return el.animate([{ visibility: a }, { visibility: b }], { duration: 1, delay: at, fill: 'both' });
}
/* absolutely placed fx layer with inline style */
function fx(parent, css) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;pointer-events:none;' + css;
  parent.appendChild(d);
  return d;
}

/* ================= mock scenes ================= */
const IMG = '../mtx/assets/img/';
const foot = '<div class="scr__foot"><span class="gl gl--a">A</span>Select<span class="gl gl--b">B</span>Back</div>';
function screen({ cls = '', bg, kicker, title, body = '', fighter = '', extra = '' }) {
  return `<div class="scr ${cls}">
    <div class="scr__bg" style="background-image:url(${IMG}${bg})"></div>
    ${fighter ? `<img class="scr__fighter" src="${IMG}${fighter}" alt="">` : ''}
    <div class="scr__head"><div class="scr__kicker">${kicker}</div><div class="scr__title">${title}</div></div>
    ${extra}<div class="scr__body">${body}</div>${foot}</div>`;
}
const tile = ([name, meta, img, cover], f) =>
  `<div class="tile${f ? ' is-f' : ''}"><div class="tile__img" style="background-image:url(${IMG}${img});${cover ? 'inset:0 0 76px;background-size:cover' : ''}"></div><div class="tile__txt"><b>${name}</b><span>${meta}</span></div></div>`;
const grid = (list, f = -1) => `<div class="grid">${list.map((t, i) => tile(t, i === f)).join('')}</div>`;

const CAREER = [['Fight Night', 'Lumpinee Week 4', 'map-mtx-arena.webp', 1], ['Training', 'Clinch drills', 'event-boxing-training-hd.webp', 1],
  ['Press', 'Interview today', 'event-press-conference.webp', 1], ['Team', '3 coaches', 'event-corner-team-hd.webp', 1]];
const GEAR = [['Hero Glove', 'Epic', 'glove1-hero.webp'], ['MTX26 Glove', 'Rare', 'store-glove-mtx26.webp'], ['Seux Shorts', 'Rare', 'pack-seux-shorts.webp'],
  ['Seux Glove', 'Common', 'pack-seux-glove.webp'], ['Coin Pack', '500 Coins', 'pack-coins.webp'], ['Wraps', 'Common', 'fist.webp'],
  ['Skin A', 'Epic', 'skin-a.webp'], ['Skin B', 'Rare', 'skin-b.webp']];
const INV = [['Skin B', 'Owned', 'skin-b.webp'], ['Wraps', 'Owned 3', 'fist.webp'], ['Hero Glove', 'Equipped', 'glove1-hero.webp'], ['Coin Pack', 'Unopened', 'pack-coins.webp'],
  ['Seux Glove', 'Owned', 'pack-seux-glove.webp'], ['Skin A', 'New', 'skin-a.webp'], ['MTX26 Glove', 'Owned', 'store-glove-mtx26.webp'], ['Seux Shorts', 'Owned', 'pack-seux-shorts.webp']];
const RAR = { Epic: '#6100ff', Rare: '#f6df2f', Common: '#acacbb' };
const card = ([name, rar, img]) => `<div class="card"><div class="card__rar" style="background:${RAR[rar] || '#fff7e1'}"></div><div class="card__img" style="background-image:url(${IMG}${img})"></div><div class="card__txt"><b>${name}</b><span>${rar}</span></div></div>`;
const roll = (d, from = 0, loop = 1, h) => `<span class="roll__col" data-d="${d}" data-from="${from}" data-loop="${loop}" data-h="${h}">${'01234567890123456789'.split('').map(n => `<span>${n}</span>`).join('')}</span>`;
const rollNum = (n, h) => `<span class="roll">${String(n).split('').map(d => roll(+d, 0, 1, h)).join('')}</span>`;
const row = (k, v) => `<div class="row"><span>${k}</span><b>${v}</b></div>`;

const MAIN = screen({ cls: 'scr--a', bg: 'bg-lobby.webp', kicker: 'MTX 26', title: 'MAIN MENU', fighter: 'fighter-samart.webp',
  body: '<div class="menu"><div>PLAY</div><div class="is-f">CAREER</div><div>LOADOUT</div><div>STORE</div><div>SETTINGS</div></div>' });
const CAREER_SCR = screen({ cls: 'scr--b', bg: 'bg-gym.webp', kicker: 'Season 1 Week 4', title: 'CAREER', body: grid(CAREER, 0) });

const SCENES = {
  screens: () => MAIN + CAREER_SCR,
  tabs: () => screen({ bg: 'bg-locker.webp', kicker: 'Fighter', title: 'LOADOUT',
    extra: '<div class="tabs"><div class="tab is-on">GEAR</div><div class="tab">INVENTORY</div><div class="tab">SKILLS</div></div>',
    body: `<div class="pane pane--a" style="position:absolute;inset:0">${grid(GEAR, 0)}</div><div class="pane pane--b" style="position:absolute;inset:0">${grid(INV, 0)}</div>` }),
  side: () => screen({ bg: 'store-bg.webp', kicker: 'Store', title: 'GLOVES', body: grid(GEAR, 1) }) +
    `<div class="panel"><div class="panel__lead"></div><div class="panel__in"><div class="panel__title">MTX26 GLOVE</div>
      <div class="panel__img" style="background-image:url(${IMG}store-glove-mtx26.webp)"></div>
      ${row('Rarity', 'RARE')}${row('Power', '+12')}${row('Guard', '+8')}<div class="cta"><span class="gl gl--a">A</span>Equip</div></div></div>`,
  bar: () => screen({ bg: 'result-arena.jpg', kicker: '', title: '', body: '' }) +
    `<div class="bug"><div class="bug__n">SAMART</div><div class="bug__s">2<span class="tri"></span>1</div><div class="bug__n">KAEW</div><div class="bug__t">R2 01:42</div></div>
     <div class="bug__ext"><span class="bug__chip"></span>COUNTER BONUS <b>+120</b></div>`,
  split: () => screen({ bg: 'bg-gym.webp', kicker: 'Compare', title: 'FIGHTERS' }) +
    `<div class="split split--l"><div class="split__edge"></div><div class="split__name">SAMART</div>${row('Power', '84')}${row('Speed', '77')}${row('Guard', '81')}${row('Clinch', '90')}</div>
     <div class="split split--r"><div class="split__edge"></div><div class="split__name">KAEW</div>${row('Power', '88')}${row('Speed', '72')}${row('Guard', '76')}${row('Clinch', '83')}</div>
     <div class="split__vs">VS</div>`,
  cards: () => screen({ bg: 'store-bg.webp', kicker: 'Season Reward', title: 'UNLOCKED' }) +
    `<div class="marker"></div><div class="cards">${GEAR.map(card).join('')}</div>`,
  stats: () => screen({ bg: 'result-arena.jpg', kicker: 'Round 3', title: 'RESULT' }) +
    `<div class="score"><div class="score__n">SAMART</div><div class="score__s"><span class="roll">${roll(3, 2, 0, 130)}</span><span class="tri"></span><span class="roll">${roll(2, 2, 0, 130)}</span></div><div class="score__n">KAEW</div></div>
     <div class="stats">${row('XP Gained', rollNum(1250, 60))}${row('Coins', rollNum(340, 60))}${row('Rank Points', rollNum(24, 60))}</div>`,
  modal: () => MAIN + `<div class="dim"></div><div class="modal"><div class="modal__band">MATCH FOUND</div><div class="modal__in">
      <div class="modal__kick">Ranked Bout</div><div class="modal__opp"><img src="${IMG}avatar.webp" alt=""><div><b>KAEW</b><span>Rank 18 Lumpinee</span></div></div></div>
      <div class="modal__hint"><span class="gl gl--a">A</span>Accept<span class="gl gl--b" style="margin-left:18px">B</span>Decline</div></div>`,
  toast: () => CAREER_SCR + `<div class="toastx"><div class="toastx__blk"></div><div class="toastx__txt"><small>QUEST COMPLETE</small><b>WIN 3 BOUTS</b></div></div>`,
  plate: () => MAIN + CAREER_SCR + '<div class="plate"><div class="plate__mark">MTX</div><div class="plate__sub">LOADING CAREER</div></div>'
};

/* small deterministic random so Replay looks the same */
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

/* ================= transitions ================= */
const GROUPS = ['Screen to screen', 'Tab switch', 'Panel open', 'Item reveal', 'Overlay in and out'];

const TRANSITIONS = [
/* ---------- SCREEN TO SCREEN ---------- */
{ id: 'triangle-wipe', group: 0, name: 'Triangle Mega Wipe', scene: 'screens',
  ref: 'Giant downward triangle drops over the frame; the next screen opens through a widening V.',
  use: 'Main menu to a mode hub, chapter or section intro.',
  eases: ['inOut', 'out'],
  steps: [[0, 'Gold triangle drops from above and grows to cover the screen'], [420, 'Cut: old screen hidden'], [420, 'New screen opens through a V mask from the top centre'],
    [640, 'Title slides down into place'], [700, 'Tiles pop in left to right, 50 ms apart']],
  run: function (c) {
    const tri = fx(c.root, 'left:-480px;top:0;width:2880px;height:1080px;background:#f6df2f;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;z-index:5');
    tw(tri, [{ transform: 'translateY(-100%) scale(1)' }, { transform: 'translateY(0) scale(2.2)' }], 420, 0, 'inOut');
    cut(c.A, 420, false);
    c.B.style.zIndex = 6;
    tw(c.B, [{ clipPath: 'polygon(50% 0,50% 0,50% 0)' }, { clipPath: 'polygon(-90% 0,190% 0,50% 320%)' }], 560, 420, 'out');
    cut(tri, 1000, false);
    tw(c.B.querySelector('.scr__head'), [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, 640, 'out');
    c.B.querySelectorAll('.tile').forEach((t, i) =>
      tw(t, [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200, 700 + i * 50, 'snap'));
  } },

{ id: 'square-fill', group: 0, name: 'Square Scale Fill', scene: 'screens',
  ref: 'A small square pops in at the centre, then scales up to fill the frame and becomes the next background.',
  use: 'Hard switch to a new mode, a big event, a knockdown or win flash.',
  eases: ['snap', 'inOut', 'out'],
  steps: [[0, 'Gold square pops in at the centre'], [140, 'Square holds still for a beat'], [220, 'Square scales up to cover the whole frame'],
    [600, 'Cut: old screen hidden, new screen fades in with a 4 percent settle'], [760, 'Square fades away under the new screen']],
  run: function (c) {
    const sq = fx(c.root, 'left:880px;top:460px;width:160px;height:160px;background:#f6df2f;z-index:5');
    seq(sq, [[0, { transform: 'scale(0) rotate(0deg)' }, 'snap'], [140, { transform: 'scale(1) rotate(0deg)' }], [220, { transform: 'scale(1) rotate(0deg)' }, 'inOut'],
      [600, { transform: 'scale(15) rotate(90deg)', opacity: 1 }], [760, { transform: 'scale(15) rotate(90deg)', opacity: 1 }, 'out'], [1000, { transform: 'scale(15) rotate(90deg)', opacity: 0 }]]);
    cut(c.A, 600, false);
    c.B.style.zIndex = 6;
    tw(c.B, [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], 400, 600, 'out');
  } },

{ id: 'tile-assembly', group: 0, name: 'Pixel Tile Assembly', scene: 'screens',
  ref: 'Small gold, cream and dark blocks pop in scattered, fill the frame, then fall away to leave the new layout.',
  use: 'First entry into a busy screen, loading into a hub, a glitchy energetic cut.',
  eases: ['step', 'snap'],
  steps: [[0, '84 blocks pop in at random, stepped timing over 360 ms'], [420, 'Cut: old screen hidden behind the full block wall'],
    [440, 'Blocks drop out in a new random order'], [820, 'Tiles of the new screen pop in, 40 ms apart']],
  run: function (c) {
    const r = rng(7), cols = ['#070b12', '#070b12', '#0b1018', '#f6df2f', '#fff7e1'];
    c.B.style.zIndex = 1; c.A.style.zIndex = 2;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 12; x++) {
      const b = fx(c.root, `left:${x * 160}px;top:${y * 155}px;width:161px;height:156px;background:${cols[Math.floor(r() * cols.length)]};z-index:5`);
      tw(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 60, r() * 360, 'step');
      tw(b, [{ opacity: 1 }, { opacity: 0 }], 60, 440 + r() * 360, 'step');
    }
    cut(c.A, 420, false);
    c.B.querySelectorAll('.tile').forEach((t, i) =>
      tw(t, [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200, 820 + i * 40, 'snap'));
  } },

/* ---------- TAB SWITCH ---------- */
{ id: 'push-card', group: 1, name: 'Push Card with Edge Stripe', scene: 'tabs',
  ref: 'A cream card wipes in sideways with a gold card on its heel, then both push out and leave the new content behind.',
  use: 'LB and RB tab change, stat card swap.',
  eases: ['in', 'snap', 'inOut', 'out'],
  steps: [[0, 'Old tab content slides 120 px left and fades'], [0, 'Tab chips swap colour in 150 ms'], [60, 'Cream card wipes in from the right'],
    [130, 'Gold card follows 70 ms behind, a cream strip stays on its leading edge'], [330, 'Cut: new content under the cards'],
    [330, 'Both cards push out to the left']],
  run: function (c) {
    const tabs = c.root.querySelectorAll('.tab');
    tw(tabs[0], [{ background: '#fff7e1', color: '#16181f' }, { background: 'rgb(11 16 24 / .8)', color: '#acacbb' }], 150, 0, 'snap');
    tw(tabs[1], [{ background: 'rgb(11 16 24 / .8)', color: '#acacbb' }, { background: '#fff7e1', color: '#16181f' }], 150, 0, 'snap');
    tw(c.A, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-120px)', opacity: 0 }], 240, 0, 'in');
    cut(c.B, 330);
    const box = fx(c.root, 'left:96px;top:330px;width:1728px;height:610px;overflow:hidden;z-index:5');
    const cream = fx(box, 'inset:0;background:#fff7e1');
    const gold = fx(box, 'inset:0;background:#f6df2f;border-left:14px solid #fff7e1');
    seq(cream, [[0, { transform: 'translateX(100%)' }, 'snap'], [270, { transform: 'translateX(0)' }, 'inOut'], [560, { transform: 'translateX(-100%)' }]], 60);
    seq(gold, [[0, { transform: 'translateX(100%)' }, 'snap'], [200, { transform: 'translateX(0)' }, 'inOut'], [490, { transform: 'translateX(-100%)' }]], 130);
    tw(c.B, [{ transform: 'translateX(60px)' }, { transform: 'none' }], 320, 330, 'out');
  } },

{ id: 'chip-swap', group: 1, name: 'Colour Chip Swap', scene: 'tabs',
  ref: 'The tab chip snaps colour and the content cuts at once; each new tile is filled with gold that drains away.',
  use: 'Fast tab change where speed matters more than show, filters, sort toggles.',
  eases: ['snap', 'in'],
  steps: [[0, 'New tab flashes gold, then settles to cream; old tab drops to dark'], [0, 'Cut: old content gone, new content on'],
    [0, 'Each new tile starts fully gold'], [60, 'Gold drains to the right, 25 ms stagger per tile']],
  run: function (c) {
    const tabs = c.root.querySelectorAll('.tab');
    tw(tabs[0], [{ background: '#fff7e1', color: '#16181f' }, { background: 'rgb(11 16 24 / .8)', color: '#acacbb' }], 120, 0, 'snap');
    seq(tabs[1], [[0, { background: '#f6df2f', color: '#16181f' }, 'snap'], [220, { background: '#fff7e1', color: '#16181f' }]]);
    cut(c.A, 0, false); cut(c.B, 0);
    c.B.querySelectorAll('.tile').forEach((t, i) => {
      const f = fx(t, 'inset:0;background:#f6df2f;transform-origin:100% 50%;z-index:3');
      tw(f, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], 230, 60 + i * 25, 'in');
    });
  } },

/* ---------- PANEL OPEN ---------- */
{ id: 'lead-block', group: 2, name: 'Lead Block then Content', scene: 'side',
  ref: 'A solid block with a triangle mark stretches out first; the title and rows slide out from behind it.',
  use: 'Item detail side panel, compare drawer, info panels.',
  eases: ['out', 'snap'],
  steps: [[0, 'Grid behind dims to 35 percent and shifts 40 px left'], [0, 'Panel body slides in from the right'],
    [60, 'Gold lead bar grows from a thin line to full width'], [300, 'Title slides out from behind the bar'], [360, 'Image and rows slide in, 50 ms apart']],
  run: function (c) {
    const panel = c.root.querySelector('.panel');
    tw(c.root.querySelector('.scr__body'), [{ opacity: 1, transform: 'none' }, { opacity: .35, transform: 'translateX(-40px)' }], 400, 0, 'out');
    tw(panel, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 340, 0, 'out');
    seq(panel.querySelector('.panel__lead'), [[0, { transform: 'scaleX(.004) scaleY(0)', transformOrigin: '100% 50%' }, 'out'],
      [80, { transform: 'scaleX(.004) scaleY(1)', transformOrigin: '100% 50%' }, 'out'], [320, { transform: 'scaleX(1) scaleY(1)', transformOrigin: '100% 50%' }]], 60);
    tw(panel.querySelector('.panel__title'), [{ transform: 'translateX(-60px)', opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { transform: 'none', opacity: 1, clipPath: 'inset(0 0 0 0)' }], 260, 300, 'out');
    [...panel.querySelectorAll('.panel__img,.row,.cta')].forEach((el, i) =>
      tw(el, [{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, 360 + i * 50, 'out'));
  } },

{ id: 'bar-extension', group: 2, name: 'Bar Extension', scene: 'bar',
  ref: 'A compact header bar grows a sub bar out of its edge, holds, then pulls it back in.',
  use: 'Inline detail, live fight notices, small toasts tied to a HUD element.',
  eases: ['out', 'in'],
  steps: [[0, 'A 4 px line drops under the bar'], [100, 'Line stretches right into the sub bar'], [260, 'Red chip and text slide out of the left edge'],
    [1500, 'Hold ends: text tucks back left'], [1640, 'Sub bar shrinks back to the line'], [1860, 'Line lifts away']],
  run: function (c) {
    const ext = c.root.querySelector('.bug__ext');
    seq(ext, [[0, { transform: 'scaleX(.01) scaleY(0)', transformOrigin: '0 0' }, 'out'], [100, { transform: 'scaleX(.01) scaleY(1)', transformOrigin: '0 0' }, 'out'],
      [400, { transform: 'scaleX(1) scaleY(1)', transformOrigin: '0 0' }], [1640, { transform: 'scaleX(1) scaleY(1)', transformOrigin: '0 0' }, 'in'],
      [1860, { transform: 'scaleX(.01) scaleY(1)', transformOrigin: '0 0' }, 'in'], [1960, { transform: 'scaleX(.01) scaleY(0)', transformOrigin: '0 0' }]]);
    [...ext.children].forEach((el, i) => seq(el, [[0, { transform: 'translateX(-30px)', opacity: 0 }, 'out'], [220, { transform: 'none', opacity: 1 }],
      [1240, { transform: 'none', opacity: 1 }, 'in'], [1380, { transform: 'translateX(-30px)', opacity: 0 }]], 260 + i * 40));
  } },

{ id: 'split-columns', group: 2, name: 'Split Columns', scene: 'split',
  ref: 'Two panels slide in from opposite edges toward the centre while thin gold bars hold the outer edges.',
  use: 'Versus screen, fighter compare, before and after stats.',
  eases: ['snap', 'out'],
  steps: [[0, 'Gold edge bars grow top to bottom at both sides'], [80, 'Left and right panels slide in, mirrored'],
    [380, 'VS drops in from 140 percent scale'], [420, 'Stat rows appear from the outside in, 40 ms apart']],
  run: function (c) {
    const [l, r] = c.root.querySelectorAll('.split');
    c.root.querySelectorAll('.split__edge').forEach(e => tw(e, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 140, 0, 'snap'));
    tw(l, [{ transform: 'translateX(-110%)' }, { transform: 'none' }], 420, 80, 'out');
    tw(r, [{ transform: 'translateX(110%)' }, { transform: 'none' }], 420, 80, 'out');
    tw(c.root.querySelector('.split__vs'), [{ transform: 'translate(-50%,-50%) scale(1.4)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], 240, 380, 'snap');
    [l, r].forEach((p, s) => p.querySelectorAll('.row,.split__name').forEach((el, i) =>
      tw(el, [{ transform: `translateX(${s ? 40 : -40}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 220, 420 + i * 40, 'out')));
  } },

/* ---------- ITEM REVEAL ---------- */
{ id: 'lineup-stagger', group: 3, name: 'Lineup Stagger', scene: 'cards',
  ref: 'The title lands, a triangle marker drops onto its anchor, then cards pop in row by row.',
  use: 'Reward grids, store shelves, roster and inventory lists.',
  eases: ['out', 'snap'],
  steps: [[0, 'Title slides in from the left'], [140, 'Triangle marker drops onto the first card'], [260, 'Row 1 cards pop from 90 percent, 50 ms apart'],
    [460, 'Row 2 follows']],
  run: function (c) {
    tw(c.root.querySelector('.scr__head'), [{ transform: 'translateX(-80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 300, 0, 'out');
    tw(c.root.querySelector('.marker'), [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200, 140, 'out');
    c.root.querySelectorAll('.card').forEach((el, i) =>
      tw(el, [{ transform: 'translateY(24px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200, 260 + i * 50 + Math.floor(i / 4) * 0, 'snap'));
  } },

{ id: 'number-roll', group: 3, name: 'Number Roll and Marker Flip', scene: 'stats',
  ref: 'Score digits roll to the new value while the triangle between them flips to point at the leader.',
  use: 'Match result, XP and coin gains, rank change, live score.',
  eases: ['snap', 'out'],
  steps: [[0, 'Score panel holds 2 to 2'], [200, 'Left digit rolls up to 3 in 260 ms'], [200, 'Triangle flips 180 degrees toward the leader'],
    [300, 'Stat rows slide in, 80 ms apart'], [420, 'Each number spins one full lap and lands, digits 60 ms apart']],
  run: function (c) {
    const tri = c.root.querySelector('.score .tri');
    tw(tri, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], 240, 200, 'snap');
    c.root.querySelectorAll('.stats .row').forEach((el, i) =>
      tw(el, [{ transform: 'translateX(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, 300 + i * 80, 'out'));
    c.root.querySelectorAll('.roll__col').forEach((col, i) => {
      const h = +col.dataset.h, from = +col.dataset.from * h, to = (+col.dataset.d + 10 * +col.dataset.loop) * h;
      const score = h > 100;
      tw(col, [{ transform: `translateY(${-from}px)` }, { transform: `translateY(${-to}px)` }], score ? 260 : 800, score ? 200 : 420 + i * 60, score ? 'snap' : 'out');
    });
  } },

{ id: 'line-sweep', group: 3, name: 'Line Sweep Reveal', scene: 'cards',
  ref: 'A thin glowing line travels across on a slant; each card is revealed the moment the line passes it.',
  use: 'Premium reveals, store featured row, season pass unlocks.',
  eases: ['lin', 'out'],
  steps: [[0, 'Glowing gold line enters from the left at a 20 degree slant'], [0, 'Line crosses the screen at constant speed over 900 ms'],
    [120, 'Each card wipes open left to right as the line reaches it, with a short bright flash']],
  run: function (c) {
    const line = fx(c.root, 'left:0;top:-200px;width:6px;height:1480px;background:#fff7e1;box-shadow:0 0 18px 6px #f6df2f,0 0 60px 12px rgb(246 223 47 / .5);z-index:6');
    tw(line, [{ transform: 'translateX(-200px) rotate(20deg)' }, { transform: 'translateX(2200px) rotate(20deg)' }], 900, 0, 'lin');
    c.root.querySelectorAll('.card').forEach(el => {
      const y = el.offsetTop + 330 + el.offsetHeight / 2, x = el.offsetLeft + 96 + (y - 540) * Math.tan(20 * Math.PI / 180);
      const at = (x + 200) / 2400 * 900;
      tw(el, [{ clipPath: 'inset(0 100% 0 0)', filter: 'brightness(2.2)' }, { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' }], 340, at, 'out');
    });
  } },

/* ---------- OVERLAY IN AND OUT ---------- */
{ id: 'line-bookend', group: 4, name: 'Thin Line Bookend', scene: 'modal',
  ref: 'The overlay starts as a thin vertical line, opens to full size, holds, then closes back to the line and vanishes.',
  use: 'Match found, confirm dialogs, any modal. Gives every popup the same start and finish.',
  eases: ['out', 'in'],
  steps: [[0, 'Screen dims to 72 percent'], [0, 'A 3 px line grows top to bottom at the centre'], [120, 'Line opens sideways into the full panel'],
    [360, 'Band, kicker, opponent and hint fade up, 60 ms apart'], [1500, 'Hold ends: content fades out'], [1620, 'Panel closes back to the line'],
    [1860, 'Line shrinks away, dim clears']],
  run: function (c) {
    const m = c.root.querySelector('.modal');
    seq(c.root.querySelector('.dim'), [[0, { opacity: 0 }, 'out'], [200, { opacity: 1 }], [1860, { opacity: 1 }, 'out'], [2060, { opacity: 0 }]]);
    seq(m, [[0, { transform: 'scale(.003,0)' }, 'out'], [120, { transform: 'scale(.003,1)' }, 'out'], [440, { transform: 'scale(1,1)' }],
      [1620, { transform: 'scale(1,1)' }, 'in'], [1860, { transform: 'scale(.003,1)' }, 'in'], [1960, { transform: 'scale(.003,0)' }]]);
    [...m.querySelectorAll('.modal__band,.modal__kick,.modal__opp,.modal__hint')].forEach((el, i) =>
      seq(el, [[0, { opacity: 0, transform: 'translateY(16px)' }, 'out'], [220, { opacity: 1, transform: 'none' }], [1140 - i * 60, { opacity: 1, transform: 'none' }, 'in'],
        [1260 - i * 60, { opacity: 0, transform: 'none' }]], 360 + i * 60));
  } },

{ id: 'block-retract', group: 4, name: 'Block Retract Exit', scene: 'toast',
  ref: 'A banner builds from a line into a solid block with text; to leave, the text tucks in, the block shrinks to an edge tab, then a line, then nothing.',
  use: 'Quest complete, unlock notices, short banners and toasts.',
  eases: ['out', 'in'],
  steps: [[0, 'A 4 px line drops at the right edge'], [100, 'Line stretches left into the gold block'], [200, 'Text slides out from behind the block edge'],
    [1500, 'Hold ends: text tucks back to the right'], [1700, 'Block shrinks to a 24 px edge tab'], [1920, 'Tab thins to a line'], [2040, 'Line lifts away']],
  run: function (c) {
    const o = '100% 0';
    seq(c.root.querySelector('.toastx__blk'), [[0, { transform: 'scaleX(.006) scaleY(0)', transformOrigin: o }, 'out'], [100, { transform: 'scaleX(.006) scaleY(1)', transformOrigin: o }, 'out'],
      [400, { transform: 'scaleX(1) scaleY(1)', transformOrigin: o }], [1700, { transform: 'scaleX(1) scaleY(1)', transformOrigin: o }, 'in'],
      [1920, { transform: 'scaleX(.034) scaleY(1)', transformOrigin: o }, 'in'], [2040, { transform: 'scaleX(.006) scaleY(1)', transformOrigin: o }, 'in'], [2140, { transform: 'scaleX(.006) scaleY(0)', transformOrigin: o }]]);
    seq(c.root.querySelector('.toastx__txt'), [[0, { transform: 'translateX(60px)', opacity: 0, clipPath: 'inset(0 0 0 100%)' }, 'out'],
      [260, { transform: 'none', opacity: 1, clipPath: 'inset(0 0 0 0)' }], [1300, { transform: 'none', opacity: 1, clipPath: 'inset(0 0 0 0)' }, 'in'],
      [1500, { transform: 'translateX(60px)', opacity: 0, clipPath: 'inset(0 0 0 100%)' }]], 200);
  } },

{ id: 'hold-card', group: 4, name: 'Hold Card Wipe', scene: 'plate',
  ref: 'A full plate with a centred mark wipes over the screen, holds while loading, then a cream bar wipes it off to the next screen.',
  use: 'Loading interstitial between big modes, career day change.',
  eases: ['inOut', 'out'],
  steps: [[0, 'Cream bar leads the dark plate in from the left'], [360, 'Cut: next screen placed behind the plate'], [360, 'MTX mark settles from 90 percent'],
    [1300, 'Hold ends: cream bar sweeps again, wiping the plate off'], [1660, 'New screen fully visible']],
  run: function (c) {
    const plate = c.root.querySelector('.plate');
    plate.style.zIndex = 5;
    const bar = fx(c.root, 'left:0;top:0;width:120px;height:1080px;background:#fff7e1;z-index:6');
    seq(plate, [[0, { clipPath: 'inset(0 100% 0 0)' }, 'inOut'], [360, { clipPath: 'inset(0 0 0 0)' }], [1300, { clipPath: 'inset(0 0 0 0)' }, 'inOut'], [1660, { clipPath: 'inset(0 0 0 100%)' }]]);
    seq(bar, [[0, { transform: 'translateX(-120px)' }, 'inOut'], [360, { transform: 'translateX(1920px)' }], [1299, { transform: 'translateX(1920px)' }],
      [1300, { transform: 'translateX(-120px)' }, 'inOut'], [1660, { transform: 'translateX(1920px)' }]]);
    cut(c.B, 360);
    seq(plate.querySelector('.plate__mark'), [[0, { transform: 'scale(.9)', opacity: 0 }, 'out'], [400, { transform: 'none', opacity: 1 }]], 360);
  } }
];
