/* Song pages, photo pages and the achievements page: copy the link, share from the phone, and load the video only after a tap, and flip a song into its other versions without stopping it. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const song = document.querySelector('.song-audio');
  // The meter and the lock are extra. If they do not load, the page still works.
  const hunt = import('./hunt.js');
  hunt.then((m) => { m.meter(); m.achievements(); m.torn(); }).catch(() => {});
  // Count the visit when a song or photo page is where somebody came in.
  import('./signal.js').then((m) => m.arrive()).catch(() => {});
  // Play counts are extra too.
  const plays = import('./plays.js');
  plays.then((m) => { if (song) m.listen(song); }).catch(() => {});

  /* ---------- Glitch ---------- */
  // The same player carries on into the other version, from the same moment, and the page changes around it.
  let shown = location.pathname, spot = null, flipping = false, wired = null;

  if (song) {
    // The songs are here to be played, not saved, so the player has no right-click menu with "Save audio as".
    song.addEventListener('contextmenu', (e) => e.preventDefault());
    song.addEventListener('loadedmetadata', () => {
      // Versions are not the same length. Past the end of the shorter one, start it from the top.
      if (spot != null) song.currentTime = spot < song.duration - 1.5 ? spot : 0;
      spot = null;
    });
  }

  // push: a tap on Glitch writes a new entry in the history. Back and forward only follow the one already there.
  async function flipTo(pathname, src, top, push) {
    if (flipping) return;
    flipping = true;
    // The sound changes first; until the words catch up, the page says it is on its way.
    $('main').setAttribute('aria-busy', 'true');
    // A song that ran to its end is paused as far as the browser knows. The other side still starts, from the top.
    const wasPlaying = !song.paused || song.ended;
    const nearEnd = song.ended || (song.duration && song.currentTime >= song.duration - 1.5);
    spot = nearEnd ? null : spot ?? (song.currentTime || null);
    // Phones only let a song start during the tap itself, so the sound changes first and the page follows.
    song.preload = spot != null ? 'metadata' : 'none';
    song.src = src;
    const start = () => song.play().catch(() => { /* the player shows it is paused, and one tap starts it */ });
    if (wasPlaying) start();
    try {
      const res = await fetch(pathname);
      if (!res.ok) throw new Error(res.status);
      const next = new DOMParser().parseFromString(await res.text(), 'text/html');
      const old = $('main'), fresh = document.adoptNode(next.getElementById('main')), player = fresh.querySelector('.song-audio');
      song.setAttribute('aria-label', player.getAttribute('aria-label'));
      old.after(fresh);
      player.replaceWith(song);
      old.remove();
      if (wasPlaying && song.paused) start();
      root.className = next.documentElement.className;
      document.title = next.title;
      // The head follows the flip too, so a share from the browser's own menu sends the song that is showing.
      for (const pick of ['link[rel="canonical"]', 'meta[name="description"]', 'meta[property^="og:"]', 'meta[name^="twitter:"]', 'script[type="application/ld+json"]']) {
        document.head.querySelectorAll(pick).forEach((tag) => tag.remove());
        next.head.querySelectorAll(pick).forEach((tag) => document.head.append(document.adoptNode(tag)));
      }
      document.body.dataset.era = next.body.dataset.era || '';
      shown = pathname;
      if (push) history.pushState(null, '', pathname);
      // A tap on Glitch here counts the same as the switch on the home page.
      if (push) hunt.then((m) => m.flipped()).catch(() => {});
      wire();
      const back = fresh.querySelector('.glitch-link');
      back.focus({ preventScroll: true });
      if (top != null) scrollBy({ top: back.getBoundingClientRect().top - top, behavior: 'instant' });
    } catch { location.assign(pathname); }
    flipping = false;
  }
  function glitch(e) {
    // Opening it in a new tab is the visitor's choice, so leave that alone.
    if (!song || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const link = e.currentTarget;
    flipTo(link.pathname, link.dataset.src, link.getBoundingClientRect().top, true);
  }
  // Back and forward between versions flip in place too, so the sound carries on. Any other page is loaded fresh.
  addEventListener('popstate', () => {
    if (location.pathname === shown) return;
    const way = song && [...document.querySelectorAll('.glitch-link[data-src]')].find((a) => a.pathname === location.pathname);
    if (way) flipTo(way.pathname, way.dataset.src, null, false); else location.reload();
  });

  /* ---------- Everything inside the page, set up again after each Glitch ---------- */
  function wire() {
    // The player outlives a flip, so the listeners from the page before are let go first.
    if (wired) wired.abort();
    wired = new AbortController();
    const { era } = document.body.dataset;
    import('./styles.js').then((m) => m.setEraColor(era || '')).catch(() => {});
    hunt.then((m) => m.song()).catch(() => {});
    plays.then((m) => m.show()).catch(() => {});
    document.querySelectorAll('.glitch-link[data-src]').forEach((a) => a.addEventListener('click', glitch));

    // The words light up as they are sung.
    if (song && $('lyrics')) import('./sing.js').then((m) => m.follow(song, $('lyrics'), { signal: wired.signal })).catch(() => {});

    import('./share.js').then((m) => m.wireShare()).catch(() => {});

    // The lock screen, the headphones and the car show the song that is showing, and follow it through a flip.
    if (song && 'mediaSession' in navigator && window.MediaMetadata) {
      const text = (pick) => (document.querySelector(pick) || {}).textContent || '', art = document.querySelector('.song-cover img');
      navigator.mediaSession.metadata = new MediaMetadata({ title: text('.song-title'), artist: text('.song-by'), album: text('.song-head .hud-label').replace(/, track \d+$/, ''), artwork: art ? [{ src: art.src, sizes: '300x300' }] : [] });
    }

    // One sound at a time: opening the video stops the song, and playing the song puts the video away.
    document.querySelectorAll('.video[data-yt]').forEach((box) => {
      const a = box.querySelector('a');
      if (song) song.addEventListener('play', () => { if (!box.contains(a)) { box.textContent = ''; box.append(a); } }, { signal: wired.signal });
      a.addEventListener('auxclick', () => { if (song) song.pause(); });
      a.addEventListener('click', (e) => {
        if (song) song.pause();
        // Opening it in a new tab is the visitor's choice, so leave that alone.
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1';
        f.title = 'Video: ' + box.dataset.title;
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        box.textContent = '';
        box.append(f);
        f.focus();
      });
    });
  }
  wire();
})();
