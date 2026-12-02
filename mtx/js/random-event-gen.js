/* Random Event generation (user spec "random_event_generation_spec.md", 2026-12-02)
   ONE pure function: generateDailyEvent(state, rng) -> { kind, hand, daysSinceLastFanMeeting, rolls }.
   It never touches the page or the store; sim-events.js gives it the state and applies the result.

   Pools (from window.MTX_RANDOM_EVENTS type):
     AN All Negative (Bad Day only) | AP All Positive | TO Trade Off | AR Appear Random | MS Manager Special (EVN_1-3, Raul)
   state = {
     eventType: "Nothing" | "Active",
     hasRaul: bool,
     daysSinceLastFanMeeting: int,
     handSize: int,
     weights: { AP, AN, TO, AR },        // already buffed (Good / Bad Event Buffs)
     pools: { AN: [ev], AP: [ev], TO: [ev], AR: [ev] }   // only the entries available today (buildPools)
   }
   kind: "nothing" | "raul" | "badDay" | "shortage" | "burnedOut" | "normal"
   hand: event ids, e.g. ["EVN_1", "EVN_2", "EVN_3"]

   Steps, strictly in order (spec section 3):
     0 Nothing gate      eventType "Nothing" -> no cards (Daily Tick still runs: sim-events / screen-manager)
     1 Manager Special   hasRaul: P = 0.15 x daysSinceLastFanMeeting -> [EVN_1, EVN_2, EVN_3], counter = 0
     2 Bad Day           random() < AN / (AP + AN + TO + AR) -> unique cards from AN, hand shrinks to the pool size
                         (Pool Shortage); EVN_5 Burned Out in the hand -> [EVN_5] only
     3 Normal hand       each slot: category from {AP, TO, AR} by weight, then an entry of that pool */
