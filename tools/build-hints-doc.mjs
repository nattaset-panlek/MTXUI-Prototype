// Builds docs/HINTS.md (table of every hint bar) from mtx/js/data/hints.js. Run: node tools/build-hints-doc.mjs
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, "mtx/js/data/hints.js"), "utf8"), ctx);
const ORDER = ["b","a","x","y","lb+rb","lb","rb","lt+rt","lt","rt","zl+zr","zl","zr","du+dd","dl+dr","dud","dlr","dl","dr","dall","ls","rs","menu","view"];
const rank = k => { const i = ORDER.indexOf(k); return i < 0 ? ORDER.indexOf("menu") : i; };
const KEY = { b: "B", a: "A", x: "X", y: "Y", lb: "LB", rb: "RB", lt: "LT", rt: "RT", zl: "ZL", zr: "ZR", ls: "LS", rs: "RS", menu: "Start", view: "View", dl: "Left", dr: "Right", du: "Up", dd: "Down", dud: "Up Down", dlr: "Left Right", dall: "D-pad" };
const key = k => k.split("+").map(p => KEY[p] || p).join(" ");
const cell = v => { const o = typeof v === "object" ? v : { label: v }; return o.label + (o.off ? " (off)" : "") + (o.only ? ` [${o.only}]` : ""); };
const rows = Object.entries(ctx.window.MTX_HINTS).map(([id, s]) => `| ${s.screen} | ${s.state || ""} | \`${id}\` | ${Object.entries(s.keys).sort((p, q) => rank(p[0]) - rank(q[0])).map(([k, v]) => `${key(k)} ${cell(v)}`).join(" / ")} | ${s.note || ""} |`);
const out = `# Hint bars (all screens)\n\nGenerated from \`mtx/js/data/hints.js\` by \`node tools/build-hints-doc.mjs\`. Edit the data file, not this table.\nKeys shown in the standard order (docs/HINT-BAR-ORDER.md). [pc] / [console] / [feature id] = only on that platform (data/platform.js).\n\n| Screen | State | Id | Keys | Note |\n|---|---|---|---|---|\n${rows.join("\n")}\n`;
fs.writeFileSync(path.join(root, "docs/HINTS.md"), out); console.log(`docs/HINTS.md: ${rows.length} hint bars`);
