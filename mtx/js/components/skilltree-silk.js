/* Skill tree "New" look: Astral Silk WebGL ribbons along the tree links (window.MTX_SILK).
   Idea taken from the Astral Silk ribbon prototype (2026-11-27): a soft under-glow pass + N twisted translucent silk sheets
   per link, both batched into one buffer each (2 draw calls) + 1 point-sprite pass for sparks. Colours = the shown style colour.
   One canvas, first child of #s-skilltree .tree (behind .tree__camera), screen sized; it follows the camera translateY.
   Runs only while: look = new, Mastery screen active, tab visible. Pixel ratio capped at 1 x Resolution %.
   WebGL missing / context lost -> onFail() (app.js switches the look back to Old).
   API: enable(on) -> false if WebGL fails | setGraph(nodes, edges) | setStates(map edgeKey -> "on"|"ready"|"off", focusId) | focus(id)
        surge(nodeId, ownedFn) | setColor(hex) | set(key, value) | get() | DEFAULTS | onFail */
(function () {
  "use strict";

  const DEFAULTS = { opacity: 0.85, width: 18, layers: 3, twist: 2.2, rim: 1.4, speed: 1.0, grain: 0.35, glow: 1.0, sparks: 1.0, res: 100, fps: 60 };
  const cfg = { ...DEFAULTS };
  const SEG = 32;

  let canvas = null, gl = null, ready = false, failed = false, on = false;
  let progGlow, progRib, progPt, locG, locR, locP;
  let bufGlowS, bufGlowSt, bufGlowI, bufRibS, bufRibSt, bufRibI, bufPt;
  let glowStateData, ribStateData, glowIdxCount = 0, ribIdxCount = 0, layersBuilt = 0;
  let edges = [];            // {key, from, to, samples[], seed, rt:{a,av,hv,dir,surge}}
  let byNode = new Map();    // node id -> edges touching it
  let focusId = null;
  let colA = [1, .6, .7], colB = [.9, 0, .25], colC = [.4, .03, .12];
  let tgtA = colA.slice(), tgtB = colB.slice(), tgtC = colC.slice();
  let time = 0, last = 0, raf = 0, dirty = true, ratio = 1, W = 1920, H = 1080;
  const sparks = [];
  const MAX_PTS = 260;
  const ptData = new Float32Array(MAX_PTS * 7);
  let screenEl = null, camEl = null, obs = null;

  /* ---------- colour ---------- */
  function hexRgb(hex) {
    const n = parseInt(String(hex || "#e6003f").replace("#", ""), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function rgbHsl([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }
  function hslRgb([h, s, l]) {
    h = ((h % 1) + 1) % 1;
    const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  }
  // style colour -> 3 silk tones: A light + hue nudged one way (rim / core), B the colour, C deeper + nudged the other way (veil edge)
  function setColor(hex) {
    const hsl = rgbHsl(hexRgb(hex));
    tgtB = hslRgb([hsl[0], Math.max(.55, hsl[1]), Math.min(.6, Math.max(.42, hsl[2]))]);
    tgtA = hslRgb([hsl[0] + .045, Math.max(.5, hsl[1] * .9), Math.min(.84, hsl[2] + .3)]);
    tgtC = hslRgb([hsl[0] - .07, Math.max(.6, hsl[1]), Math.max(.2, hsl[2] * .55)]);
  }

  /* ---------- shaders ---------- */
  const PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  // shared: tree px -> clip. u_view = (canvas css w, h, camera ty)
  const VIEW = `uniform vec3 u_view;
    vec4 toClip(vec2 p) { vec2 s = vec2(u_view.x * 0.5 + p.x, u_view.z + p.y); return vec4(s.x / u_view.x * 2.0 - 1.0, 1.0 - s.y / u_view.y * 2.0, 0.0, 1.0); }
    float surgeOf(vec4 st, float u) { float d = st.w >= 0.0 ? 1.0 : -1.0; float aw = abs(st.w); float ud = d > 0.0 ? u : 1.0 - u;
      return step(0.95, aw) * exp(-pow((ud - (aw - 1.0)) * 5.0, 2.0)); }`;

  const GLOW_VS = `attribute vec2 a_pos; attribute vec2 a_nrm; attribute vec2 a_uv; attribute vec4 a_st;
    uniform float u_time, u_width, u_speed; ${VIEW}
    varying vec2 v_uv; varying vec4 v_st; varying float v_surge;
    void main() {
      float u = a_uv.x, v = a_uv.y; float env = pow(max(0.0, sin(u * 3.14159265)), 0.72);
      float dir = a_st.w >= 0.0 ? 1.0 : -1.0; float sg = surgeOf(a_st, u);
      float sway = sin(u * 3.8 - u_time * u_speed * 0.65 * dir) * u_width * 0.18 * env;
      float hw = u_width * (1.85 + a_st.z * 0.45 + sg * 0.95) * env * max(a_st.x, a_st.y * 0.75);
      gl_Position = toClip(a_pos + a_nrm * (sway + (v * 2.0 - 1.0) * hw));
      v_uv = a_uv; v_st = a_st; v_surge = sg;
    }`;
  const GLOW_FS = PREC + `varying vec2 v_uv; varying vec4 v_st; varying float v_surge;
    uniform float u_time, u_speed, u_glow, u_opacity; uniform vec3 u_cA, u_cB, u_cC;
    void main() {
      float vis = v_st.x + v_st.y * 0.24; if (vis < 0.01) discard;
      float u = v_uv.x, dc = (v_uv.y - 0.5) * 2.0; float g = exp(-dc * dc * 4.4);
      float env = pow(max(0.0, sin(u * 3.14159265)), 0.75);
      float dir = v_st.w >= 0.0 ? 1.0 : -1.0; float ud = dir > 0.0 ? u : 1.0 - u;
      float pulse = 0.85 + 0.15 * sin(ud * 6.28318 - u_time * u_speed * 1.4);
      vec3 col = mix(u_cB, u_cC, abs(dc) * 0.85); col = mix(col, u_cA, g * 0.45 + v_surge * 0.5); col += vec3(0.95, 0.98, 1.0) * v_surge * 0.45;
      float a = g * env * (0.24 * v_st.x * pulse + 0.09 * v_st.y + v_st.z * 0.14 + v_surge * 0.42) * u_glow;
      gl_FragColor = vec4(col * clamp(a, 0.0, 0.85) * u_opacity, 0.0);   // additive: rgb only, alpha 0 (see blend in frame())
    }`;

  const RIB_VS = `attribute vec2 a_pos; attribute vec2 a_nrm; attribute vec2 a_uv; attribute vec4 a_meta; attribute vec4 a_st;
    uniform float u_time, u_width, u_twist, u_speed; ${VIEW}
    varying vec2 v_uv; varying vec4 v_meta; varying vec4 v_st; varying float v_fold; varying float v_surge;
    void main() {
      float u = a_uv.x, v = a_uv.y, ln = a_meta.x, ph = a_meta.y, seed = a_meta.z, prim = a_meta.w;
      float act = a_st.x, av = a_st.y, hv = a_st.z; float dir = a_st.w >= 0.0 ? 1.0 : -1.0; float sg = surgeOf(a_st, u);
      float env = pow(max(0.0, sin(u * 3.14159265)), 0.72);
      float lockedOnly = (1.0 - act) * (1.0 - av);
      float wb = u_width * (act + av * 0.56 + lockedOnly * prim * 0.14 + hv * 0.14 + sg * 0.42);
      float tw = u * u_twist * 3.14159265 + ph - u_time * u_speed * 0.85 * dir;
      float fl = sin(u * 5.2 + ph * 1.35 + seed - u_time * u_speed * 0.92 * dir);
      float fl2 = cos(u * 2.8 - ph * 0.9 + u_time * u_speed * 0.52 * dir);
      float fan = (act + av * 0.48) * u_width;
      float co = (ln * 0.44 * sin(u * 3.14159265) + fl * 0.30 * (0.45 + 0.55 * abs(ln)) + fl2 * 0.12) * fan;
      float hw = wb * (0.56 + 0.24 * (1.0 - abs(ln) * 0.5));
      float e0 = hw * (cos(tw) * 0.88 + 0.26), e1 = -hw * (cos(tw - 0.62) * 0.92 + 0.40);
      float lockedHalf = 2.2 * prim * lockedOnly;
      float eo = mix(mix(e0, e1, v), (v * 2.0 - 1.0) * lockedHalf, lockedOnly);
      gl_Position = toClip(a_pos + a_nrm * ((co * (1.0 - lockedOnly) + eo) * env));
      v_uv = a_uv; v_meta = a_meta; v_st = a_st; v_fold = 1.0 - abs(cos(tw)); v_surge = sg;
    }`;
  const RIB_FS = PREC + `varying vec2 v_uv; varying vec4 v_meta; varying vec4 v_st; varying float v_fold; varying float v_surge;
    uniform float u_time, u_rim, u_speed, u_grain, u_layers, u_glow, u_opacity; uniform vec3 u_cA, u_cB, u_cC;
    float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      float u = v_uv.x, v = v_uv.y, ln = v_meta.x, ph = v_meta.y, seed = v_meta.z, prim = v_meta.w;
      float act = v_st.x, av = v_st.y, hv = v_st.z; float dir = v_st.w >= 0.0 ? 1.0 : -1.0; float ud = dir > 0.0 ? u : 1.0 - u;
      float lk = clamp(1.0 - act - av, 0.0, 1.0);
      if (lk > 0.98 && prim < 0.5) discard;
      float aa = smoothstep(0.0, 0.032, v) * smoothstep(1.0, 0.968, v);
      float endF = pow(max(0.0, sin(u * 3.14159265)), 0.45);
      float r1 = pow(1.0 - smoothstep(0.0, 0.22 / u_rim, v), 3.2) * 1.45;
      float r2 = pow(1.0 - smoothstep(0.0, 0.16 / u_rim, 1.0 - v), 4.0) * 0.85;
      float veil = pow(1.0 - v, 1.38) * 0.34 + sin(v * 3.14159265) * 0.14;
      float cc = 0.28 + 0.16 * sin(u * 6.5 + ph - u_time * u_speed * 0.9 * dir);
      float crease = exp(-pow((v - cc) * 9.0, 2.0)) * (0.26 + 0.28 * v_fold);
      float fres = 1.0 + 0.35 * v_fold;
      float hw = 0.5 + 0.5 * sin(u * 3.6 + ln * 2.25 + seed * 0.5 - u_time * u_speed * 0.48 * dir);
      float sp = clamp(v * 0.78 + hw * 0.24 + ln * 0.14, 0.0, 1.0);
      vec3 silk = mix(mix(u_cA, u_cB, smoothstep(0.0, 0.52, sp)), u_cC, smoothstep(0.44, 1.0, sp));
      vec3 col = mix(silk, vec3(1.0, 0.99, 0.97), clamp(r1 * 0.45 + r2 * 0.18, 0.0, 0.82));
      float g1 = hash12(floor(gl_FragCoord.xy * 0.95) + floor(u_time * 14.0) * 0.07);
      float g2 = hash12(floor(gl_FragCoord.xy * 0.48) - vec2(u_time * 3.0, 0.0));
      float spk = pow(g1, 2.4) * 1.35 + (g2 - 0.5) * 0.45;
      col *= max(0.55, 1.0 + (spk - 0.35) * u_grain * (0.55 + 0.85 * veil));
      col += u_cA * pow(g1, 7.0) * u_grain * 0.55 * (veil + r1 * 0.4);
      float wave = 0.86 + 0.24 * exp(-pow(fract(ud - u_time * u_speed * 0.28 + seed * 0.19) - 0.5, 2.0) * 28.0);
      col = mix(col, vec3(1.0, 0.99, 0.96), clamp(v_surge * 0.65, 0.0, 0.85));
      float lnS = 1.0 / pow(max(1.0, u_layers) / 3.2, 0.52);
      float actA = (r1 * 0.56 + r2 * 0.32 + veil * 0.72 + crease * 0.62) * fres * wave * lnS * (0.82 + 0.28 * u_glow);
      float br = 0.65 + 0.35 * sin(u_time * 2.2 + seed * 2.0);
      float sh = 0.72 + 0.48 * exp(-pow(fract(ud - u_time * 0.55 + seed * 0.31) - 0.5, 2.0) * 32.0);
      float avA = (r1 * 0.32 + veil * 0.24) * br * sh * lnS;
      float lkA = exp(-pow((v - 0.5) * 3.5, 2.0)) * 0.42 * prim;   // locked: thin grey thread keeps the tree shape readable
      vec3 fc = mix(col, vec3(0.45, 0.45, 0.48), lk * 0.85);
      float a = (actA * act + avA * av + lkA * lk) * (1.0 + hv * 0.48 + v_surge * 1.15) * aa * endF;
      fc = fc / (1.0 + fc * 0.22);
      gl_FragColor = vec4(fc * clamp(a, 0.0, 0.96) * u_opacity, 0.0);
    }`;

  const PT_VS = `attribute vec2 a_pos; attribute float a_size; attribute vec4 a_col; uniform float u_ratio; ${VIEW}
    varying vec4 v_col; void main() { gl_Position = toClip(a_pos); gl_PointSize = clamp(a_size * u_ratio, 1.5, 64.0); v_col = a_col; }`;
  const PT_FS = PREC + `varying vec4 v_col; uniform float u_opacity;
    void main() { vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard;
      float core = exp(-r * r * 14.0), f = core + exp(-r * r * 3.8) * 0.55;
      gl_FragColor = vec4(mix(v_col.rgb, vec3(1.0), core * 0.72) * v_col.a * f * u_opacity, 0.0); }`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function prog(vs, fs, attrs, unis) {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const loc = { p };
    attrs.forEach(a => loc[a] = gl.getAttribLocation(p, a));
    unis.forEach(u => loc[u] = gl.getUniformLocation(p, u));
    return loc;
  }

  function initGl() {
    if (ready) return true;
    if (failed) return false;
    try {
      canvas = document.createElement("canvas");
      canvas.className = "tree__silk";
      canvas.setAttribute("aria-hidden", "true");
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, powerPreference: "high-performance" });
      if (!gl) throw new Error("WebGL unavailable");
      const U = ["u_view", "u_time", "u_opacity"];
      locG = prog(GLOW_VS, GLOW_FS, ["a_pos", "a_nrm", "a_uv", "a_st"], [...U, "u_width", "u_speed", "u_glow", "u_cA", "u_cB", "u_cC"]);
      locR = prog(RIB_VS, RIB_FS, ["a_pos", "a_nrm", "a_uv", "a_meta", "a_st"], [...U, "u_width", "u_twist", "u_speed", "u_rim", "u_grain", "u_layers", "u_glow", "u_cA", "u_cB", "u_cC"]);
      locP = prog(PT_VS, PT_FS, ["a_pos", "a_size", "a_col"], [...U, "u_ratio"]);
      [bufGlowS, bufGlowSt, bufGlowI, bufRibS, bufRibSt, bufRibI, bufPt] = Array.from({ length: 7 }, () => gl.createBuffer());
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPt);
      gl.bufferData(gl.ARRAY_BUFFER, ptData.byteLength, gl.DYNAMIC_DRAW);
      canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fail("context lost"); });
      ready = true;
      buildMeshes();
      return true;
    } catch (err) {
      fail(err.message || err);
      return false;
    }
  }
  function fail(why) {
    console.warn("[silk] WebGL off, back to Old look:", why);
    failed = true; ready = false; stop();
    canvas?.remove();
    api.onFail?.(why);
  }

  /* ---------- graph ---------- */
  // nodes: [{id, x, y}] in tree px (drawn y); edges: [{from, to}]. Links bend as soft S-curves (sign alternates per link).
  // path mode: "curve" = soft S-curves (New look), "line" = run along the Old link line (def.pts, the octilinear SVG path; Old + Astral)
  let pathMode = "curve", lastGraph = null;
  function setPath(mode) {
    mode = mode === "line" ? "line" : "curve";
    if (mode === pathMode) return;
    pathMode = mode;
    if (lastGraph) setGraph(...lastGraph);
  }
  // even samples along a polyline; tangent from the neighbours, so a corner turns over one sample
  function polySamples(pts) {
    const seg = [], acc = [0];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); acc.push(acc[i - 1] + l); }
    const total = acc[acc.length - 1] || 1, at = d => {
      let i = 1; while (i < pts.length - 1 && acc[i] < d) i++;
      const t = seg[i - 1] ? (d - acc[i - 1]) / seg[i - 1] : 0, p = pts[i - 1], q = pts[i];
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
    };
    const P = Array.from({ length: SEG + 1 }, (_, k) => at(total * k / SEG));
    return P.map((p, k) => {
      const a = P[Math.max(0, k - 1)], b = P[Math.min(SEG, k + 1)], tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
      return { u: k / SEG, x: p.x, y: p.y, tx: tx / tl, ty: ty / tl, nx: -ty / tl, ny: tx / tl };
    });
  }
  function setGraph(nodes, list) {
    lastGraph = [nodes, list];
    const N = new Map(nodes.map(n => [n.id, n]));
    const old = new Map(edges.map(e => [e.key, e.rt]));
    edges = []; byNode = new Map();
    list.forEach((def, i) => {
      const a = N.get(def.from), b = N.get(def.to);
      if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      const s = i % 2 ? 1 : -1, b1 = .2 * s, b2 = -.18 * s;
      const c1 = { x: a.x + dx * .32 + nx * len * b1, y: a.y + dy * .32 + ny * len * b1 };
      const c2 = { x: a.x + dx * .68 + nx * len * b2, y: a.y + dy * .68 + ny * len * b2 };
      const line = pathMode === "line" && def.pts?.length > 1;
      const samples = line ? polySamples(def.pts) : [];
      if (!line) for (let k = 0; k <= SEG; k++) {
        const u = k / SEG, iu = 1 - u;
        const px = iu * iu * iu * a.x + 3 * iu * iu * u * c1.x + 3 * iu * u * u * c2.x + u * u * u * b.x;
        const py = iu * iu * iu * a.y + 3 * iu * iu * u * c1.y + 3 * iu * u * u * c2.y + u * u * u * b.y;
        const tx = 3 * iu * iu * (c1.x - a.x) + 6 * iu * u * (c2.x - c1.x) + 3 * u * u * (b.x - c2.x);
        const ty = 3 * iu * iu * (c1.y - a.y) + 6 * iu * u * (c2.y - c1.y) + 3 * u * u * (b.y - c2.y);
        const tl = Math.hypot(tx, ty) || 1;
        samples.push({ u, x: px, y: py, tx: tx / tl, ty: ty / tl, nx: -ty / tl, ny: tx / tl });
      }
      const key = def.from + ">" + def.to;
      const e = { key, from: def.from, to: def.to, samples, seed: (i + 1) * 1.6180339, want: "off", rt: old.get(key) || { a: 0, av: 0, hv: 0, dir: 1, surge: -1 } };
      edges.push(e);
      [def.from, def.to].forEach(id => { if (!byNode.has(id)) byNode.set(id, []); byNode.get(id).push(e); });
    });
    if (ready) buildMeshes();
  }

  function buildMeshes() {
    if (!gl) return;
    const L = Math.max(2, Math.min(5, Math.round(cfg.layers))), rings = SEG + 1, vps = rings * 2;
    const gS = new Float32Array(edges.length * vps * 6), gI = new Uint16Array(edges.length * SEG * 6);
    const rS = new Float32Array(edges.length * L * vps * 10), rI = new Uint16Array(edges.length * L * SEG * 6);
    let go = 0, gi = 0, gb = 0, ro = 0, ri = 0, rb = 0;
    const quads = (I, o, base) => { for (let k = 0; k < SEG; k++) { const r0 = base + k * 2, r1 = r0 + 2; I[o++] = r0; I[o++] = r1; I[o++] = r0 + 1; I[o++] = r0 + 1; I[o++] = r1; I[o++] = r1 + 1; } return o; };
    edges.forEach(e => {
      e.samples.forEach(p => { for (let v = 0; v < 2; v++) { gS[go++] = p.x; gS[go++] = p.y; gS[go++] = p.nx; gS[go++] = p.ny; gS[go++] = p.u; gS[go++] = v; } });
      gi = quads(gI, gi, gb); gb += vps;
      for (let l = 0; l < L; l++) {
        const ln = (l / (L - 1)) * 2 - 1, ph = l * 1.48 + e.seed * .9, prim = l === 0 ? 1 : 0;
        e.samples.forEach(p => { for (let v = 0; v < 2; v++) { rS[ro++] = p.x; rS[ro++] = p.y; rS[ro++] = p.nx; rS[ro++] = p.ny; rS[ro++] = p.u; rS[ro++] = v; rS[ro++] = ln; rS[ro++] = ph; rS[ro++] = e.seed; rS[ro++] = prim; } });
        ri = quads(rI, ri, rb); rb += vps;
      }
    });
    const up = (target, buf, data, usage) => { gl.bindBuffer(target, buf); gl.bufferData(target, data, usage); };
    up(gl.ARRAY_BUFFER, bufGlowS, gS, gl.STATIC_DRAW); up(gl.ELEMENT_ARRAY_BUFFER, bufGlowI, gI, gl.STATIC_DRAW);
    up(gl.ARRAY_BUFFER, bufRibS, rS, gl.STATIC_DRAW); up(gl.ELEMENT_ARRAY_BUFFER, bufRibI, rI, gl.STATIC_DRAW);
    glowStateData = new Float32Array(edges.length * vps * 4); ribStateData = new Float32Array(edges.length * L * vps * 4);
    up(gl.ARRAY_BUFFER, bufGlowSt, glowStateData.byteLength, gl.DYNAMIC_DRAW); up(gl.ARRAY_BUFFER, bufRibSt, ribStateData.byteLength, gl.DYNAMIC_DRAW);
    glowIdxCount = gI.length; ribIdxCount = rI.length; layersBuilt = L; dirty = true;
  }

  /* ---------- state ---------- */
  // states: Map "from>to" -> "on" (link met + child owned) | "ready" (link met, child not owned) | "off"
  function setStates(states, focus) {
    edges.forEach(e => { e.want = states.get(e.key) || "off"; });
    focusId = focus || null;
    dirty = true;
  }
  // unlock: a bright surge runs from the owned neighbour into the new node
  function surge(nodeId, owns) {
    (byNode.get(nodeId) || []).forEach(e => {
      const other = e.from === nodeId ? e.to : e.from;
      if (!owns(other)) return;
      e.rt.dir = e.from === other ? 1 : -1; e.rt.surge = 0; e.rt.a = Math.max(e.rt.a, .08);
    });
    dirty = true;
  }
  // snap states (no fade) - after a rebuild / style swap
  function snap() {
    edges.forEach(e => { e.rt.a = e.want === "on" ? 1 : 0; e.rt.av = e.want === "ready" ? 1 : 0; e.rt.hv = 0; e.rt.surge = -1; });
    dirty = true;
  }

  function step(dt) {
    let moving = false;
    const k = (r, x, t) => { const n = x + (t - x) * (1 - Math.exp(-r * dt)); if (Math.abs(n - t) > .002) moving = true; return Math.abs(n - t) > .002 ? n : t; };
    edges.forEach(e => {
      const rt = e.rt, ta = e.want === "on" ? 1 : 0, tav = e.want === "ready" ? 1 : 0, th = focusId && (e.from === focusId || e.to === focusId) ? 1 : 0;
      rt.a = k(ta > rt.a ? 4.2 : 5.2, rt.a, ta); rt.av = k(7.5, rt.av, tav); rt.hv = k(12, rt.hv, th);
      if (rt.surge >= 0) { rt.surge += dt * 1.75; moving = true; if (rt.surge > 1.38) rt.surge = -1; }
    });
    [colA, colB, colC].forEach((c, i) => { const t = [tgtA, tgtB, tgtC][i]; for (let j = 0; j < 3; j++) { const n = c[j] + (t[j] - c[j]) * (1 - Math.exp(-6 * dt)); c[j] = Math.abs(n - t[j]) > .001 ? n : t[j]; } });
    if (moving) dirty = true;
  }

  function uploadStates() {
    const vps = (SEG + 1) * 2, vr = vps * layersBuilt;
    let g = 0, r = 0;
    edges.forEach(e => {
      const rt = e.rt, w = rt.surge >= 0 ? rt.dir * (1 + rt.surge) : rt.dir * .5;
      for (let i = 0; i < vps; i++) { glowStateData[g++] = rt.a; glowStateData[g++] = rt.av; glowStateData[g++] = rt.hv; glowStateData[g++] = w; }
      for (let i = 0; i < vr; i++) { ribStateData[r++] = rt.a; ribStateData[r++] = rt.av; ribStateData[r++] = rt.hv; ribStateData[r++] = w; }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, bufGlowSt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, glowStateData);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufRibSt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ribStateData);
    dirty = false;
  }

  function stepSparks(dt) {
    const want = cfg.sparks;
    if (want > 0) edges.forEach(e => {
      const rt = e.rt;
      if (rt.a < .2 || sparks.length >= MAX_PTS) return;
      const boost = rt.surge >= 0 ? 4.5 : 1;
      if (Math.random() >= dt * 1.6 * want * rt.a * boost * (.6 + cfg.glow * .5)) return;
      const u = rt.surge >= 0 && Math.random() < .65 ? Math.max(.05, Math.min(.95, rt.dir > 0 ? rt.surge : 1 - rt.surge)) : .1 + Math.random() * .8;
      const p = e.samples[Math.round(u * SEG)], spread = (Math.random() - .5) * cfg.width * 1.1, sp = 12 + Math.random() * 26;
      sparks.push({ x: p.x + p.nx * spread, y: p.y + p.ny * spread, vx: p.tx * rt.dir * sp + p.nx * (Math.random() - .5) * 16, vy: p.ty * rt.dir * sp + p.ny * (Math.random() - .5) * 16 - 10,
        life: .8 + Math.random() * 1.1, max: 1.9, size: 3.5 + Math.random() * 5, c: Math.random() < .6 ? 0 : 1, sw: (Math.random() - .5) * 2.5 });
    });
    let n = 0;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vx += Math.sin(time * 2.4 + s.sw * 3) * 14 * dt; s.vy -= 12 * dt; s.vx *= .985; s.vy *= .985; s.x += s.vx * dt; s.y += s.vy * dt;
      const c = s.c ? colB : colA, o = n * 7;
      ptData[o] = s.x; ptData[o + 1] = s.y; ptData[o + 2] = s.size; ptData[o + 3] = c[0]; ptData[o + 4] = c[1]; ptData[o + 5] = c[2]; ptData[o + 6] = Math.sin(Math.max(0, s.life / s.max) * Math.PI) * .95;
      n++;
    }
    return n;
  }

  /* ---------- frame ---------- */
  function resize() {
    if (!canvas) return;
    const cssW = canvas.offsetWidth || 1920, cssH = canvas.offsetHeight || 1080, rect = canvas.getBoundingClientRect();
    const dev = (rect.width || cssW) * (window.devicePixelRatio || 1) / cssW;   // stage scale x device ratio
    ratio = Math.min(1, dev) * Math.max(.5, Math.min(1, cfg.res / 100));        // cap: never above 1 backing px per stage px
    const w = Math.max(1, Math.round(cssW * ratio)), h = Math.max(1, Math.round(cssH * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    W = cssW; H = cssH;
  }

  function camY() {
    const t = camEl && getComputedStyle(camEl).transform;   // follows the CSS camera transition frame by frame
    if (!t || t === "none") return 0;
    const m = t.match(/matrix(3d)?\(([^)]+)\)/);
    if (!m) return 0;
    const v = m[2].split(",").map(Number);
    return m[1] ? v[13] : v[5];
  }

  const attr = (loc, size, stride, off) => { if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); };
  const off = (...locs) => locs.forEach(l => l >= 0 && gl.disableVertexAttribArray(l));

  function frame(now) {
    raf = 0;
    if (!running()) return;
    raf = requestAnimationFrame(frame);
    const minGap = cfg.fps >= 60 ? 0 : 1000 / cfg.fps - 2;
    if (last && now - last < minGap) return;
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
    last = now; time += dt;
    step(dt);
    if (dirty) uploadStates();
    const nPts = stepSparks(dt);
    const view = [W, H, camY()];

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);   // shaders output premultiplied rgb with alpha 0 = pure add over the page

    gl.useProgram(locG.p);
    gl.uniform3fv(locG.u_view, view); gl.uniform1f(locG.u_time, time); gl.uniform1f(locG.u_opacity, cfg.opacity);
    gl.uniform1f(locG.u_width, cfg.width); gl.uniform1f(locG.u_speed, cfg.speed); gl.uniform1f(locG.u_glow, cfg.glow);
    gl.uniform3fv(locG.u_cA, colA); gl.uniform3fv(locG.u_cB, colB); gl.uniform3fv(locG.u_cC, colC);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufGlowS);
    attr(locG.a_pos, 2, 24, 0); attr(locG.a_nrm, 2, 24, 8); attr(locG.a_uv, 2, 24, 16);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufGlowSt); attr(locG.a_st, 4, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufGlowI);
    gl.drawElements(gl.TRIANGLES, glowIdxCount, gl.UNSIGNED_SHORT, 0);
    off(locG.a_pos, locG.a_nrm, locG.a_uv, locG.a_st);

    gl.useProgram(locR.p);
    gl.uniform3fv(locR.u_view, view); gl.uniform1f(locR.u_time, time); gl.uniform1f(locR.u_opacity, cfg.opacity);
    gl.uniform1f(locR.u_width, cfg.width); gl.uniform1f(locR.u_twist, cfg.twist); gl.uniform1f(locR.u_speed, cfg.speed);
    gl.uniform1f(locR.u_rim, cfg.rim); gl.uniform1f(locR.u_grain, cfg.grain); gl.uniform1f(locR.u_layers, layersBuilt); gl.uniform1f(locR.u_glow, cfg.glow);
    gl.uniform3fv(locR.u_cA, colA); gl.uniform3fv(locR.u_cB, colB); gl.uniform3fv(locR.u_cC, colC);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufRibS);
    attr(locR.a_pos, 2, 40, 0); attr(locR.a_nrm, 2, 40, 8); attr(locR.a_uv, 2, 40, 16); attr(locR.a_meta, 4, 40, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufRibSt); attr(locR.a_st, 4, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufRibI);
    gl.drawElements(gl.TRIANGLES, ribIdxCount, gl.UNSIGNED_SHORT, 0);
    off(locR.a_pos, locR.a_nrm, locR.a_uv, locR.a_meta, locR.a_st);

    if (nPts) {
      gl.useProgram(locP.p);
      gl.uniform3fv(locP.u_view, view); gl.uniform1f(locP.u_opacity, cfg.opacity); gl.uniform1f(locP.u_ratio, ratio);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ptData.subarray(0, nPts * 7));
      attr(locP.a_pos, 2, 28, 0); attr(locP.a_size, 1, 28, 8); attr(locP.a_col, 4, 28, 12);
      gl.drawArrays(gl.POINTS, 0, nPts);
      off(locP.a_pos, locP.a_size, locP.a_col);
    }
  }

  const running = () => on && ready && !document.hidden && !!screenEl?.classList.contains("is-active");
  function kick() {
    if (raf || !running()) return;
    resize(); last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  /* ---------- public ---------- */
  // screen: #s-skilltree; the canvas goes first in .tree (behind the camera, so behind every node)
  function attach(screen) {
    if (screenEl === screen) return;
    screenEl = screen;
    camEl = screen?.querySelector(".tree__camera");
    obs?.disconnect();
    if (!screen) return;
    obs = new MutationObserver(() => running() ? kick() : stop());
    obs.observe(screen, { attributes: true, attributeFilter: ["class"] });
  }
  function enable(want) {
    on = !!want;
    if (!on) { stop(); if (canvas) canvas.hidden = true; return true; }
    if (!initGl()) { on = false; return false; }
    const tree = screenEl?.querySelector(".tree");
    if (tree && canvas.parentNode !== tree) tree.insertBefore(canvas, tree.firstChild);
    canvas.hidden = false;
    snap();
    kick();
    return true;
  }
  function set(k, v) {
    if (!(k in cfg)) return;
    cfg[k] = +v;
    if (k === "layers" && ready && layersBuilt !== Math.max(2, Math.min(5, Math.round(cfg.layers)))) buildMeshes();
    if (k === "res") resize();
  }

  document.addEventListener("visibilitychange", () => document.hidden ? stop() : kick());
  addEventListener("resize", () => { if (on && ready) resize(); });

  const api = window.MTX_SILK = {
    DEFAULTS, attach, enable, setGraph, setPath, setStates, surge, snap, setColor, set,
    focus(id) { if (focusId !== id) { focusId = id || null; dirty = true; } },
    get: () => ({ ...cfg }),
    colors: () => ({ a: colA.slice(), b: colB.slice(), c: colC.slice() }),   // current (lerped) tones, for checks
    isOn: () => on && ready,
    isRunning: () => !!raf,
    onFail: null
  };
})();
