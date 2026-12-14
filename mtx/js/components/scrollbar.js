/* Component: list scrollbar (the .scrollbar / .scrollbar__thumb look from components.css).
     MTX_UI.syncScrollbar(list, bar, { thumb, side: "right" | "inside", gap: 14, top, height })
       thumb size = visible share of the list, position = scroll position.
       Show rule (all screens): the bar shows only while its view overflows (scrollHeight > clientHeight); otherwise
       bar.hidden = true (display none: no space, no pointer hit). The first call also watches the view
       (MTX_UI.watchScrollbar) so the rule re-runs when its content or size changes, not only on scroll.
       side "right"  : bar sits gap px to the right of the list (Leaderboard)
       side "inside" : bar sits gap px inside the list's right edge (Collection grid)
       top / height  : fixed bar box (Figma) instead of the list's; the thumb is scaled to that height
     MTX_UI.bindScrollbar(list, bar, opts) -> keeps it synced on scroll / resize; returns the sync function
     MTX_UI.watchScrollbar(view, fn)  -> runs fn (once per frame) when the view, its children or its content change size
       or children are added / removed. Screen-only bars (cc / pe / st / cl / store) use it with their own sync.
     MTX_UI.isOverflow(view, content?) -> true when content (default: the view) is taller than the view */
(function () {
  const UI = window.MTX_UI = window.MTX_UI || {};

  UI.isOverflow = (view, content = view) => !!view && (content === view ? view.scrollHeight : content.scrollHeight) - view.clientHeight > 1;

  const watched = new WeakMap();   // view -> { fn }
  UI.watchScrollbar = (view, fn) => {
    if (!view || typeof fn !== "function") return;
    const rec = watched.get(view);
    if (rec) { rec.fn = fn; return; }
    const r = { fn, q: 0 };
    watched.set(view, r);
    const run = () => {
      if (r.q) return;
      r.q = requestAnimationFrame(() => { r.q = 0; if (view.isConnected) r.fn(); });
    };
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(run);
      const watch = el => { if (el.nodeType === 1) ro.observe(el); };
      ro.observe(view);
      [...view.children].forEach(c => { watch(c); [...c.children].forEach(watch); });
      new MutationObserver(ms => {
        ms.forEach(m => m.addedNodes.forEach(n => { if (n.parentNode === view || n.parentNode?.parentNode === view) watch(n); }));
        run();
      }).observe(view, { childList: true, subtree: true });
    }
  };

  UI.syncScrollbar = (list, bar, opts = {}) => {
    const { thumb = bar && bar.querySelector(".scrollbar__thumb"), side = null, gap = 14, min = 48, top = null, height = null } = opts;
    if (!list || !bar || !thumb) return;
    UI.watchScrollbar(list, () => UI.syncScrollbar(list, bar, opts));
    const over = list.scrollHeight - list.clientHeight;
    bar.hidden = over <= 1;
    if (bar.hidden) return;
    const track = height ?? list.clientHeight;
    bar.style.top = (top ?? list.offsetTop) + "px";
    bar.style.height = track + "px";
    if (side === "right") bar.style.left = list.offsetLeft + list.offsetWidth + gap + "px";
    if (side === "inside") bar.style.left = list.offsetLeft + list.offsetWidth - gap - bar.offsetWidth + "px";
    const h = Math.max(min, Math.round(track * list.clientHeight / list.scrollHeight));
    thumb.style.height = h + "px";
    thumb.style.top = Math.round(list.scrollTop / over * (track - h)) + "px";
  };

  UI.bindScrollbar = (list, bar, opts) => {
    const sync = () => UI.syncScrollbar(list, bar, opts);
    if (list && !list.dataset.scrollbarBound) {
      list.dataset.scrollbarBound = "1";
      list.addEventListener("scroll", sync, { passive: true });
      addEventListener("resize", sync);
    }
    sync();
    return sync;
  };
})();
