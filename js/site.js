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
  const audio = $('audio'), play = $('play'), seek = $('seek'), flip = $('flip'), start = $('start');
  // Same matching as key() in scripts/pages.mjs. The checks fail if the two ever disagree.
  const key = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u221e/g, 'infinity').replace(/[^a-z0-9]+/g, ' ').trim();
  let now = null, twins = {}, bSides = new Set(), worldByTitle = {}, playableByTitle = {}, activeWorld = null, firstPair = null, pendingSeek = null, queue = [];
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

  const load = (track, opts = {}) => {
    const k = key(track.title);
    const nearEnd = audio.ended || (audio.duration && audio.currentTime >= audio.duration - 1.5);
    const was = nearEnd ? 0 : audio.currentTime, wasPlaying = !audio.paused;
    now = track;
    // Playing from an album lines up the rest of it. Glitch keeps the line; anything else clears it.
    queue = opts.queue || (opts.keepTime ? queue : []);
    const frac = isFrac(track);
    setSide(frac);
    const era = opts.era || (worldByTitle[k] && worldByTitle[k].era);
    if (era) root.style.setProperty('--era', era);
    $('hud-side').textContent = frac ? 'Fractured' : 'Now playing';
    $('hud-title').textContent = track.title;
    const c = $('hud-cover'); c.src = track.cover; c.hidden = false;
    $('full').href = track.spotify;
    const slug = links[key(track.title)];
    $('words').hidden = !slug;
    if (slug) $('words').href = '/' + slug;
    const twin = twins[k];
    flip.disabled = !twin;
    flip.setAttribute('aria-checked', String(frac && !!twin));
    flip.setAttribute('aria-label', twin ? 'Glitch: switch to ' + twin.title : 'Glitch: this song has no Fractured twin');
    pendingSeek = (opts.keepTime && was > 0) ? was : null;
    audio.src = track.src;
    play.disabled = false; seek.disabled = false;
    if (opts.autoplay || (opts.keepTime && wasPlaying)) audio.play().catch(() => {});
    document.querySelectorAll('.tile,.world').forEach((b) => { if (b.dataset.track) b.setAttribute('aria-pressed', String(key(b.dataset.track) === k)); });
  };

  flip.addEventListener('click', () => { const t = now && twins[key(now.title)]; if (t) load(t, { keepTime: true, autoplay: true }); });
  play.addEventListener('click', () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); });
  start.addEventListener('click', () => {
    if (now) { audio.paused ? audio.play().catch(() => {}) : audio.pause(); return; }
    if (firstPair) load(playableByTitle[key(firstPair.a.title)] || firstPair.a, { autoplay: true });
  });
  audio.addEventListener('play', () => { $('play-ico').textContent = '\u275A\u275A'; play.setAttribute('aria-label', 'Pause'); start.textContent = 'Pause'; root.classList.add('playing'); });
  audio.addEventListener('pause', () => { $('play-ico').textContent = '\u25B6'; play.setAttribute('aria-label', 'Play'); start.textContent = 'Press start'; root.classList.remove('playing'); });
  audio.addEventListener('ended', () => { if (queue.length) load(queue[0], { autoplay: true, queue: queue.slice(1) }); });
  audio.addEventListener('timeupdate', () => {
    $('time').textContent = fmt(audio.currentTime);
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
  });
  audio.addEventListener('error', () => {
    if (audio.getAttribute('src')) { $('hud-side').textContent = 'No signal'; $('hud-title').textContent = 'That song did not load. Hear it on Spotify.'; }
  });
  seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; });

  /* ---------- Worlds ---------- */
  // The full song when we have it, Spotify's 30-second preview when we do not.
  const asTrack = (r) => full[key(r.title)] || { title: r.title, src: r.preview, cover: r.cover, spotify: r.spotify };
  const playAlbum = (w, from) => {
    const line = w.tracks.slice(from).map((t) => full[key(t.title)]).filter(Boolean);
    load(line[0], { autoplay: true, era: w.era, queue: line.slice(1) });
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
    acts.append(pb, sp);
    head.append(left, acts);
    q.append(head);
    if (w.tracks.length) {
      const ol = el('ol');
      w.tracks.forEach((t, i) => {
        const li = el('li');
        const hit = playableByTitle[key(t.title)];
        let titleNode = el('span', 't', t.title);
        if (hit) {
          titleNode = el('button', 't t-play', t.title);
          titleNode.type = 'button';
          titleNode.setAttribute('aria-label', 'Play ' + t.title);
          titleNode.addEventListener('click', () => (full[key(t.title)] ? playAlbum(w, i) : load(hit, { autoplay: true })));
        }
        li.append(el('span', 'n', String(t.n).padStart(2, '0')), titleNode);
        const slug = links[key(t.title)];
        if (slug) { const more = el('a', 't-page', 'words and more'); more.href = '/' + slug; more.setAttribute('aria-label', t.title + ': words, art and more'); li.append(more); }
        if (t.twin) li.append(el('span', 'twin', 'twin: ' + t.twin));
        ol.append(li);
      });
      q.append(ol);
    }
    document.querySelectorAll('.world').forEach((b) => b.setAttribute('aria-pressed', String(b.id === 'world-' + w.id)));
    if (scroll) q.scrollIntoView({ block: 'nearest' });
  };

  const render = (c) => {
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

    const locked = $('locked');
    c.locked.forEach((l) => { const d = el('div', 'lock'); d.append(el('b', '', l.title), document.createTextNode(l.saga + '. Not released yet.')); locked.append(d); });

    const strip = $('singles');
    c.singles.forEach((s) => {
      const b = el('button', 'tile' + (isFrac(s) ? ' frac' : '')); b.type = 'button';
      b.dataset.track = s.title;
      b.setAttribute('aria-pressed', 'false');
      const hasTwin = !!twins[key(s.title)];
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
  };

  // Every song with a full file, from data/audio.json. Without it the page falls back to previews.
  const full = {};
  const getFull = fetch('data/audio.json').then((r) => (r.ok ? r.json() : [])).catch(() => [])
    .then((list) => list.forEach((s) => { full[key(s.title)] = s; }));

  // Song title -> short link, from data/links.json. The page still works if it does not load.
  const links = {};
  const getLinks = fetch('data/links.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    .then((map) => Object.entries(map).forEach(([slug, title]) => { links[key(title)] = slug; }));

  fetch('data/catalog.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((c) => Promise.all([getLinks, getFull]).then(() => render(c)))
    .catch(() => {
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
  document.querySelectorAll('[data-act="start"]').forEach((b) => b.addEventListener('click', () => start.click()));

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
