// node tools/build-standalone-demo.mjs demos/holo-foil.src.html demos/holo-foil.html
// Makes a demo page that opens without the server (file preview / double click): linked CSS inlined (big shared sheets
// trimmed to the rules a demo uses), fonts and images embedded as data URIs (each image once), the JS-built markup
// pre-rendered (items.js + item-card.js run here in Node). The page's own inline script stays (hover / sliders);
// its render step is skipped when window.MTX_UI is missing.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const [srcArg, outArg] = process.argv.slice(2);
if (!srcArg || !outArg) { console.error("usage: node tools/build-standalone-demo.mjs <src.html> <out.html>"); process.exit(1); }
const src = path.resolve(ROOT, srcArg), out = path.resolve(ROOT, outArg);
let html = fs.readFileSync(src, "utf8");

const MIME = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".otf": "font/otf", ".ttf": "font/ttf", ".woff2": "font/woff2", ".mp4": "video/mp4", ".webm": "video/webm" };
const cache = new Map();
function dataUri(abs) {
  abs = SMALL[path.basename(abs)] || abs;
  if (!cache.has(abs)) cache.set(abs, fs.existsSync(abs) ? `data:${MIME[path.extname(abs).toLowerCase()] || "application/octet-stream"};base64,${fs.readFileSync(abs).toString("base64")}` : null);
  return cache.get(abs);
}
// css assets embedded; any other url in an inlined sheet points back into the repo
const EMBED_CSS = /Industry-(Book|Demi|Bold)|tex-scratch\.webp|item-card-tex\.webp|holo-legendary-frames\.webp/;
// heavy files swapped for a small copy made for the standalone pages (demos/img)
const SMALL = { "tex-scratch.webp": path.join(ROOT, "demos/img/tex-scratch-small.webp") };
// big shared sheets: keep only the top-level rules whose selector matches
const KEEP_RULES = { "mtx/css/screens.css": /item-card|reward-tile|item-label|item-state|\.mc\b|\.mc-|sim-card|holoSweep|rarFlow|mcTierFlow/, "mtx/css/components.css": /^\s*\.focus-ring/ };
function pickRules(css, re) {
  const rules = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "{") depth++;
    else if (c === "}" && --depth === 0) {
      const rule = css.slice(start, i + 1);
      const sel = rule.slice(0, rule.indexOf("{")).replace(/\/\*[\s\S]*?\*\//g, "").trim();
      if ((!sel.startsWith("@") || sel.startsWith("@keyframes")) && re.test(sel)) rules.push(rule.trim());
      start = i + 1;
    }
  }
  return rules.join("\n");
}

// 1) pre-render: run the data + component scripts and the page script against a stub document
const ctx = { console, Math, JSON, Number, String, Array, Object, Map, Set, encodeURIComponent, location: { protocol: "file:" } };
ctx.window = ctx;
const els = {}, vars = {};
const el = id => (els[id] ||= { id, innerHTML: "", textContent: "", value: "1", style: {}, addEventListener() {}, remove() {}, classList: { toggle() {}, add() {}, remove() {} } });
ctx.document = { documentElement: { style: { setProperty: (k, v) => { vars[k] = v; } } }, getElementById: el, querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, body: { classList: { toggle() {}, add() {} } } };
vm.createContext(ctx);
for (const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)) vm.runInContext(fs.readFileSync(path.join(ROOT, m[1]), "utf8"), ctx);
const pageScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes("innerHTML"));
vm.runInContext(pageScript, ctx);
html = html.replace(/<main id="main"><\/main>/, () => `<main id="main">${els.main.innerHTML}</main>`);
html = html.replace("<style>", () => `<style>\n  :root { ${Object.entries(vars).map(([k, v]) => `${k}: ${v}`).join("; ")} }`);

// 2) drop what the standalone does not need: base href, component scripts, the "needs the server" notice
html = html.replace(/<base href="[^"]*">\s*/, "")
  .replace(/<script src="[^"]+"><\/script>\s*/g, "")
  .replace(/<p id="mtx-needs-server"[\s\S]*?<\/p>\s*<script>[\s\S]*?<\/script>\s*/, "");

// 3) inline the linked CSS
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) => {
  const file = path.join(ROOT, href), dir = path.dirname(file);
  let raw = fs.readFileSync(file, "utf8");
  if (KEEP_RULES[href]) raw = pickRules(raw, KEEP_RULES[href]);
  raw = raw.replace(/@font-face\{[^}]*\}/g, ff => (EMBED_CSS.test(ff) ? ff : ""));
  const css = raw.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => {
    if (/^(data:|https?:|#)/.test(u)) return m;
    const abs = path.resolve(dir, u);
    const uri = EMBED_CSS.test(u) && dataUri(abs);
    return uri ? `url("${uri}")` : `url("${path.relative(path.dirname(out), abs).split(path.sep).join("/")}")`;
  });
  return `<style>/* inlined from ${href} */\n${css}\n</style>`;
});

// 4) <img> art: each file embedded once as a CSS class background (cover from the top for photos, else contain)
const imgs = new Map();
html = html.replace(/<img class="([^"]+)" src="(mtx\/assets\/[^"]+)" alt="[^"]*"(?: style="([^"]*)")?>/g, (m, cls, p, st) => {
  const uri = dataUri(path.join(ROOT, p));
  if (!uri) return m;
  if (!imgs.has(p)) imgs.set(p, { n: imgs.size, uri });
  return `<i class="${cls} img-${imgs.get(p).n}" role="img"${st ? ` style="${st}"` : ""}></i>`;
});
const imgCss = [...imgs.entries()].map(([p, { n, uri }]) =>
  `.img-${n} { display: block; background: url("${uri}") ${/manager-/.test(p) ? "top / cover" : "center / contain"} no-repeat }`).join("\n");
html = html.replace("</head>", () => `<style>/* art, embedded once */\n${imgCss}\n</style>\n</head>`);

// 4b) <video src> used many times: embed the file once, a tiny script turns it into one blob URL for every video
const vids = new Map();
html = html.replace(/<video src="((?:mtx\/assets|demos\/img)\/[^"]+)"/g, (m, p) => {
  const abs = path.join(ROOT, p);
  if (!fs.existsSync(abs)) return m;
  if (!vids.has(p)) vids.set(p, { n: vids.size, b64: fs.readFileSync(abs).toString("base64"), type: MIME[path.extname(p).toLowerCase()] || "video/mp4" });
  return `<video data-vid="${vids.get(p).n}"`;
});
if (vids.size) {
  const data = [...vids.values()].map(v => `[${JSON.stringify(v.type)},"${v.b64}"]`).join(",");
  html = html.replace("</body>", () => `<script>/* videos embedded once (build-standalone-demo.mjs) */
(function () { const V = [${data}].map(([t, b]) => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: t })); });
  document.querySelectorAll("video[data-vid]").forEach(v => { v.src = V[+v.dataset.vid]; v.play?.().catch(() => {}); }); })();
</script>
</body>`);
}

// 5) any other mtx/assets or demos/img path left in the markup / page CSS -> data URI
html = html.replace(/(["(])((?:mtx\/assets|demos\/img)\/[^"')]+)/g, (m, q, p) => { const uri = dataUri(path.join(ROOT, p)); return uri ? q + uri : m; });

fs.writeFileSync(out, html);
console.log(`${outArg}: ${(html.length / 1024).toFixed(0)} KB, ${cache.size} files embedded, ${imgs.size} art images`);
