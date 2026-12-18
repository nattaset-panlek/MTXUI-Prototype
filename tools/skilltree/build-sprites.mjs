// Skill icons: ONE 256 x 256 PNG PER SKILL (1:1, transparent), the files the prototype loads:
//   mtx/assets/img/skills/<StyleFolder>/<TypeFolder>/<id>.png   (perk: <perk id>-lv1.png, -lv2.png, -lv3.png)
// Art only: the frame (Base, ring, shade, Mask Clip / perk tier frame) is drawn by components/skill-frame.js from frameType.
//   Decisive / Special / Signature = the 144 icon space of the white art SVG scaled to 256 (feet on y 227.6).
//   Perk = the 116 perk-icon box (Figma 1333:108995) scaled to 256.
// Frame layers (mtx/assets/img/skills/_frame/<frameType>/*.png, 256 x 256) are rendered from components/skill-frame.js itself, so they
// match the prototype pixel for pixel; see frameLayers() and docs/SKILL-FRAME-STANDARD.md "PNG layers".
// Optional: --sheets also writes a grid sheet per type (sheet.png + sheet.json) for export only; the prototype does not read them.
// Rendered with headless Chrome / Edge (no npm packages).
// Run: node tools/skilltree/build-sprites.mjs [--sheets]   then   node tools/skilltree/build-v6.mjs  (points skills.json at the files)
// New skill: put its art in STYLES (or drop <id>.png in the type folder by hand), map it in build-v6.mjs, run both scripts.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = "mtx/assets/img/skills/";
const CELL = 256;
const BROWSERS = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"];

