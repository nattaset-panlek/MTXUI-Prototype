/* PulseClock: the pulse timing on its own, not bound to anything.
 * 5.2 s at 60 fps (312 frames), the hit at 0.8 s, the same timing as VFX Block Break A-D.
 * Pulse.sample(t) gives plain 0..1 signals you can bind to any parameter later:
 *   beat   heartbeat, sharp rise then soft fall, with a smaller second beat
 *   hit    impact surge, 1 at the hit and falling off fast
 *   flow   stream after the hit, eases in, holds, then slows down to 0 by about 4.2 s
 *   stage  'rest' | 'surge' | 'flow' | 'slow'
 *   beatIndex  which beat in BEATS is the latest (-1 before the first)
 * The beats loop: gaps are short after the hit, then grow back to the resting gap, so the
 * next beat (0.48 + 5.2) closes the loop. Signals at 5.2 s equal those at 0 s.
 */
(function () {
  'use strict';

  const FPS = 60;
  const DURATION = 5.2;
  const FRAMES = Math.round(DURATION * FPS);   // 312
  const HIT = 0.8;
  const BEATS = [0.48, 1.1, 1.46, 1.89, 2.41, 3.03, 3.78, 4.68];

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const wrap = (t) => (t >= 0 && t < DURATION ? t : ((t % DURATION) + DURATION) % DURATION);

  function beatShape(x) {
    const one = (y) => (y <= 0 ? 0 : (1 - Math.exp(-y / 0.02)) * Math.exp(-y / 0.11));
    return (one(x) + 0.55 * one(x - 0.17)) / 0.78;
  }

  function sample(tIn) {
    const t = tIn >= DURATION && tIn - DURATION < 1e-9 ? DURATION : wrap(tIn);
    const dt = t - HIT;
    let beat = 0, beatIndex = -1;
    for (let i = 0; i < BEATS.length; i++) {
      beat += beatShape(t - BEATS[i]) + beatShape(t - BEATS[i] + DURATION);
      if (t >= BEATS[i]) beatIndex = i;
    }
    const hit = dt >= 0 ? Math.exp(-dt / 0.22) : 0;
    const flow = dt >= 0 ? smooth(0, 0.15, dt) * (1 - smooth(0.9, 4.2, dt)) : 0;
    const stage = dt < 0 ? 'rest' : dt < 0.35 ? 'surge' : dt < 1.6 ? 'flow' : dt < 3.6 ? 'slow' : 'rest';
    return { t, frame: Math.round(t * FPS), beat: clamp(beat, 0, 1.2), hit, flow, stage, beatIndex };
  }

  window.Pulse = { FPS, DURATION, FRAMES, HIT, BEATS, sample, beatShape };
})();