(function () {
  const POOL_OF_TYPE = { "All Negative": "AN", "All Positive": "AP", "Trade Off": "TO", "Appear Random": "AR", "Manager Special Event": "MS" };
  const RAUL_HAND = ["EVN_1", "EVN_2", "EVN_3"];
  const BURNED_OUT = "EVN_5";
  const RAUL_STEP = 0.15;
  // Placeholder defaults: the spec gives no numbers for these (tune in Dev Tools > Random event)
  const DEFAULTS = { handSize: 4, weights: { AP: 30, AN: 20, TO: 35, AR: 15 } };

  const entryWeight = ev => (ev && ev.rollWeight > 0 ? ev.rollWeight : 1);   // the sheet's Roll Weight inside a pool

  function pickWeighted(list, w, rng) {
    const total = list.reduce((s, x) => s + w(x), 0);
    if (total <= 0) return list[Math.floor(rng() * list.length)];
    let r = rng() * total;
    for (const x of list) { r -= w(x); if (r < 0) return x; }
    return list[list.length - 1];
  }

  // drawUniqueFromPool(pool, n): n different entries, by Roll Weight
  function drawUnique(pool, n, rng) {
    const left = pool.slice(), out = [];
    while (left.length && out.length < n) {
      const ev = pickWeighted(left, entryWeight, rng);
      out.push(ev.id);
      left.splice(left.indexOf(ev), 1);
    }
    return out;
  }

  function generateDailyEvent(state, rng = Math.random) {
    const counter = Math.max(0, state.daysSinceLastFanMeeting | 0);
    const handSize = Math.max(1, state.handSize | 0);
    const pools = state.pools || {};
    const rolls = {};

    // Step 0: Nothing gate
    if (state.eventType === "Nothing") return { kind: "nothing", hand: [], daysSinceLastFanMeeting: counter, rolls };

    // Step 1: Manager Special (Raul)
    if (state.hasRaul) {
      rolls.pSpecial = RAUL_STEP * counter;
      rolls.special = rng();
      if (rolls.special < rolls.pSpecial) return { kind: "raul", hand: RAUL_HAND.slice(), daysSinceLastFanMeeting: 0, rolls };
    }

    // Step 2: Bad Day roll (weights already include the buffs)
    const w = state.weights || DEFAULTS.weights;
    const total = (w.AP || 0) + (w.AN || 0) + (w.TO || 0) + (w.AR || 0);
    rolls.pBad = total > 0 ? (w.AN || 0) / total : 0;
    rolls.bad = rng();
    if (rolls.bad < rolls.pBad) {
      const an = pools.AN || [];
      const n = Math.min(handSize, an.length);   // Pool Shortage: shrink to the unique AN entries available
      const hand = drawUnique(an, n, rng);
      if (hand.includes(BURNED_OUT)) return { kind: "burnedOut", hand: [BURNED_OUT], daysSinceLastFanMeeting: counter, rolls };
      return { kind: n < handSize ? "shortage" : "badDay", hand, daysSinceLastFanMeeting: counter, rolls };
    }

    // Step 3: Normal hand (AN excluded). Each slot rolls its category, then draws from that pool.
    // A card already in the hand is not drawn twice while its pool has another entry left.
    const cats = ["AP", "TO", "AR"].filter(c => (w[c] || 0) > 0 && (pools[c] || []).length);
    const hand = [];
    rolls.categories = [];
    for (let i = 0; i < handSize && cats.length; i++) {
      const cat = pickWeighted(cats, c => w[c], rng);
      const pool = pools[cat];
      const fresh = pool.filter(ev => !hand.includes(ev.id));
      hand.push(pickWeighted(fresh.length ? fresh : pool, entryWeight, rng).id);
      rolls.categories.push(cat);
    }
    return { kind: "normal", hand, daysSinceLastFanMeeting: counter, rolls };
  }

  /* ---------------------------------------------------------------- pools available today
     ctx = { gymLevel 1-5, fitnessPct 0-100, hasManager, hasSponsor, money, fans, simDays, winStreak, loseStreak, matchesToday }
     An entry is available when its Gym Level <= ctx.gymLevel ("Any" = always) and every condition holds.
     Conditions the prototype has no data for count as not met (the entry stays out of the pool). */
  function conditionMet(c, ctx, rng) {
    const t = c.text || "";
    let m;
    if ((m = /^Match Fitness\s*([<>])\s*(\d+)%/.exec(t))) return m[1] === "<" ? ctx.fitnessPct < +m[2] : ctx.fitnessPct > +m[2];
    if ((m = /^(\d+)% Chance$/.exec(t))) return rng() < +m[1] / 100;
    if (t === "Has Manager") return !!ctx.hasManager;
    if (/^Has Manager : /.test(t)) return false;   // Raul's Manager Special only comes from Step 1
    if (t === "Active Sponsor Contract") return !!ctx.hasSponsor;
    if (c.kind === "req") {
      const v = { "Money": ctx.money, "Fanbase": ctx.fans, "Total Simulated day": ctx.simDays, "Winning Streak": ctx.winStreak,
        "Losing Streak": ctx.loseStreak, "Match Count Today": ctx.matchesToday }[c.label];
      if (v == null) return false;
      return { ">": v > c.value, ">=": v >= c.value, "<": v < c.value, "<=": v <= c.value }[c.op] ?? false;
    }
    return false;
  }

  function isAvailable(ev, ctx, rng = Math.random) {
    if (ev.gymLevel !== "Any" && +ev.gymLevel > (ctx.gymLevel || 5)) return false;
    return (ev.conditions || []).every(c => conditionMet(c, ctx, rng));
  }

  function buildPools(events, ctx, rng = Math.random) {
    const pools = { AN: [], AP: [], TO: [], AR: [], MS: [] };
    (events || []).forEach(ev => {
      const p = POOL_OF_TYPE[ev.type];
      if (p === "MS") pools.MS.push(ev);
      else if (p && isAvailable(ev, ctx, rng)) pools[p].push(ev);
    });
    return pools;
  }

  window.MTX_RANDOM_EVENT_GEN = { generateDailyEvent, buildPools, isAvailable, POOL_OF_TYPE, RAUL_HAND, BURNED_OUT, RAUL_STEP, DEFAULTS };
})();