const PN = "mtx/assets/svg/skill/phranakhon/", PK = "mtx/assets/img/perk/";
// node kind (frameType) -> type folder
export const TYPE_FOLDER = { decisive: "DecisiveMove", special: "Special", signature: "Signature", attribute: "Attribute", perk: "Perk" };
const SHEETS = process.argv.includes("--sheets");
const perk = (id, name) => [1, 2, 3].map(lv => ({ id: `${id}-lv${lv}`, perk: id, level: lv, name: `${name} Lv ${lv}`, src: `${PK}${id}-lv${lv}.webp` }));
// type folder -> frameType + cells (id = cell key, src = source art). Folder names: DecisiveMove, Special, Signature, Perk.
export const STYLES = {
  phranakhon: {
    folder: "Phranakhon",
    types: {
      DecisiveMove: { frameType: "decisive", cells: [
        { id: "bata-loob-pak", name: "Bata Loob Pak", src: PN + "bata-loob-pak.svg" },
        { id: "naka-bid-hang", name: "Naka Bid Hang", src: PN + "naka-bid-hang.svg" },
        { id: "salab-fan-pla", name: "Salab Fan Pla", src: PN + "salab-fan-pla.svg" },
        { id: "pak-look-toi", name: "Pak Look Toi", src: PN + "pak-look-toi.svg" },
        // added 2026-12-16 (Figma 1378:143446), not a node in the 2026-12-15 tree sheet yet
        { id: "chorakhe-fad-hang", name: "Chorakhe Fad Hang", src: PN + "chorakhe-fad-hang.svg" },
        // added 2026-12-16 (Figma 1382:143615), not a node in the 2026-12-15 tree sheet yet
        { id: "dab-chawala", name: "Dab Chawala", src: PN + "dab-chawala.svg" }] },
      Special: { frameType: "special", cells: [
        { id: "flying-knee-l", name: "Flying Knee L", src: PN + "special/flying-knee-l.svg" },
        { id: "spin-elbow-r", name: "Spin Elbow R", src: PN + "special/spin-elbow-r.svg" },
        { id: "superman-punch", name: "Superman Punch", src: PN + "special/superman-punch.svg" },
        { id: "tornado-kick", name: "Tornado Kick", src: PN + "special/tornado-kick.svg" },
        { id: "question-mark-kick-r", name: "Question Mark Kick R", src: PN + "special/question-mark-kick-r.svg" },
        { id: "spin-punch-r", name: "Spin Punch R", src: PN + "special/spin-punch-r.svg" },
        { id: "axe-kick-r", name: "Axe Kick R", src: PN + "special/axe-kick-r.svg" },
        // added 2026-12-16 (Figma 1378:143556), not a node in the 2026-12-15 tree sheet yet
        { id: "chorakhe-fad-hang", name: "Chorakhe Fad Hang", src: PN + "special/chorakhe-fad-hang.svg" }] },
      Signature: { frameType: "signature", cells: [
        { id: "knee-leg-catch", name: "Knee Leg Catch", src: PN + "signature/knee-leg-catch.svg" },
        { id: "amped-straight-punch", name: "Amped Straight Punch", src: PN + "signature/amped-straight-punch.svg" },
        { id: "elbow-leg-catch", name: "Elbow Leg Catch", src: PN + "signature/elbow-leg-catch.svg" },   // tree node pn_sgm_elbowcatch (sheet 2026-12-15)
        { id: "amped-body-kick", name: "Amped Body Kick", src: PN + "signature/amped-body-kick.svg" }] },
      // Attribute symbols (user 2026-12-15, Figma Prototype group 1355:114370): file = node id, square-fitted symbol (drawn in the 64 art box)
      Attribute: { frameType: "attribute", cells: [
        { id: "pn2_block", name: "Block Strength", src: PN + "attribute/pn2_block.svg" },
        { id: "pn3_maxsta", name: "Max Stamina", src: PN + "attribute/pn3_maxsta.svg" },
        { id: "pn4_crit", name: "Critical Damage", src: PN + "attribute/pn4_crit.svg" },
        { id: "pn5_staregen", name: "Stamina Regeneration", src: PN + "attribute/pn5_staregen.svg" },
        { id: "pn13_maxstaeff", name: "Damage Reduction", src: PN + "attribute/pn13_maxstaeff.svg" },
        { id: "pn16_combosta", name: "Combo Stamina Efficiency", src: PN + "attribute/pn16_combosta.svg" },   // not in the 2026-12-15 sheet (2-1 is now Combo Timer Duration); kept
        { id: "pn17_hopsta", name: "Hop Stamina Efficiency", src: PN + "attribute/pn17_hopsta.svg" },
        { id: "pn18_combopow", name: "Critical Rate", src: PN + "attribute/pn18_combopow.svg" },
        { id: "pn27_knee", name: "Knee Power", src: PN + "attribute/pn27_knee.svg" },
        // added 2026-12-16 from Figma group 1355:114475 (user-sized slots after Knee Power)
        { id: "pn_combotimer", name: "Combo Timer Duration", src: PN + "attribute/pn_combotimer.svg" },
        { id: "pn30_punch", name: "Punch Power", src: PN + "attribute/pn30_punch.svg" },
        { id: "pn31_kick", name: "Kick Power", src: PN + "attribute/pn31_kick.svg" },
        { id: "pn45_elbow", name: "Elbow Power", src: PN + "attribute/pn45_elbow.svg" }] },
      Perk: { frameType: "perk", cols: 3, cells: [...perk("pn_trip", "Rukklai Sam Jangwa"), ...perk("pn_cc", "Tlai Liam Bata"), ...perk("pn_flaw", "Jen Job Krabuan Tha")] }
    }
  }
};

function browser() {
  const b = BROWSERS.find(p => fs.existsSync(p));
  if (!b) throw new Error("No Chrome / Edge found for rendering");
  return b;
}

// render a page with headless Chrome to a transparent PNG (w x h). base = folder that relative URLs resolve against.
function shot(body, w, h, file, base = ROOT) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mtx-sprite-"));
  const html = path.join(tmp, "page.html");
  fs.writeFileSync(html, `<!DOCTYPE html><html><head><base href="${pathToFileURL(base).href}/"><style>html,body{margin:0;background:transparent;overflow:hidden}
    img{position:absolute;object-fit:fill}</style></head><body>${body}</body></html>`);
  if (fs.existsSync(file)) fs.rmSync(file);
  const r = spawnSync(browser(), ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--default-background-color=00000000", `--user-data-dir=${path.join(tmp, "profile")}`, "--allow-file-access-from-files",
    "--virtual-time-budget=3000", `--window-size=${w},${h}`, `--screenshot=${file}`, pathToFileURL(html).href], { encoding: "utf8", timeout: 60000 });
  if (!fs.existsSync(file)) throw new Error("render failed " + (r.stderr || "").slice(-400));
  fs.rmSync(tmp, { recursive: true, force: true });
}
const imgTag = (src, x, y) => `<img src="${pathToFileURL(path.join(ROOT, src)).href}" style="left:${x}px;top:${y}px;width:${CELL}px;height:${CELL}px">`;

