// Convert the MTX skill tree CSV into the asnise/Skill-tree_v3 editor format ({nodes, edges}).
// Perks become 3 nodes (Tier 1 -> 2 -> 3). Positions come from layout-phranakorn.json (chapter bands).
// Usage: node csv-to-skilltree-v3.mjs <input.csv> <output.json> [layout.json]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [, , inPath, outPath, layoutArg] = process.argv;
if (!inPath || !outPath) { console.error("usage: node csv-to-skilltree-v3.mjs <in.csv> <out.json> [layout.json]"); process.exit(1); }
const layout = JSON.parse(fs.readFileSync(layoutArg || path.join(here, "layout-phranakorn.json"), "utf8"));

function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

const rows = parseCSV(fs.readFileSync(inPath, "utf8"));
const H = rows.shift().map(h => h.trim());
const col = name => H.findIndex(h => h.toLowerCase().startsWith(name.toLowerCase()));
const C = { chunk: col("Chapter"), th: col("Name TH"), en: col("Name EN"), type: col("Type"), usage: col("Usage"),
  tag: col("Genre"), level: col("Level"), descTH: col("Description"), cd: col("Cooldown"), descEN: col("In-game"), next: col("Next Node") };

const STYLE = {
  "DSM":            { shape: "poly", polySides: 6, icon: "SkillIcon/Icon_KeySkill.png", kind: "active" },
  "Signature Move": { shape: "poly", polySides: 8, icon: "SkillIcon/Icon_KeySkill.png", kind: "active" },
  "Special Move":   { shape: "poly", polySides: 4, icon: "SkillIcon/Icon_Skill.png",    kind: "active" },
  "Perk":           { shape: "circle",             icon: "SkillIcon/Icon_Skill.png",    kind: "passive" },
  "Mini-Perk":      { shape: "rect",               icon: "SkillIcon/Icon_Attribute.png", kind: "passive" },
};
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const key = s => s.toLowerCase().replace(/\s+t([123])$/, " tier $1").trim();

const nodes = []; const byKey = new Map(); const next = []; const pairs = new Map();
let base = null, node = null;

const makeNode = (label, type, g, tier) => {
  const st = STYLE[type] || STYLE["Perk"];
  const n = {
    id: "pn_" + slug(label), label, kind: st.kind,
    role: g(C.level) === "Default" ? "base" : "normal",
    x: 0, y: 0, isActive: false, linkStyle: "curve",
    shape: st.shape, ...(st.polySides ? { polySides: st.polySides } : {}),
    iconPath: st.icon,
    description: g(C.descEN),
    extras: { type, nameTH: base.th + (tier ? ` ขั้น ${tier}` : ""), usage: base.usage, tag: base.tag, chunk: base.chunk, descriptionTH: g(C.descTH) },
  };
  if (tier) n.extras.tier = tier;
  const cd = g(C.cd) || (tier ? base.cd : ""); if (cd && cd !== "-") n.extras.cooldown = cd;
  nodes.push(n); byKey.set(key(label), n); return n;
};

for (const r of rows) {
  const g = i => (i >= 0 ? (r[i] || "").trim() : "");
  if (g(C.en)) {
    base = { en: g(C.en), th: g(C.th), type: g(C.type), usage: g(C.usage), tag: g(C.tag), chunk: g(C.chunk), cd: g(C.cd) };
    node = base.type === "Perk" ? makeNode(`${base.en} Tier 1`, "Perk", g, 1) : makeNode(base.en, base.type, g, 0);
  } else if (base && base.type === "Perk" && g(C.level)) {
    node = makeNode(`${base.en} Tier ${g(C.level)}`, "Perk", g, Number(g(C.level)));
  } else continue;
  for (const line of g(C.next).split(/\n/).map(s => s.trim()).filter(Boolean)) {
    const m = line.match(/^(→|↔)\s*(.+)$/); if (!m) continue;
    const t = m[2].trim(); if (/^—/.test(t)) continue;
    if (m[1] === "→") next.push([node.id, t]);
    else { const k = [node.label, t].map(key).sort().join("|"); pairs.set(k, [key(node.label), key(t)]); }
  }
}

const edges = []; const missing = []; let seq = 1;
for (const [fromId, t] of next) {
  const to = byKey.get(key(t));
  if (!to) { missing.push(`${fromId} -> ${t}`); continue; }
  if (!edges.some(e => e.from === fromId && e.to === to.id)) edges.push({ id: "e" + seq++, from: fromId, to: to.id, style: "curve" });
}
for (const [a, b] of pairs.values()) {
  const A = byKey.get(a), B = byKey.get(b);
  if (!A || !B) { missing.push(`↔ ${a} / ${b}`); continue; }
  A.extras.linkedWith = [A.extras.linkedWith, B.label].filter(Boolean).join(", ");
  B.extras.linkedWith = [B.extras.linkedWith, A.label].filter(Boolean).join(", ");
}

// layout
const placed = new Set(); const unplaced = [];
const put = (name, x, y) => {
  const n = byKey.get(key(name));
  if (!n) { missing.push(`layout: ${name}`); return; }
  n.x = x; n.y = y; placed.add(n.id);
};
const expand = name => name.endsWith("*") ? [1, 2, 3].map(t => `${name.slice(0, -1)} Tier ${t}`) : [name];
let y = 0;
layout.chapters.forEach((ch, i) => {
  if (i > 0) y += layout.chapterGap;
  if (ch.gates) { ch.gates.forEach(([x, n]) => put(n, x, y)); y += layout.gateGap; }
  let deepest = 0;
  for (const [x, list] of ch.columns || []) {
    const names = list.flatMap(expand);
    names.forEach((n, k) => put(n, x, y + k * layout.rowGap));
    deepest = Math.max(deepest, names.length);
  }
  if (ch.finals) {
    // finals sit on the last row the columns use, or one row below if a column is that deep
    const lastMoveRow = (ch.columns || []).some(([, l]) => !l.at(-1).endsWith("*")) ? deepest - 1 : deepest;
    ch.finals.forEach(([x, n]) => put(n, x, y + lastMoveRow * layout.rowGap));
    deepest = Math.max(deepest, lastMoveRow + 1);
  }
  y += Math.max(0, deepest - 1) * layout.rowGap;
});
for (const [name, x] of Object.entries(layout.xOverrides || {})) { if (name.startsWith('_')) continue; const n = byKey.get(key(name)); if (n) n.x = x; else missing.push('override: ' + name); }
nodes.forEach(n => { if (!placed.has(n.id)) unplaced.push(n.label); });

fs.writeFileSync(outPath, JSON.stringify({ nodes, edges, edgeSeq: seq }, null, 2));
const count = {}; nodes.forEach(n => count[n.extras.type] = (count[n.extras.type] || 0) + 1);
const pos = new Set(nodes.map(n => n.x + "," + n.y));
console.log(JSON.stringify({ nodes: nodes.length, edges: edges.length, count, linkedPairs: pairs.size, missing, unplaced, overlaps: nodes.length - pos.size, height: y }, null, 1));
