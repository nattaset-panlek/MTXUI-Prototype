/* Dev tools > Player data (user 2026-12-22)
   One place for the values that gate goals and unlocks, while each system still keeps its own save.
     Live    MTX_PLAYER (E / S / R, Style level, Skill points of every style), Tactical "all styles unlocked", Media fans
     Saved   the other screens read their key once at page load: edit, then "Reload to apply"
     Presets write both, then reload the page. Read only: values derived from others or kept in memory only.
   Full list of keys, where they are read and what is safe: docs/review-2026-12-22/05-player-data-inventory.md */
(() => {
  const host = document.getElementById("tabContentPlayer");
  if (!host) return;
  const P = () => window.MTX_PLAYER;
  const S = id => window.MTX_SCREENS?.[id];
  const toast = m => window.MTX?.api?.toast?.(m);
  const ls = {   // same "mtx." prefix as app.js store
    get(k, d) { try { return localStorage.getItem("mtx." + k) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("mtx." + k, v); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem("mtx." + k); } catch (e) { /* private mode */ } }
  };
  const json = (k, d) => { try { return JSON.parse(ls.get(k, "")) ?? d; } catch (e) { return d; } };
  const fmt = n => Number.isFinite(+n) ? Math.round(+n).toLocaleString("en-US") : String(n);
  const STYLES = ["phranakhon", "south", "isan", "north", "west"];
  const styleName = id => S("tactical")?.getStyles?.()?.[id]?.title || id;
  const maxLv = t => (window.MTX_PLAYER_DATA?.[t] || []).length || 1;

  // ---- unlock lists (for "all" / "none")
  const allItems = () => (window.MTX_ITEMS?.all?.() || []).map(it => it.id);
  const allRewards = () => [...new Set(STYLES.flatMap(id => (window.MTX_ITEMS?.rewardIds?.(id) || []).flat()))];
  const allCollection = () => {
    const ev = window.MTX_RANDOM_EVENTS || [];
    return { mgr: (window.MTX_MGMT?.managers?.() || []).map(m => m.id), spon: window.MTX_MGMT?.sponsorIds?.() || [],
      evt: ev.map(e => e.id), evv: ev.flatMap(e => (e.variants || []).map(v => v.id)), scn: [] };
  };
  const part = (o, f) => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a.slice(0, Math.ceil(a.length * f))]));
  const EMPTY_COL = { mgr: [], spon: [], evt: [], evv: [], scn: [] };

  // ---- saved values: key, label, note (read once at page load unless the note says otherwise)
  const SAVED = [
    ["store_r", "R points", "Store R Shop and Rewards, read on enter"],
    ["ticket_customize", "Customize tickets", "Loadout inventory"],
    ["fitness", "Match fitness", "Management"],
    ["simDayCount", "Simulated days", "Management, manager needs over 365"],
    ["sponsorDaysLeft", "Sponsor days left", "Management"]
  ];
  const LISTS = [
    ["store_owned", "Store items owned", () => json("store_owned", []).length, () => allItems().length],
    ["rewards_claimed", "Rewards claimed", () => ls.get("rewards_claimed", "").split(",").filter(Boolean).length, () => allRewards().length],
    ["mtx_collection", "Collection cards", () => Object.values(json("mtx_collection", {})).filter(Array.isArray).reduce((n, a) => n + a.length, 0),
      () => Object.values(allCollection()).reduce((n, a) => n + a.length, 0)]
  ];
  const setList = (k, all) => {
    if (k === "store_owned") { ls.set(k, JSON.stringify(all ? allItems() : [])); if (!all) ls.set("store_stacks", "{}"); }
    if (k === "rewards_claimed") { ls.set(k, all ? allRewards().join(",") : ""); ls.set("rewards_fig1", "1"); }
    if (k === "mtx_collection") ls.set(k, JSON.stringify(all ? allCollection() : EMPTY_COL));
  };

  // ---- presets: live values through MTX_PLAYER, saved keys, then a reload so every screen reads them
  const prog = (e, s, r, sk) => ({ e: { level: e, xp: 0 }, s: { level: s, xp: 0 }, r: { level: r, xp: 0 }, skillTotal: sk });
  const PRESETS = {
    fresh: { label: "New player", prog: prog(1, 1, 1, 0), style: 1, wallet: { rp: 0, l: 0, cash: 0 }, all: 0, unlock: "0",
      saved: { store_r: 0, ticket_customize: 0, fitness: 30, simDayCount: 0, sponsorDaysLeft: 18, social_followers: 0 }, wipe: ["skills.v1", "attr_state"] },
    mid: { label: "Mid game", prog: prog(30, 20, 15, 25), style: 3, wallet: { rp: 450, l: 1200, cash: 250000 }, all: 0.4, unlock: "1",
      saved: { store_r: 5000, ticket_customize: 3, fitness: 30, simDayCount: 120, sponsorDaysLeft: 18, social_followers: 300000 } },
    end: { label: "End game, all unlocked", prog: prog(100, 100, 100, 300), style: 5, wallet: { rp: 1200, l: 99999, cash: 99999999 }, all: 1, unlock: "1",
      saved: { store_r: 999999, ticket_customize: 99, fitness: 60, simDayCount: 400, sponsorDaysLeft: 18, social_followers: 1000000 } }
  };
  // every key the presets and Reset touch (dev / layout settings are left alone)
  const RESET_KEYS = ["player", "store_cash", "skillTotal", "store_r", "store_owned", "store_stacks", "rewards_claimed", "rewards_fig1", "rewards_page",
    "ticket_customize", "social_followers", "social_my_posts", "fitness", "simDayCount", "simDate", "sponsorDaysLeft", "sponsorStage",
    "sponsorDeadlineLeft", "sponsorProgress", "mtx_personal_manager", "mtx_sponsor", "managerHiredDate", "sponsorSignedDate",
    "mtx_collection", "styleUnlockAll", "attr_state", "skills.v1", "mtx_match_history_v2"];
  const reload = msg => { toast(msg + ", reloading"); setTimeout(() => location.reload(), 400); };

  function applyPreset(id) {
    const p = PRESETS[id], pl = P();
    if (!pl) return toast("MTX_PLAYER is missing");
    STYLES.forEach(s => { pl.setStyleProg(s, p.prog); pl.setStyle(s, { level: p.style, quests: 0 }); });
    pl.set(p.wallet);
    Object.entries(p.saved).forEach(([k, v]) => ls.set(k, v));
    ls.set("styleUnlockAll", p.unlock);
    ls.set("mtx_personal_manager", ""); ls.set("mtx_sponsor", ""); ls.set("sponsorStage", "active");
    ls.set("store_owned", JSON.stringify(allItems().slice(0, Math.ceil(allItems().length * p.all)))); ls.set("store_stacks", "{}");
    ls.set("rewards_claimed", allRewards().slice(0, Math.ceil(allRewards().length * p.all)).join(",")); ls.set("rewards_fig1", "1");
    ls.set("mtx_collection", JSON.stringify(part(allCollection(), p.all)));
    (p.wipe || []).forEach(ls.del);
    reload(p.label);
  }
  // writes past every clamp on purpose: 0, negative, huge and NaN (JSON has no NaN, so "NaN" strings stand in)
  function applyBroken() {
    const st = P()?.get() || {};
    Object.assign(st, { e: { level: -5, xp: -100 }, s: { level: 1e9, xp: 1e15 }, r: { level: 0, xp: "NaN" }, skillTotal: -3, rp: "NaN", l: 1e15, cash: -500 });
    try { localStorage.setItem("mtx.player", JSON.stringify(st)); } catch (e) { /* private mode */ }
    Object.entries({ store_r: "NaN", ticket_customize: "-3", fitness: "-50", simDayCount: "NaN", sponsorDaysLeft: "0", social_followers: "1e15" })
      .forEach(([k, v]) => ls.set(k, v));
    location.reload();   // at once: an MTX_PLAYER change in between would save the clamped state over it
  }
  function resetAll() {
    if (!confirm("Reset player data: progress of every style, wallet, unlocks, Management, Media and history back to the defaults?")) return;
    RESET_KEYS.forEach(ls.del);
    location.reload();
  }

  // ---- markup
  const cell = (attrs, w = 56) => `<input type="number" ${attrs} style="width:${w}px">`;
  const row6 = "grid-template-columns:minmax(90px,1fr) repeat(5,auto)";
  const mgrs = () => (window.MTX_MGMT?.managers?.() || []).map(m => `<option value="${m.id}">${m.name}</option>`).join("");
  const spons = () => (window.MTX_MGMT?.sponsorIds?.() || []).map(id => `<option value="${id}|1|0">${window.MTX_MGMT.contract?.(id, 1, 0)?.name || id}</option>`).join("");
  const wrap = document.createElement("div");
  wrap.className = "pl-cards";
  wrap.style.marginTop = "14px";
  wrap.innerHTML = `
    <section class="pl-card">
      <h3 class="dev-sec__title">Presets</h3>
      <p class="dev-note">Writes every value on this tab, then reloads the page</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${Object.entries(PRESETS).map(([id, p]) => `<button type="button" class="chip" data-pd-preset="${id}">${p.label}</button>`).join("")}
        <button type="button" class="chip" data-pd-broken title="0, negative, huge and NaN values, past every clamp">Broken numbers test</button>
        <button type="button" class="chip chip--danger" data-pd-reset>Reset to defaults</button>
      </div>
    </section>
    <section class="pl-card">
      <h3 class="dev-sec__title">Progress of every style, live</h3>
      <div class="pl-grid">
        <div class="pl-tr pl-tr--head" style="${row6}"><span>Style</span><span>E</span><span>S</span><span>R</span><span>Style</span><span>Skill pts</span></div>
        ${STYLES.map(id => `<div class="pl-tr" style="${row6}"><span class="pl-k" data-pd-name="${id}">${id}</span>
          ${["e", "s", "r", "st", "sk"].map(f => cell(`data-pd-style="${id}" data-pd-f="${f}"`, 52)).join("")}</div>`).join("")}
      </div>
      <p class="dev-note">A level typed here starts at 0 XP. Wallet and the active style: cards above</p>
    </section>
    <section class="pl-card">
      <h3 class="dev-sec__title">Unlocks and saved values</h3>
      <div class="pl-grid">
        <div class="pl-tr"><span class="pl-k">All Tactical styles unlocked<small>live</small></span><input type="checkbox" data-pd-unlock></div>
        <div class="pl-tr"><span class="pl-k">Fans<small>Media, live</small></span>${cell("data-pd-fans", 90)}</div>
        ${SAVED.map(([k, name, note]) => `<div class="pl-tr"><span class="pl-k">${name}<small>${note}</small></span>${cell(`data-pd-ls="${k}"`, 90)}</div>`).join("")}
        <div class="pl-tr"><span class="pl-k">Manager<small>Management</small></span><select data-pd-sel="mtx_personal_manager"><option value="">None</option>${mgrs()}</select></div>
        <div class="pl-tr"><span class="pl-k">Sponsor<small>Management, tier 1 contract</small></span><select data-pd-sel="mtx_sponsor"><option value="">None</option>${spons()}</select></div>
        ${LISTS.map(([k, name]) => `<div class="pl-tr"><span class="pl-k">${name}<small data-pd-count="${k}"></small></span>
          <button type="button" class="chip" data-pd-all="${k}">All</button><button type="button" class="chip" data-pd-none="${k}">None</button></div>`).join("")}
      </div>
      <button type="button" class="chip chip--primary" data-pd-reload hidden>Reload to apply</button>
    </section>
    <section class="pl-card">
      <h3 class="dev-sec__title">Read only</h3>
      <div class="pl-grid" data-pd-ro></div>
    </section>`;
  host.appendChild(wrap);
  const $ = s => wrap.querySelector(s), $$ = s => [...wrap.querySelectorAll(s)];

  // ---- fill
  function readOnly() {
    const h = json("mtx_match_history_v2", null), pl = P()?.get();
    const rec = Array.isArray(h) ? (() => {
      const n = r => h.filter(m => String(m.result ?? m[0]).toUpperCase() === r).length, w = n("WIN");
      const ko = h.filter(m => String(m.result ?? m[0]).toUpperCase() === "WIN" && /KO/i.test(m.method ?? m[3] ?? "")).length;
      return `${w} W ${n("LOSS")} L ${n("DRAW")} D, KO rate ${w ? Math.round(ko / w * 100) : 0}%`;
    })() : "demo rows, no save yet";
    const rows = [
      ["Attribute points earned", pl ? fmt(P().attrTotal()) : "-", "E level x 5, the Attributes screen spends them"],
      ["Rank", S("leaderboard")?.rankOf?.(+pl?.rp || 0)?.label || "-", "from Rank points"],
      ["Quests", "Style level and quests above", "Quests screen counts from MTX_PLAYER"],
      ["Skill tree nodes", "edit in Skill tree", "mtx.skills.v1, cleared by New player"],
      ["Match history", rec, "20 rows, added by Career fights"],
      ["Leaderboard stats", "generated", "win rate and KO are random per load"],
      ["Tournament", "in memory", "ticket bought, round and wins are not saved"],
      ["Character slots", fmt(json("charSlots", []).filter(Boolean).length), "Character Select"]
    ];
    $("[data-pd-ro]").innerHTML = rows.map(([k, v, n]) => `<div class="pl-tr"><span class="pl-k">${k}<small>${n}</small></span><span>${v}</span></div>`).join("");
  }
  function fill() {
    const pl = P();
    if (pl) $$("[data-pd-style]").forEach(i => {
      if (document.activeElement === i) return;
      const id = i.dataset.pdStyle, f = i.dataset.pdF, pr = pl.styleProg(id);
      i.value = f === "st" ? pl.styleOf(id).level : f === "sk" ? pr.skillTotal : pr[f].level;
    });
    $$("[data-pd-name]").forEach(n => { n.textContent = styleName(n.dataset.pdName); });
    $("[data-pd-unlock]").checked = ls.get("styleUnlockAll", "0") === "1";
    $("[data-pd-fans]").value = S("media")?.getFollowers?.() ?? ls.get("social_followers", "");
    $$("[data-pd-ls]").forEach(i => { if (document.activeElement !== i) i.value = ls.get(i.dataset.pdLs, ""); });
    $$("[data-pd-sel]").forEach(s => { s.value = ls.get(s.dataset.pdSel, ""); });
    LISTS.forEach(([k, , have, all]) => { $(`[data-pd-count="${k}"]`).textContent = `${fmt(have())} of ${fmt(all())}`; });
    readOnly();
  }

  // ---- edits
  const dirty = what => { $("[data-pd-reload]").hidden = false; toast(`${what} saved, reload to apply`); fill(); };
  wrap.addEventListener("change", e => {
    const t = e.target, pl = P(), v = Math.round(+t.value);
    if (t.dataset.pdStyle && pl) {
      const id = t.dataset.pdStyle, f = t.dataset.pdF;
      if (f === "st") pl.setStyle(id, { level: v });
      else if (f === "sk") pl.setStyleProg(id, { skillTotal: v });
      else pl.setStyleProg(id, { [f]: { level: Math.max(1, Math.min(maxLv(f), v || 1)), xp: 0 } });
      toast(`${styleName(id)} ${f === "st" ? "Style" : f === "sk" ? "Skill points" : f.toUpperCase()} ${t.value}`);
    } else if (t.matches("[data-pd-unlock]")) {
      const tac = S("tactical");
      if (tac?.setUnlockAll) tac.setUnlockAll(t.checked); else ls.set("styleUnlockAll", t.checked ? "1" : "0");
      toast(`Tactical styles ${t.checked ? "all unlocked" : "locked"}`);
    } else if (t.matches("[data-pd-fans]")) {
      const m = S("media");
      if (m?.addFollowers) { m.addFollowers(v - m.getFollowers()); toast(`Fans ${fmt(m.getFollowers())}`); } else { ls.set("social_followers", v); dirty("Fans"); }
    } else if (t.dataset.pdLs) { ls.set(t.dataset.pdLs, t.value); dirty(t.closest(".pl-tr").querySelector(".pl-k").firstChild.textContent); }
    else if (t.dataset.pdSel) {
      ls.set(t.dataset.pdSel, t.value);
      if (t.dataset.pdSel === "mtx_sponsor") { ls.set("sponsorStage", "active"); ls.set("sponsorSignedDate", ""); }
      dirty(t.dataset.pdSel === "mtx_sponsor" ? "Sponsor" : "Manager");
    }
  });
  wrap.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.pdPreset) applyPreset(b.dataset.pdPreset);
    else if (b.hasAttribute("data-pd-broken")) applyBroken();
    else if (b.hasAttribute("data-pd-reset")) resetAll();
    else if (b.hasAttribute("data-pd-reload")) location.reload();
    else if (b.dataset.pdAll || b.dataset.pdNone) { const k = b.dataset.pdAll || b.dataset.pdNone; setList(k, !!b.dataset.pdAll); dirty(LISTS.find(l => l[0] === k)[1]); }
  });

  P()?.on(fill);
  document.querySelector('.figma-tab[data-tab="player"]')?.addEventListener("click", fill);
  fill();
})();