function build(styleId, st, typeName, t) {
  const dir = path.join(ROOT, OUT, st.folder, typeName);
  fs.mkdirSync(dir, { recursive: true });
  const n = t.cells.length, cols = n ? (t.cols || Math.ceil(Math.sqrt(n))) : 0, rows = n ? Math.ceil(n / cols) : 0;
  const cells = t.cells.map((c, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    return { id: c.id, name: c.name, ...(c.perk ? { perk: c.perk, level: c.level } : {}), col, row, x: col * CELL, y: row * CELL, w: CELL, h: CELL, src: c.src };
  });
  const json = { style: styleId, folder: st.folder, type: typeName, frameType: t.frameType, image: n ? "sheet.png" : null,
    cell: CELL, cols, rows, width: cols * CELL, height: rows * CELL, cells };
  const pngFile = path.join(dir, "sheet.png");
  if (n) {
    for (const c of cells) if (!fs.existsSync(path.join(ROOT, c.src))) throw new Error("missing source " + c.src);
    for (const c of cells) shot(imgTag(c.src, 0, 0), CELL, CELL, path.join(dir, c.id + ".png"));   // the product: one file per icon / level
    if (SHEETS) shot(cells.map(c => imgTag(c.src, c.x, c.y)).join(""), json.width, json.height, pngFile);
  }
  if (SHEETS) fs.writeFileSync(path.join(dir, "sheet.json"), JSON.stringify(json, null, 1) + "\n");
  else for (const f of ["sheet.png", "sheet.json"]) if (fs.existsSync(path.join(dir, f))) fs.rmSync(path.join(dir, f));   // not used by the prototype
  console.log(`${st.folder}/${typeName}: ${n} icon PNGs${SHEETS && n ? `, sheet ${cols} x ${rows}` : ""}`);
}

// ---- Frame layers: one 256 PNG per layer, same centre and scale per frameType, stack bottom to top and drop the icon PNG in.
//   decisive / special / signature: 144 slot space -> 256 (x 1.7778), same as the icon PNGs, so the icon goes at 0,0 256.
//     base.png (Base Shape, black) > ring.png (FRAMES ring colour) > shade.png (Clip Shape gradient under the Union mask)
//     > icon PNG masked by art-mask.png (Mask Clip, white = keep; it is open above the frame so art may rise out of the top)
//   perk: the Gold frame reaches past the 144 box, so perk layers use x 1.6552 of the slot (.931 of the move scale):
//     slot 144 box = 238.34 at 8.83,8.83; Base 128 = 211.9 at 22.1; perk art box 116 = 192 at 32,32 (the perk icon PNG goes there).
export const PERK_K = 192 / 116;   // px per slot unit for perk layers
const FRAME_DIR = OUT + "_frame/";
function frameLayers() {
  const css = "mtx/css/skill-frame.css", js = "mtx/js/components/skill-frame.js";
  const head = `<link rel="stylesheet" href="${css}"><script src="${js}"></script><div id="h"></div>`;
  const run = code => `<script>document.addEventListener("DOMContentLoaded",()=>{const SF=MTX_SKILL_FRAME,h=document.getElementById("h");${code}})</script>`;
  const files = [];
  for (const type of ["decisive", "special", "signature"]) {
    const dir = path.join(ROOT, FRAME_DIR, type);
    fs.mkdirSync(dir, { recursive: true });
    // the live slot at 256, art off; keep one child of the #sf-mv symbol (0 base, 1 ring, 2 shade)
    const layers = { base: 0, ring: 1, shade: 2 };
    for (const [name, keep] of Object.entries(layers)) {
      shot(head + run(`h.innerHTML=SF.html({type:"${type}",icon:false,size:256});[...document.querySelectorAll("#sf-mv > *")].forEach((e,i)=>{if(i!==${keep})e.remove()})`), CELL, CELL, path.join(dir, name + ".png"));
      files.push(`${type}/${name}.png`);
    }
    // Mask Clip as a white alpha mask in the same 144 -> 256 space (the path skill-frame.js masks the art with)
    shot(head + run(`SF.html({type:"${type}",icon:false});const d=document.querySelector("#sf-mv-clip path").getAttribute("d");h.innerHTML='<svg width="256" height="256" viewBox="0 0 144 144" style="display:block"><path fill="#fff" d="'+d+'"/></svg>'`), CELL, CELL, path.join(dir, "art-mask.png"));
    files.push(`${type}/art-mask.png`);
  }
  const dir = path.join(ROOT, FRAME_DIR, "perk");
  fs.mkdirSync(dir, { recursive: true });
  const size = 144 * PERK_K, off = (CELL - size) / 2;
  for (const [name, o] of [["frame-empty", '{state:"empty"}'], ["frame-lv1", "{tier:1}"], ["frame-lv2", "{tier:2}"], ["frame-lv3", "{tier:3}"]]) {
    // live perk slot, art and plus removed: the tier frame (perk-t0..3.svg, its Base included) at the slot box
    shot(head + run(`h.innerHTML=SF.html(Object.assign({type:"perk",icon:false,size:${size}},${o}));h.querySelectorAll(".sf__plus,.sf__flag,.sf__elab").forEach(e=>e.remove());h.style.cssText="position:absolute;left:${off}px;top:${off}px"`), CELL, CELL, path.join(dir, name + ".png"));
    files.push(`perk/${name}.png`);
  }
  console.log("frame layers:", files.length, "->", FRAME_DIR);
  stackPreview(head, run);
}

