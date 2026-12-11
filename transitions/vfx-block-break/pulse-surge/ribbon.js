/* SilkRibbon: one straight Astral Silk ribbon (WebGL, additive on black).
 * It knows nothing about time or the pulse. Each frame you pass in the values to draw:
 *   ribbon.render({ phase, time, width, twist, glow })
 *   phase  flow position (integral of flow speed over time; constant speed -> t * speed)
 *   time   seconds, only used to step the frosted grain
 *   width  ribbon width in px       (Astral default 48 at 1920 wide)
 *   twist  3D twist frequency       (Astral default 2.15)
 *   glow   ambient glow             (Astral default 1.05)
 * Shaders are the Astral Silk ribbon shaders in their unlocked state. The phase multipliers
 * are rounded to halves, so the motion repeats every 4 pi of phase.
 */
(function () {
  'use strict';

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  const PALETTES = {
    // Original Astral Silk aurora palette, sampled along u
    astral(u) {
      const lime = hex('#D4FF7A'), mint = hex('#00FFA6'), cyan = hex('#00DCFF'), blue = hex('#1F6BFF'), violet = hex('#8C2DFF');
      const a = u < 0.5 ? lerp3(lime, mint, u * 2) : lerp3(mint, cyan, (u - 0.5) * 2);
      const b = lerp3(cyan, blue, 0.25 + 0.75 * u);
      const c = lerp3(blue, violet, 0.35 + 0.65 * Math.sin(u * Math.PI * 0.85 + 0.3));
      return { a, b, c };
    },
    crimson(u) {
      return { a: lerp3(hex('#FFD9CC'), hex('#FF9A6A'), u), b: lerp3(hex('#FF2A4A'), hex('#FF3A2A'), u), c: lerp3(hex('#8A0B3E'), hex('#5A0A6A'), u) };
    },
    ember(u) {
      return { a: lerp3(hex('#FFF2CC'), hex('#FFC27A'), u), b: lerp3(hex('#FF6614'), hex('#FF3A1A'), u), c: lerp3(hex('#A3140A'), hex('#6A0A2A'), u) };
    },
  };

  const DEFAULTS = { speed: 1.05, twist: 2.15, width: 48, glow: 1.05 };

  const PREC = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

  const glowVS = `
    attribute vec2 a_pos;
    attribute vec2 a_normal;
    attribute vec2 a_uv;
    attribute vec3 a_colorA;
    attribute vec3 a_colorB;
    attribute vec3 a_colorC;
    uniform vec2 u_res;
    uniform float u_phase;
    uniform float u_ribbonWidth;
    uniform float u_uScale;
    varying vec2 v_uv;
    varying vec3 v_colA;
    varying vec3 v_colB;
    varying vec3 v_colC;
    void main() {
      float u = a_uv.x;
      float v = a_uv.y;
      float uu = u * u_uScale;
      float env = pow(max(0.0, sin(u * 3.14159265)), 0.72);
      float sway = sin(uu * 3.8 - u_phase * 0.5) * u_ribbonWidth * 0.18 * env;
      float halfWidth = u_ribbonWidth * 1.85 * env;
      vec2 p = a_pos + a_normal * (sway + (v * 2.0 - 1.0) * halfWidth);
      vec2 clip = p / u_res * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      v_uv = a_uv; v_colA = a_colorA; v_colB = a_colorB; v_colC = a_colorC;
    }`;
  const glowFS = PREC + `
    varying vec2 v_uv;
    varying vec3 v_colA;
    varying vec3 v_colB;
    varying vec3 v_colC;
    uniform float u_phase;
    uniform float u_uScale;
    uniform float u_ambientGlow;
    void main() {
      float u = v_uv.x;
      float v = v_uv.y;
      float distCenter = (v - 0.5) * 2.0;
      float gauss = exp(-distCenter * distCenter * 4.4);
      float env = pow(max(0.0, sin(u * 3.14159265)), 0.75);
      float pulse = 0.85 + 0.15 * sin(u * u_uScale * 6.28318 - u_phase * 1.5);
      vec3 col = mix(v_colB, v_colC, abs(distCenter) * 0.85);
      col = mix(col, v_colA, gauss * 0.45);
      float alpha = gauss * env * (0.24 * pulse) * u_ambientGlow;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
    }`;

  const ribbonVS = `
    attribute vec2 a_pos;
    attribute vec2 a_normal;
    attribute vec2 a_uv;
    attribute vec4 a_layerMeta;   // x layerNorm, y layerPhase, z edgeSeed, w isPrimary
    attribute vec3 a_colorA;
    attribute vec3 a_colorB;
    attribute vec3 a_colorC;
    uniform vec2 u_res;
    uniform float u_phase;
    uniform float u_ribbonWidth;
    uniform float u_twistFreq;
    uniform float u_uScale;
    varying vec2 v_uv;
    varying vec4 v_layerMeta;
    varying vec3 v_colA;
    varying vec3 v_colB;
    varying vec3 v_colC;
    varying float v_twistFold;
    void main() {
      float u = a_uv.x;
      float v = a_uv.y;
      float uu = u * u_uScale;
      float layerNorm = a_layerMeta.x;
      float layerPhase = a_layerMeta.y;
      float edgeSeed = a_layerMeta.z;
      float env = pow(max(0.0, sin(u * 3.14159265)), 0.72);
      float widthBase = u_ribbonWidth;
      float twist = uu * u_twistFreq * 3.14159265 + layerPhase - u_phase;
      float flutter = sin(uu * 5.2 + layerPhase * 1.35 + edgeSeed - u_phase);
      float secondaryFlutter = cos(uu * 2.8 - layerPhase * 0.9 + u_phase * 0.5);
      float fanAmp = u_ribbonWidth;
      float centerOffset = (layerNorm * 0.44 * sin(u * 3.14159265) + flutter * 0.30 * (0.45 + 0.55 * abs(layerNorm)) + secondaryFlutter * 0.12) * fanAmp;
      float sheetHalfW = widthBase * (0.56 + 0.24 * (1.0 - abs(layerNorm) * 0.5));
      float edge0Off = sheetHalfW * (cos(twist) * 0.88 + 0.26);
      float edge1Off = -sheetHalfW * (cos(twist - 0.62) * 0.92 + 0.40);
      float finalNormalOffset = (centerOffset + mix(edge0Off, edge1Off, v)) * env;
      vec2 p = a_pos + a_normal * finalNormalOffset;
      vec2 clip = p / u_res * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      v_uv = a_uv;
      v_layerMeta = a_layerMeta;
      v_colA = a_colorA; v_colB = a_colorB; v_colC = a_colorC;
      v_twistFold = 1.0 - abs(cos(twist));
    }`;
  const ribbonFS = PREC + `
    varying vec2 v_uv;
    varying vec4 v_layerMeta;
    varying vec3 v_colA;
    varying vec3 v_colB;
    varying vec3 v_colC;
    varying float v_twistFold;
    uniform float u_time;
    uniform float u_phase;
    uniform float u_uScale;
    uniform float u_rimCrispness;
    uniform float u_auroraGrain;
    uniform float u_layerCount;
    uniform float u_ambientGlow;
    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    void main() {
      float u = v_uv.x;
      float v = v_uv.y;
      float uu = u * u_uScale;
      float layerNorm = v_layerMeta.x;
      float layerPhase = v_layerMeta.y;
      float edgeSeed = v_layerMeta.z;
      float edgeAA = smoothstep(0.0, 0.032, v) * smoothstep(1.0, 0.968, v);
      float endFade = pow(max(0.0, sin(u * 3.14159265)), 0.45);
      float rimPrimary = pow(1.0 - smoothstep(0.0, 0.22 / u_rimCrispness, v), 3.2) * 1.45;
      float rimSecondary = pow(1.0 - smoothstep(0.0, 0.16 / u_rimCrispness, 1.0 - v), 4.0) * 0.85;
      float veilBody = pow(1.0 - v, 1.38) * 0.34 + sin(v * 3.14159265) * 0.14;
      float creaseCenter = 0.28 + 0.16 * sin(uu * 6.5 + layerPhase - u_phase);
      float causticCrease = exp(-pow((v - creaseCenter) * 9.0, 2.0)) * (0.26 + 0.28 * v_twistFold);
      float fresnelBoost = 1.0 + 0.35 * v_twistFold;
      float hueWave = 0.5 + 0.5 * sin(uu * 3.6 + layerNorm * 2.25 + edgeSeed * 0.5 - u_phase * 0.5);
      float specT = clamp(v * 0.78 + hueWave * 0.24 + layerNorm * 0.14, 0.0, 1.0);
      vec3 midMix = mix(v_colA, v_colB, smoothstep(0.0, 0.52, specT));
      vec3 silkCol = mix(midMix, v_colC, smoothstep(0.44, 1.0, specT));
      vec3 col = mix(silkCol, vec3(1.0, 0.99, 0.97), clamp(rimPrimary * 0.45 + rimSecondary * 0.18, 0.0, 0.82));
      float grain1 = hash12(floor(gl_FragCoord.xy * 0.95) + floor(u_time * 14.0) * 0.07);
      float grain2 = hash12(floor(gl_FragCoord.xy * 0.48) - vec2(u_time * 3.0, 0.0));
      float sparkle = pow(grain1, 2.4) * 1.35 + (grain2 - 0.5) * 0.45;
      float grainMod = 1.0 + (sparkle - 0.35) * u_auroraGrain * (0.55 + 0.85 * veilBody);
      col *= max(0.55, grainMod);
      col += v_colA * pow(grain1, 7.0) * u_auroraGrain * 0.55 * (veilBody + rimPrimary * 0.4);
      float energyWave = 0.86 + 0.24 * exp(-pow(fract(uu - u_phase * 0.3183099 + edgeSeed * 0.19) - 0.5, 2.0) * 28.0);
      float layerNormScale = 1.0 / pow(max(1.0, u_layerCount) / 3.2, 0.52);
      float silkIntensity = (rimPrimary * 0.56 + rimSecondary * 0.32 + veilBody * 0.72 + causticCrease * 0.62) * fresnelBoost * energyWave;
      float finalAlpha = silkIntensity * layerNormScale * (0.82 + 0.28 * u_ambientGlow) * edgeAA * endFade;
      vec3 finalCol = col / (1.0 + col * 0.22);
      gl_FragColor = vec4(finalCol, clamp(finalAlpha, 0.0, 0.96));
    }`;

  function create(canvas, opts = {}) {
    const W = canvas.width, H = canvas.height;
    const X0 = opts.x0 ?? 30, X1 = opts.x1 ?? W - 30, Y = opts.y ?? H * 0.5;
    const S = 240, LAYERS = 4, EDGE_SEED = 1.7, U_SCALE = 3.0, STRIDE = 19;
    let palette = PALETTES[opts.palette] ? opts.palette : 'astral';

    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL is not available');

    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const program = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const loc = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); loc[u.name] = gl.getUniformLocation(p, u.name); }
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i); loc[a.name] = gl.getAttribLocation(p, a.name); }
      return { p, loc };
    };
    const progGlow = program(glowVS, glowFS);
    const progRibbon = program(ribbonVS, ribbonFS);

    const ringVerts = (S + 1) * 2;
    const glowData = new Float32Array(ringVerts * STRIDE);
    const silkData = new Float32Array(LAYERS * ringVerts * STRIDE);
    const glowVB = gl.createBuffer(), silkVB = gl.createBuffer();
    const indices = (sheets) => {
      const idx = new Uint16Array(sheets * S * 6); let o = 0;
      for (let k = 0; k < sheets; k++) {
        const base = k * ringVerts;
        for (let i = 0; i < S; i++) { const r0 = base + i * 2, r1 = r0 + 2; idx[o++] = r0; idx[o++] = r1; idx[o++] = r0 + 1; idx[o++] = r0 + 1; idx[o++] = r1; idx[o++] = r1 + 1; }
      }
      return idx;
    };
    const glowIdx = indices(1), silkIdx = indices(LAYERS);
    const glowIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glowIB); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, glowIdx, gl.STATIC_DRAW);
    const silkIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, silkIB); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, silkIdx, gl.STATIC_DRAW);

    function buildSheet(out, off, meta) {
      for (let i = 0; i <= S; i++) {
        const u = i / S, pal = PALETTES[palette](u);
        for (let side = 0; side < 2; side++) {
          out.set([lerp(X0, X1, u), Y, 0, -1, u, side, ...meta, ...pal.a, ...pal.b, ...pal.c], off);
          off += STRIDE;
        }
      }
      return off;
    }
    function rebuild() {
      buildSheet(glowData, 0, [0, 0, EDGE_SEED, 1]);
      let o = 0;
      for (let l = 0; l < LAYERS; l++) o = buildSheet(silkData, o, [(l / (LAYERS - 1)) * 2 - 1, l * 1.48 + EDGE_SEED * 0.9, EDGE_SEED, l === 0 ? 1 : 0]);
      gl.bindBuffer(gl.ARRAY_BUFFER, glowVB); gl.bufferData(gl.ARRAY_BUFFER, glowData, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, silkVB); gl.bufferData(gl.ARRAY_BUFFER, silkData, gl.STATIC_DRAW);
    }
    rebuild();

    const ATTRS = [['a_pos', 2, 0], ['a_normal', 2, 2], ['a_uv', 2, 4], ['a_layerMeta', 4, 6], ['a_colorA', 3, 10], ['a_colorB', 3, 13], ['a_colorC', 3, 16]];
    const bind = (loc, on) => {
      for (const [name, size, off] of ATTRS) {
        const l = loc[name]; if (l === undefined || l < 0) continue;
        if (on) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, STRIDE * 4, off * 4); }
        else gl.disableVertexAttribArray(l);
      }
    };

    function render(p) {
      const phase = p.phase ?? 0, time = p.time ?? 0;
      const width = p.width ?? DEFAULTS.width, twist = p.twist ?? DEFAULTS.twist, glow = p.glow ?? DEFAULTS.glow;
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

      let L = progGlow.loc;
      gl.useProgram(progGlow.p);
      gl.uniform2f(L.u_res, W, H);
      gl.uniform1f(L.u_phase, phase);
      gl.uniform1f(L.u_ribbonWidth, width);
      gl.uniform1f(L.u_uScale, U_SCALE);
      gl.uniform1f(L.u_ambientGlow, glow);
      gl.bindBuffer(gl.ARRAY_BUFFER, glowVB); bind(L, true);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glowIB);
      gl.drawElements(gl.TRIANGLES, glowIdx.length, gl.UNSIGNED_SHORT, 0);
      bind(L, false);

      L = progRibbon.loc;
      gl.useProgram(progRibbon.p);
      gl.uniform2f(L.u_res, W, H);
      gl.uniform1f(L.u_phase, phase);
      gl.uniform1f(L.u_time, time);
      gl.uniform1f(L.u_ribbonWidth, width);
      gl.uniform1f(L.u_twistFreq, twist);
      gl.uniform1f(L.u_uScale, U_SCALE);
      gl.uniform1f(L.u_rimCrispness, 1.40);
      gl.uniform1f(L.u_auroraGrain, 0.58);
      gl.uniform1f(L.u_layerCount, LAYERS);
      gl.uniform1f(L.u_ambientGlow, glow);
      gl.bindBuffer(gl.ARRAY_BUFFER, silkVB); bind(L, true);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, silkIB);
      gl.drawElements(gl.TRIANGLES, silkIdx.length, gl.UNSIGNED_SHORT, 0);
      bind(L, false);
    }

    return {
      render,
      setPalette(name) { if (PALETTES[name]) { palette = name; rebuild(); } },
      get palette() { return palette; },
      gl,
    };
  }

  window.SilkRibbon = { create, DEFAULTS, PALETTES: Object.keys(PALETTES), PHASE_PERIOD: 4 * Math.PI };
})();
