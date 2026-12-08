/* Card details table = Figma "col-compare__table" 1127:85852 in frame 1126:84470 ("RandomEvent - Normal Hand", Y pressed).
   One renderer for the Random Event, Interview and Social mention detail views (sim-events.js, Y on a card).
     MTX_COMPARE.html({ chip, color, name, rows: [{ k, v }] }) -> table markup
     MTX_COMPARE.row(k, v)                                     -> one row model
     MTX_COMPARE.parseLine("+1,500 Money")                     -> { k: "Money", v: "+1,500" } (text without a number -> Outcome)
   Layout (Figma px): head = type chip 28 high + name Industry Bold 40/52 in the chip colour; table from y 152,
   header STAT / RESULT (#acacbb Bold 14), rows Demi 18 stat + Bold 18 result right aligned at x 919, 1 px #4e4e4e lines, 1129 wide.
   CSS: screens.css block "Card details (compare-table.js)". */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const row = (k, v) => ({ k, v });

  function parseLine(line) {
    const t = String(line || "").trim();
    const m = t.match(/^([+-]?\s*[\d,.]+%?)\s+(.+)$/);
    if (!m) return row("Outcome", t);
    const raw = m[1].replace(/\s/g, ""), num = Number(raw.replace(/[,%+]/g, ""));
    const v = (raw.startsWith("-") ? "-" : "+") + Math.abs(num).toLocaleString("en-US") + (raw.endsWith("%") ? "%" : "");
    return row(m[2].replace(/\bFan\b/, "Fans").replace(/^Increase /, ""), v);
  }

  function html(m) {
    const rows = m.rows && m.rows.length ? m.rows : [row("Effect", "None")];
    const long = String(m.name || "").length > 34;
    return `<div class="cmp" style="--cmp-acc:${m.color || "#f6f1eb"}">
        <div class="cmp__head">
          <span class="cmp__chip">${esc(m.chip)}</span>
          <h2 class="cmp__name${long ? " cmp__name--long" : ""}">${esc(m.name)}</h2>
        </div>
        <div class="cmp__table" role="table">
          <div class="cmp__row cmp__row--head" role="row"><span role="columnheader">Stat</span><span role="columnheader">Result</span></div>
          ${rows.map(r => `<div class="cmp__row" role="row"><span class="cmp__k" role="cell">${esc(r.k)}</span><span class="cmp__v" role="cell">${esc(r.v)}</span></div>`).join("")}
        </div>
      </div>`;
  }

  window.MTX_COMPARE = { html, row, parseLine };
})();