// _frame/stack-preview.png: top row = PNG layers stacked + icon PNG (CSS mask-image = art-mask.png),
// bottom row = the live slot from skill-frame.js with the same art. Columns: decisive, special, signature, perk Lv 1 / 2 / 3.
function stackPreview(head, run) {
  const F = FRAME_DIR, P = OUT + "Phranakhon/";
  const mv = [["decisive", P + "DecisiveMove/naka-bid-hang.png"], ["special", P + "Special/superman-punch.png"], ["signature", P + "Signature/knee-leg-catch.png"]];
  const pk = [1, 2, 3].map(lv => P + `Perk/pn_trip-lv${lv}.png`);
  const L = (src, x, y, extra = "") => `<img src="${src}" style="left:${x}px;top:${y}px;width:256px;height:256px;${extra}">`;
  let top = "";
  mv.forEach(([t, icon], i) => {
    const x = i * CELL;
    top += ["base", "ring", "shade"].map(l => L(`${F}${t}/${l}.png`, x, 0)).join("") +
      L(icon, x, 0, `-webkit-mask:url(${F}${t}/art-mask.png) 0 0/256px 256px no-repeat;mask:url(${F}${t}/art-mask.png) 0 0/256px 256px no-repeat`);
  });
  pk.forEach((icon, i) => { const x = (3 + i) * CELL; top += L(`${F}perk/frame-lv${i + 1}.png`, x, 0) + `<img src="${icon}" style="left:${x + 32}px;top:32px;width:192px;height:192px">`; });
  const size = 144 * PERK_K, off = (CELL - size) / 2;
  const live = run(`const o=[${mv.map(([t, icon]) => `{type:"${t}",icon:"${icon}",size:256}`).join(",")},${pk.map((icon, i) => `{type:"perk",tier:${i + 1},icon:"${icon}",size:${size}}`).join(",")}];
    h.style.cssText="position:absolute;left:0;top:256px";h.innerHTML=o.map((p,i)=>'<div style="position:absolute;top:'+(i>2?${off}:0)+'px;left:'+(i*256+(i>2?${off}:0))+'px">'+SF.html(p)+'</div>').join("");h.querySelectorAll(".sf__flag,.sf__elab").forEach(e=>e.remove())`);
  shot(`<div style="position:absolute;inset:0;background:#3a3a40"></div>` + top + head + live, CELL * 6, CELL * 2, path.join(ROOT, F, "stack-preview.png"));
  console.log("stack preview -> " + F + "stack-preview.png");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const [id, st] of Object.entries(STYLES)) for (const [tn, t] of Object.entries(st.types)) build(id, st, tn, t);
  frameLayers();
}
