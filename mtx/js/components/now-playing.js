/* Component: Social Bar music player (Figma "MTX / Social Bar" 236:5076, Player variants).
   The player is always in the social bar as the current song's Music Cover (template #tpl-social-bar, .sb-player).
     MTX_NOW_PLAYING.show({title, artist, img, hold})  -> song change: cover shows > slides left and expands
                                                          (song name / artist) > after `hold` s collapses back
     MTX_NOW_PLAYING.hide()                             -> collapse now
   Figma sequence: Song change 1293:151147 > Song cover 1293:151189 (0.6 s) > Song shown 1293:151231 (4 s) > Collapsed 1293:151105.
   Mouse hover expands it too (CSS, body.input-mouse only). */
(function () {
  let song = { title: "Ram Muay", artist: "Sarama", img: "" };
  let timers = [];
  const players = () => document.querySelectorAll(".sb-player");
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  function fill(p) {
    p.querySelector(".sb-player__title").textContent = `${song.title} - ${song.artist}`;
    p.querySelector(".sb-player__artist").textContent = song.artist;
    p.querySelector(".sb-player__art").style.backgroundImage = song.img ? `url("${song.img}")` : "";
    p.querySelector(".sb-player__art").style.backgroundSize = song.img ? "cover" : "";
    p.setAttribute("aria-label", `Now playing ${song.title}, ${song.artist}`);
  }

  function show({ title = "Ram Muay", artist = "Sarama", img = "", hold = 4 } = {}) {
    clear();
    song = { title, artist, img };
    const ps = [...players()];
    ps.forEach((p) => { p.classList.remove("is-open"); p.classList.add("is-change"); fill(p); });
    later(50, () => ps.forEach((p) => p.classList.remove("is-change")));      // cover fades in (0.3 s)
    later(650, () => ps.forEach((p) => p.classList.add("is-open")));          // slide left + expand (0.4 s)
    later(1050 + hold * 1000, hide);                                          // collapse, cover slides back
  }

  function hide() { clear(); players().forEach((p) => p.classList.remove("is-open", "is-change")); }

  // social bars are cloned from the template per screen: keep new ones on the current song
  new MutationObserver(() => players().forEach((p) => { if (p.dataset.song !== song.title) { p.dataset.song = song.title; fill(p); } }))
    .observe(document.documentElement, { childList: true, subtree: true });

  window.MTX_NOW_PLAYING = { show, hide, isShown: () => [...players()].some((p) => p.classList.contains("is-open")), current: () => ({ ...song }) };
})();

/* Dev tool: top bar "Now Playing" button plays a song change with a random song (never the same one twice in a row). */
(function () {
  const SONGS = [
    { title: "Ram Muay", artist: "Sarama" },
    { title: "Last Bell", artist: "Drums" },
    { title: "Fast Feet", artist: "Rock" },
    { title: "Isan Storm", artist: "Locked" }
  ];
  let last = 0;
  function random() {
    let i;
    do { i = Math.floor(Math.random() * SONGS.length); } while (i === last && SONGS.length > 1);
    last = i;
    window.MTX_NOW_PLAYING.show(SONGS[i]);
  }
  window.MTX_NOW_PLAYING.random = random;
  const bind = () => document.getElementById("npBtn")?.addEventListener("click", (e) => { random(); e.currentTarget.blur(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
})();
