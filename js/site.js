/* Reality Bends: the carnival at the edge of the multiverse. No libraries. */
(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const cover = (src, title, size) => {
    const i = el('img');
    i.src = src; i.alt = 'Cover art for ' + title; i.width = size; i.height = size; i.loading = 'lazy'; i.decoding = 'async';
    return i;
  };

  /* ---------- Now playing ---------- */
  const audio = $('audio'), play = $('play'), seek = $('seek'), flip = $('flip'), start = $('start'), music = $('music');
  // Same matching as key() in scripts/pages.mjs. The checks fail if the two ever disagree.
  const key = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u221e/g, 'infinity').replace(/[^a-z0-9]+/g, ' ').trim();
  let now = null, twins = {}, versions = {}, bSides = new Set(), worldByTitle = {}, playableByTitle = {}, activeWorld = null, firstPair = null, pendingSeek = null, queue = [], wantsMusic = false, catalogFailed = false;
  const fmt = (s) => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
  const isFrac = (t) => bSides.has(key(t.title));

  audio.addEventListener('loadedmetadata', () => {
    if (pendingSeek != null) {
      // Twins are not the same length. Past the end of the shorter one, start it from the top.
      audio.currentTime = pendingSeek < audio.duration - 1.5 ? pendingSeek : 0;
      pendingSeek = null;
    }
  });

  /* The mirror: what the page calls things on each side of the fracture. */
  const SIDES = {
    'tl': ['1221-A', '1221-B'],
    'obs': ['The Observer is online', 'You are The Observed'],
    'sheet-tag': ['Player 1', 'Player 1, mirrored'],
    'sheet-class': ['Player One', 'Parallel Self']
  };
  const SPEAKER = ['Player One', 'Parallel Self'];
  const setSide = (frac) => {
    root.classList.toggle('fractured', frac);
    Object.entries(SIDES).forEach(([id, words]) => { $(id).textContent = words[frac ? 1 : 0]; });
    document.querySelectorAll('.vn-name').forEach((n) => { n.textContent = SPEAKER[frac ? 1 : 0]; });
  };

  // The other versions of a song: usually one twin, sometimes several.
  const others = (t) => versions[key(t.title)] || (twins[key(t.title)] ? [twins[key(t.title)]] : []);

  /* What the bar says. Trouble replaces the title until something plays, and keeps the Spotify link on screen. */
  const hud = $('hud');
  const paintHud = () => {
    hud.classList.remove('trouble');
    $('hud-side').textContent = /^https:/.test(now.src) ? 'Preview' : isFrac(now) ? 'Fractured' : 'Now playing';
    hud.classList.toggle('preview', /^https:/.test(now.src));
    $('hud-title').textContent = now.title;
    $('hud-by').textContent = now.credit || 'Reality Bends';
  };
  const trouble = (text) => {
    audio.pause();
    hud.classList.add('trouble');
    $('hud-side').textContent = 'No signal';
    $('hud-title').textContent = text;
  };
  const playNow = () => {
    // A song that failed has to be fetched again before it can play.
    if (audio.error) audio.load();
    // Changing songs cancels the last request to play. That is not a failure.
    audio.play().catch((e) => { if (e.name !== 'AbortError') trouble('That did not start. Tap play to try again, or hear it on Spotify.'); });
  };
  const toggle = () => (audio.paused ? playNow() : audio.pause());

  const load = (track, opts = {}) => {
    const k = key(track.title);
    const nearEnd = audio.ended || (audio.duration && audio.currentTime >= audio.duration - 1.5);
    // Between two quick flips the new song has not found its place yet, so carry the place it was heading for.
    const was = nearEnd ? 0 : pendingSeek ?? audio.currentTime, wasPlaying = !audio.paused;
    now = track;
    // Playing from an album lines up the rest of it. Glitch keeps the line; anything else clears it.
    queue = opts.queue || (opts.keepTime ? queue : []);
    const frac = isFrac(track);
    setSide(frac);
    const era = opts.era || (worldByTitle[k] && worldByTitle[k].era);
    if (era) root.style.setProperty('--era', era);
    paintHud();
    const c = $('hud-cover'); c.src = track.cover; c.hidden = false;
    // A few singles are on Apple Music and not on Spotify.
    $('full').href = track.spotify || track.apple; $('full').textContent = track.spotify ? 'Spotify' : 'Apple Music';
    const slug = links[key(track.title)];
    $('words').hidden = !slug;
    if (slug) $('words').href = '/' + slug;
    paintFlip(track, frac);
    pendingSeek = (opts.keepTime && was > 0) ? was : null;
    // A paused song that is keeping its place needs its length now, so the bar can show where it is.
    audio.preload = pendingSeek != null ? 'metadata' : 'none';
    audio.src = track.src;
    play.disabled = false; seek.disabled = false;
    if (opts.autoplay || (opts.keepTime && wasPlaying)) playNow();
    document.querySelectorAll('.tile,.world').forEach((b) => { if (b.dataset.track) b.setAttribute('aria-pressed', String(key(b.dataset.track) === k)); });
  };

  /* Glitch. One other version: a switch, and the bar names where it goes before you tap. Several: a list to pick from. */
  const picker = $('versions');
  const closePicker = () => { picker.hidden = true; if (flip.hasAttribute('aria-expanded')) flip.setAttribute('aria-expanded', 'false'); };
  // A paused song stays paused on the other side. One that had just finished starts its twin from the top.
  // What the hunt listens for: a song heard to the end, a door opened, the timeline broken.
  const tell = (detail) => document.dispatchEvent(new CustomEvent('rb', { detail }));
  const swap = (t) => { load(t, { keepTime: true, autoplay: audio.ended }); tell({ glitch: true }); };
  function paintFlip(track, frac) {
    const alt = others(track), many = alt.length > 1, line = $('hud-twin');
    closePicker();
    flip.disabled = !alt.length;
    root.classList.toggle('has-twin', !!alt.length);
    line.hidden = !alt.length;
    line.textContent = many ? 'Glitch: ' + alt.length + ' other versions' : alt.length ? (frac ? 'Glitch goes back to ' : 'Glitch opens ') + alt[0].title : '';
    if (many) {
      flip.removeAttribute('role'); flip.removeAttribute('aria-checked');
      flip.setAttribute('aria-expanded', 'false'); flip.setAttribute('aria-controls', 'versions');
      flip.setAttribute('aria-label', 'Glitch: pick from ' + alt.length + ' other versions');
    } else {
      flip.setAttribute('role', 'switch'); flip.setAttribute('aria-checked', String(frac && !!alt.length));
      flip.removeAttribute('aria-expanded'); flip.removeAttribute('aria-controls');
      flip.setAttribute('aria-label', alt.length ? 'Glitch: switch to ' + alt[0].title : 'Glitch: this song has no Fractured twin');
    }
  }
  flip.addEventListener('click', () => {
    const alt = now ? others(now) : [];
    if (alt.length === 1) swap(alt[0]);
    if (alt.length < 2) return;
    if (!picker.hidden) { closePicker(); return; }
    picker.textContent = '';
    alt.forEach((t) => {
      const b = el('button', '', t.title); b.type = 'button';
      b.addEventListener('click', () => { swap(t); flip.focus(); });
      picker.append(b);
    });
    picker.hidden = false;
    flip.setAttribute('aria-expanded', 'true');
    picker.firstChild.focus();
  });
  hud.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !picker.hidden) { closePicker(); flip.focus(); } });
  document.addEventListener('click', (e) => { if (!picker.hidden && !hud.contains(e.target)) closePicker(); });

  play.addEventListener('click', toggle);
  // Straight to a song, no story. If the catalog is still on its way, the tap is remembered.
  const playFirst = () => {
    if (now) { if (audio.paused) playNow(); return; }
    if (firstPair) load(playableByTitle[key(firstPair.a.title)] || firstPair.a, { autoplay: true });
    else if (catalogFailed) trouble('The songs did not load. Refresh the page, or hear them on Spotify.');
    else { wantsMusic = true; $('hud-title').textContent = 'Finding the first song'; }
  };
  music.addEventListener('click', () => (now ? toggle() : playFirst()));
  audio.addEventListener('play', () => { $('play-ico').textContent = '\u275A\u275A'; play.setAttribute('aria-label', 'Pause'); music.textContent = 'Pause the music'; root.classList.add('playing'); });
  audio.addEventListener('pause', () => { $('play-ico').textContent = '\u25B6'; play.setAttribute('aria-label', 'Play'); music.textContent = 'Play the music'; root.classList.remove('playing'); });
  audio.addEventListener('playing', () => { if (hud.classList.contains('trouble')) paintHud(); });
  audio.addEventListener('ended', () => { if (now) tell({ ended: now.title }); if (queue.length) load(queue[0], { autoplay: true, queue: queue.slice(1) }); });
  audio.addEventListener('timeupdate', () => {
    $('time').textContent = fmt(audio.currentTime);
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
  });
  audio.addEventListener('error', () => {
    if (audio.getAttribute('src')) trouble('That song did not load. Tap play to try again, or hear it on Spotify.');
  });
  // A video has its own sound, so the song stops when one opens.
  ['click', 'auxclick'].forEach((type) => document.addEventListener(type, (e) => { if (e.target.closest('a[href^="https://youtu.be/"]')) audio.pause(); }));
  seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; });

  /* ---------- Worlds ---------- */
  // The full song when we have it, Spotify's 30-second preview when we do not.
  const asTrack = (r) => full[key(r.title)] || { title: r.title, src: r.preview, cover: r.cover, spotify: r.spotify, apple: r.apple };
  const playAlbum = (w, from) => {
    const line = w.tracks.slice(from).map((t) => full[key(t.title)]).filter(Boolean);
    load(line[0], { autoplay: true, era: w.era, queue: line.slice(1) });
  };

  // One song in a list: its number, a button that plays it, and a link to its page.
  const songRow = ({ title, n }, onPlay) => {
    const li = el('li');
    const name = el(onPlay ? 'button' : 'span', onPlay ? 't t-play' : 't', title);
    if (onPlay) { name.type = 'button'; name.setAttribute('aria-label', 'Play ' + title); name.addEventListener('click', onPlay); }
    if (n) li.append(el('span', 'n', String(n).padStart(2, '0')));
    li.append(name);
    const slug = links[key(title)];
    if (slug) { const more = el('a', 't-page', 'lyrics and more'); more.href = '/' + slug; more.setAttribute('aria-label', title + ': lyrics and more'); li.append(more); }
    return li;
  };

  const showQuest = (w, scroll) => {
    activeWorld = w;
    openDoor(w.id);
    const q = $('quest');
    q.textContent = '';
    q.hidden = false;
    q.style.setProperty('--c', w.era);
    root.style.setProperty('--era', w.era);
    const head = el('div', 'quest-head');
    const left = el('div');
    if (w.saga && w.saga !== w.title) left.append(el('p', 'hud-label', w.saga));
    left.append(el('h3', '', w.title));
    if (w.tagline) left.append(el('p', 'tag', w.tagline));
    const acts = el('div', 'quest-actions');
    const hasFull = w.tracks.some((t) => full[key(t.title)]);
    const pb = el('button', 'btn', hasFull ? 'Play the album' : 'Play preview'); pb.type = 'button';
    pb.addEventListener('click', () => (hasFull ? playAlbum(w, 0) : load(asTrack(w), { autoplay: true })));
    const sp = el('a', 'btn ghost', 'Open in Spotify'); sp.href = w.spotify; sp.rel = 'noopener';
    const am = w.apple && el('a', 'btn ghost', 'Apple Music');
    if (am) { am.href = w.apple; am.rel = 'noopener'; am.setAttribute('aria-label', 'Apple Music: open ' + w.title); }
    const all = el('a', 'btn ghost', 'All worlds'); all.href = '#worlds';
    acts.append(pb, sp, ...(am ? [am] : []));
    if (w.cd) { const cd = el('a', 'btn ghost', 'Get the CD'); cd.href = w.cd; cd.rel = 'noopener'; cd.setAttribute('aria-label', 'Get the CD of ' + w.title); acts.append(cd); }
    if (w.shop) { const shop = el('a', 'btn ghost', 'Shop this world'); shop.href = w.shop; shop.rel = 'noopener'; shop.setAttribute('aria-label', 'Shop ' + w.title + ' merch'); acts.append(shop); }
    acts.append(all);
    head.append(left, acts);
    q.append(head);
    if (w.tracks.length) {
      const ol = el('ol');
      w.tracks.forEach((t, i) => {
        const hit = playableByTitle[key(t.title)];
        const li = songRow(t, hit && (() => (full[key(t.title)] ? playAlbum(w, i) : load(hit, { autoplay: true }))));
        if (t.twin) li.append(el('span', 'twin', 'twin: ' + t.twin));
        ol.append(li);
      });
      q.append(ol);
    }
    document.querySelectorAll('.world').forEach((b) => b.setAttribute('aria-pressed', String(b.id === 'world-' + w.id)));
    if (scroll) q.scrollIntoView({ block: 'nearest' });
  };

  let catalog = null;
  const render = (c) => {
    catalog = c;
    c.pairs.forEach((p) => { twins[key(p.a.title)] = p.b; twins[key(p.b.title)] = p.a; bSides.add(key(p.b.title)); });
    // A track can also be marked as a B-side in the catalog itself.
    c.worlds.forEach((w) => w.tracks.forEach((t) => { if (t.fractured) bSides.add(key(t.title)); }));
    c.worlds.forEach((w) => { worldByTitle[key(w.title)] = w; });
    c.singles.forEach((s) => { playableByTitle[key(s.title)] = asTrack(s); });
    // A track with no full song can carry its own Spotify preview.
    c.worlds.forEach((w) => w.tracks.forEach((t) => { if (t.preview) playableByTitle[key(t.title)] = asTrack({ ...t, cover: w.cover, spotify: w.spotify }); }));
    Object.entries(full).forEach(([k, s]) => {
      playableByTitle[k] = s;
      if (s.fractured) bSides.add(k);
      if (s.twin) twins[k] = full[key(s.twin)];
      if (s.versions) versions[k] = s.versions.map((t) => full[key(t)]);
    });
    firstPair = c.pairs[0];
    // Stale door ids from an older catalog do not count.
    doorCount = c.worlds.length;
    doors = new Set([...doors].filter((id) => c.worlds.some((w) => w.id === id)));
    paintDoors();

    const grid = $('world-grid');
    grid.textContent = '';
    c.worlds.forEach((w) => {
      const b = el('button', 'world'); b.type = 'button'; b.id = 'world-' + w.id;
      b.style.setProperty('--c', w.era);
      b.setAttribute('aria-pressed', 'false');
      const cap = el('span', 'cap');
      cap.append(el('b', '', w.title), el('i', '', w.type + (w.tracks.length ? ' / ' + w.tracks.length + ' tracks' : '')));
      b.append(cover(w.cover, w.title, 300), cap);
      b.addEventListener('click', () => showQuest(w, true));
      b.addEventListener('pointerenter', () => root.style.setProperty('--era', w.era));
      b.addEventListener('focus', () => root.style.setProperty('--era', w.era));
      grid.append(b);
    });

    grid.addEventListener('pointerleave', () => { if (activeWorld) root.style.setProperty('--era', activeWorld.era); });
    document.querySelectorAll('a[href^="#world-"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const w = c.worlds.find((x) => x.id === a.getAttribute('href').replace('#world-', ''));
        if (w) { e.preventDefault(); history.replaceState(null, '', '#world-' + w.id); showQuest(w, true); }
      });
    });


    const strip = $('singles');
    c.singles.forEach((s) => {
      const b = el('button', 'tile' + (isFrac(s) ? ' frac' : '')); b.type = 'button';
      b.dataset.track = s.title;
      b.setAttribute('aria-pressed', 'false');
      const hasTwin = others(s).length > 0;
      b.setAttribute('aria-label', 'Play ' + s.title + (hasTwin ? ' (has Fractured twin)' : ''));
      b.append(cover(s.cover, s.title, 300), el('span', '', s.title));
      if (hasTwin) b.append(el('i', '', 'Glitch'));
      b.addEventListener('click', () => load(asTrack(s), { autoplay: true }));
      strip.append(b);
    });

    document.querySelectorAll('[data-play]').forEach((btn) => {
      const s = c.singles.find((x) => key(x.title) === key(btn.dataset.play));
      if (s) btn.addEventListener('click', () => load(asTrack(s), { autoplay: true }));
      else btn.disabled = true;
    });

    const fromHash = () => {
      const id = location.hash.replace('#world-', '');
      const w = location.hash.startsWith('#world-') && c.worlds.find((x) => x.id === id);
      if (w) showQuest(w, true);
    };
    addEventListener('hashchange', fromHash);
    showQuest(c.worlds[0], false);
    fromHash();
    if (wantsMusic) playFirst();

    // So is the hunt.
    fetch('data/secrets.json').then((r) => r.json()).then((secrets) => import('./hunt.js').then((m) => m.home({
      secrets, titles, doorCount, catalog: c, slugOf: (title) => links[key(title)]
    }))).catch(() => { $('hunt-game').hidden = true; $('hunt-off').hidden = false; });

    // Search is extra. Without it, the whole list is still on the page.
    fetch('data/videos.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((videos) => import('./find.js').then((m) => m.setup({
        c, links, videos: videos || { songs: {}, more: [] }, key, el, songRow, isFrac,
        creditOf: (title) => (full[key(title)] || {}).credit,
        play: (title) => { const t = playableByTitle[key(title)]; return t && (() => load(t, { autoplay: true })); },
        openWorld: (w) => showQuest(w, true)
      }))).catch(() => { $('find-note').textContent = 'Search did not load. Every song is in the list below.'; });
  };

  // Every song with a full file, from data/audio.json. Without it the page falls back to previews.
  const full = {};
  const getFull = fetch('data/audio.json').then((r) => (r.ok ? r.json() : [])).catch(() => [])
    .then((list) => list.forEach((s) => { full[key(s.title)] = s; }));

  // Song title -> short link, from data/links.json. The page still works if it does not load.
  const links = {}, titles = {};
  const getLinks = fetch('data/links.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    .then((map) => Object.entries(map).forEach(([slug, title]) => { links[key(title)] = slug; titles[slug] = title; }));

  fetch('data/catalog.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((c) => Promise.all([getLinks, getFull]).then(() => render(c)))
    .catch(() => {
      catalogFailed = true;
      if (wantsMusic) playFirst();
      $('find-note').textContent = 'Search did not load. Every song is in the list below.';
      $('world-grid').textContent = '';
      $('world-grid').append(el('p', 'note', 'The catalog did not load. Refresh the page, or hear everything on Spotify.'));
    });

  /* ---------- Doors opened ---------- */
  // Each world you open is a door. The count is kept in this browser only, and the page works without it.
  const xp = $('xp'), lv = $('xp-lv');
  let doors = new Set(), doorCount = 0;
  try { doors = new Set(JSON.parse(localStorage.getItem('rb-doors') || '[]')); } catch { /* private window: start at zero */ }
  const paintDoors = () => {
    if (!doorCount) return;
    const n = Math.min(doors.size, doorCount);
    xp.style.width = (n / doorCount) * 100 + '%';
    lv.textContent = n >= doorCount ? 'All ' + doorCount + ' doors opened' : 'Doors ' + n + ' of ' + doorCount;
  };
  function openDoor(id) {
    if (doors.has(id)) return;
    doors.add(id);
    try { localStorage.setItem('rb-doors', JSON.stringify([...doors])); } catch { /* nothing to do */ }
    paintDoors();
    tell({ door: true });
  }
  /* ---------- The dialogue box ---------- */
  // Player One's lines are in the page already. This only types them out when they scroll into view.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Each line is split into what has been typed and what has not. The untyped part is invisible but still
  // takes up its space, so the box is its final height from the first frame and nothing jumps under a thumb.
  // Screen readers get the whole line at once. A tap on the box finishes the line, as in a visual novel.
  if (!still && 'IntersectionObserver' in window) {
    const state = new WeakMap();
    const prep = (p) => {
      const full = p.textContent;
      const heard = el('span', 'sr', full), shown = el('span'), rest = el('span', 'untyped', full);
      shown.setAttribute('aria-hidden', 'true');
      rest.setAttribute('aria-hidden', 'true');
      p.textContent = '';
      p.append(heard, shown, rest);
      state.set(p, { full, shown, rest, done: false });
    };
    const finish = (p) => {
      const st = state.get(p);
      if (st.done) return;
      st.done = true;
      st.shown.textContent = st.full;
      st.rest.textContent = '';
      st.shown.classList.remove('typing');
    };
    const typeOut = (p, next) => {
      const st = state.get(p);
      if (st.done) { next(); return; }
      st.shown.classList.add('typing');
      let i = 0;
      const step = () => {
        if (st.done) { next(); return; }
        i = Math.min(st.full.length, i + 2);
        st.shown.textContent = st.full.slice(0, i);
        st.rest.textContent = st.full.slice(i);
        if (i < st.full.length) setTimeout(step, 18);
        else { finish(p); next(); }
      };
      step();
    };
    document.querySelectorAll('.vn-box').forEach((box) => {
      const lines = [...box.querySelectorAll('.vn-text[data-type]')];
      if (!lines.length) return;
      lines.forEach(prep);
      box.addEventListener('click', (e) => { if (!e.target.closest('a,button')) lines.forEach(finish); });
      const seen = new IntersectionObserver((entries) => {
        if (!entries.some((en) => en.isIntersecting)) return;
        seen.disconnect();
        const run = (n) => { if (n < lines.length) typeOut(lines[n], () => run(n + 1)); };
        run(0);
      }, { threshold: 0.25 });
      seen.observe(box);
    });
  }
  document.querySelectorAll('[data-act="music"]').forEach((b) => b.addEventListener('click', playFirst));

  /* ---------- The entrance ---------- */
  // Press start opens the story. If any part of it is missing, or the browser is too old for it, the button plays music instead.
  let enter = null;
  fetch('data/entrance.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => import('./entrance.js').then((m) => {
      enter = m.setup({
        data, el, still, music: playFirst, isPlaying: () => !audio.paused,
        world: (id) => catalog && catalog.worlds.find((w) => w.id === id),
        openWorld: (w) => { showQuest(w, true); if (w.tracks.some((t) => full[key(t.title)])) playAlbum(w, 0); else load(asTrack(w), { autoplay: true }); },
        focusPlayer: () => (play.disabled ? hud : play).focus({ preventScroll: true })
      });
    })).catch(() => { enter = null; });
  start.addEventListener('click', () => { if (enter) enter(); else playFirst(); });

  /* ---------- The clock and the loop ---------- */
  // 12:21 is his number. The clock runs forward on the A-side and backward once the timeline fractures.
  let ticks = 12 * 3600 + 21 * 60, loops = 1;
  const two = (n) => String(n).padStart(2, '0');
  setInterval(() => {
    if (document.hidden) return;
    ticks = (ticks + (root.classList.contains('fractured') ? -1 : 1) + 86400) % 86400;
    $('clock').textContent = two(Math.floor(ticks / 3600)) + ':' + two(Math.floor(ticks / 60) % 60) + ':' + two(ticks % 60);
  }, 1000);
  $('loop').addEventListener('click', () => {
    loops += 1;
    $('loopn').textContent = 'Loop ' + loops;
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    start.focus({ preventScroll: true });
  });

  /* ---------- The ticket ---------- */
  const ticket = $('ticket'), room = $('room');
  ticket.addEventListener('click', () => {
    const open = room.hidden;
    room.hidden = !open;
    ticket.setAttribute('aria-expanded', String(open));
    ticket.textContent = open ? 'ADMIT ONE: #117' : 'ADMIT ONE: #017';
    if (open) root.style.setProperty('--era', '#AD50FF');
  });

  /* ---------- Sign-up ---------- */
  const API = 'https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/realitybends_email_list';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U';
  const form = $('join'), out = $('join-out'), go = $('join-go');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    const name = form.name.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      out.textContent = 'That email does not look right. Check it and send again.';
      form.email.focus();
      return;
    }
    go.disabled = true;
    out.textContent = 'Sending.';
    fetch(API, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ email, name: name || null, source: 'site' })
    }).then((r) => {
      if (r.ok) { out.textContent = 'Signal received. You are in the party.'; form.reset(); }
      else if (r.status === 409) { out.textContent = 'You are already in the party.'; }
      else { out.textContent = 'That did not go through. Try again in a minute.'; }
    }).catch(() => {
      out.textContent = 'That did not go through. Check your connection and try again.';
    }).finally(() => { go.disabled = false; });
  });
})();
