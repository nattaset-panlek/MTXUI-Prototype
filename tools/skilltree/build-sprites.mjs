// Skill icon sprite sheets: one grid sheet per style and skill type, 1:1 cells of 256 x 256, no padding.
//   mtx/assets/img/skills/<StyleFolder>/<TypeFolder>/sheet.png + sheet.json
// Cells hold the ART ONLY (transparent background). The frame (Base, ring, shade, Mask Clip / perk tier frame) is drawn by
// components/skill-frame.js from the skill's frameType, so one art cell serves every frame state and size.
//   Decisive / Special / Signature cell = the 144 icon space of the white art SVG scaled to 256 (feet on y 227.6).
//   Perk cell = the 116 perk-icon box (Figma 1333:108995) scaled to 256; one row per perk, columns Lv 1 / Lv 2 / Lv 3.
// Rendered with headless Chrome / Edge (no npm packages): a temp HTML page lays the cells out, the browser screenshots it.
// Run: node tools/skilltree/build-sprites.mjs   then   node tools/skilltree/build-v6.mjs  (points skills.json at the cells)
// New style: add an entry to STYLES (folder + cells per type), put its art in mtx/assets, run both scripts.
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
        { id: "pak-look-toi", name: "Pak Look Toi", src: PN + "pak-look-toi.svg" }] },
      Special: { frameType: "special", cells: [
        { id: "flying-knee-l", name: "Flying Knee L", src: PN + "special/flying-knee-l.svg" },
        { id: "spin-elbow-r", name: "Spin Elbow R", src: PN + "special/spin-elbow-r.svg" },
        { id: "superman-punch", name: "Superman Punch", src: PN + "special/superman-punch.svg" },
        { id: "tornado-kick", name: "Tornado Kick", src: PN + "special/tornado-kick.svg" },
        { id: "question-mark-kick-r", name: "Question Mark Kick R", src: PN + "special/question-mark-kick-r.svg" },
        { id: "spin-punch-r", name: "Spin Punch R", src: PN + "special/spin-punch-r.svg" },
        { id: "axe-kick-r", name: "Axe Kick R", src: PN + "special/axe-kick-r.svg" }] },
      Signature: { frameType: "signature", cells: [] },   // no Signature art yet: sheet.json only, no sheet.png
      Perk: { frameType: "perk", cols: 3, cells: [...perk("pn_trip", "Rukklai Sam Jangwa"), ...perk("pn_cc", "Tlai Liam Bata"), ...perk("pn_flaw", "Jen Job Krabuan Tha")] }
    }
  }
};

function browser() {
  const b = BROWSERS.find(p => fs.existsSync(p));
  if (!b) throw new Error("No Chrome / Edge found for rendering");
  return b;
}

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
    const page = `<!DOCTYPE html><html><head><style>html,body{margin:0;background:transparent;overflow:hidden}
      img{position:absolute;width:${CELL}px;height:${CELL}px;object-fit:fill}</style></head><body>` +
      cells.map(c => `<img src="${pathToFileURL(path.join(ROOT, c.src)).href}" style="left:${c.x}px;top:${c.y}px">`).join("") + `</body></html>`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mtx-sprite-"));
    const html = path.join(tmp, "sheet.html");
    fs.writeFileSync(html, page);
    const r = spawnSync(browser(), ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      "--default-background-color=00000000", `--user-data-dir=${path.join(tmp, "profile")}`, "--allow-file-access-from-files",
      "--virtual-time-budget=3000", `--window-size=${json.width},${json.height}`, `--screenshot=${pngFile}`, pathToFileURL(html).href], { encoding: "utf8", timeout: 60000 });
    if (!fs.existsSync(pngFile)) throw new Error("render failed " + (r.stderr || "").slice(-400));
    fs.rmSync(tmp, { recursive: true, force: true });
  } else if (fs.existsSync(pngFile)) fs.rmSync(pngFile);
  fs.writeFileSync(path.join(dir, "sheet.json"), JSON.stringify(json, null, 1) + "\n");
  console.log(`${st.folder}/${typeName}: ${n} cells, ${cols} x ${rows}, ${json.width} x ${json.height}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const [id, st] of Object.entries(STYLES)) for (const [tn, t] of Object.entries(st.types)) build(id, st, tn, t);
}
