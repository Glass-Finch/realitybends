/* Reality Bends. No libraries. See docs/SPEC.md. */
(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const STATE = { released: '', developing: 'In development', planned: 'Not released yet' };

  /* ---------- Sagas ---------- */
  const renderSagas = (albums) => {
    const box = $('sagas');
    box.textContent = '';
    albums.forEach((a) => {
      const d = el('details', 'saga' + (a.status === 'released' ? '' : ' locked'));
      d.id = 'saga-' + a.id;
      d.style.setProperty('--c', a.era);
      const s = el('summary');
      if (a.saga) s.append(el('span', 'of', a.saga));
      s.append(el('span', 'name', a.title));
      if (a.tagline) s.append(el('span', 'tag', a.tagline));
      const state = STATE[a.status] || (a.tracks.length ? a.tracks.length + ' tracks' : '');
      s.append(el('span', 'state', a.status === 'released' && a.tracks.length ? a.tracks.length + ' tracks' : state));
      d.append(s);
      const inside = el('div', 'inside');
      if (a.tracks.length) {
        const ol = el('ol');
        a.tracks.forEach((t) => {
          const li = el('li');
          li.append(el('span', 'n', String(t.n).padStart(2, '0')), el('span', 't', t.title));
          if (t.twin) li.append(el('span', 'twin', 'twin: ' + t.twin));
          ol.append(li);
        });
        inside.append(ol);
      } else {
        inside.append(el('p', 'note', a.status === 'released' ? 'The tracklist is being added.' : 'This door is still locked.'));
      }
      d.append(inside);
      const light = () => root.style.setProperty('--era', a.era);
      d.addEventListener('toggle', () => { if (d.open) light(); });
      d.addEventListener('pointerenter', light);
      d.addEventListener('focusin', light);
      box.append(d);
    });
    const open = () => {
      const t = location.hash && document.querySelector(location.hash);
      if (t && t.tagName === 'DETAILS') { t.open = true; t.scrollIntoView(); }
    };
    addEventListener('hashchange', open);
    open();
  };

  /* ---------- The Fracture Player ---------- */
  const audio = $('audio'), play = $('play'), seek = $('seek'), flip = $('flip');
  let pairs = [], pair = null, side = 'a';
  const fmt = (s) => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';

  const show = (keepTime) => {
    if (!pair) return;
    const t = pair[side];
    const fractured = side === 'b';
    root.classList.toggle('fractured', fractured);
    flip.setAttribute('aria-checked', String(fractured));
    $('flip-state').textContent = fractured ? 'Fractured' : 'Normal';
    $('now-side').textContent = fractured ? 'Fractured' : 'A-side';
    $('now-title').textContent = t.title;
    $('now-from').textContent = t.album;
    const was = audio.currentTime, playing = !audio.paused;
    if (t.src) {
      audio.src = t.src;
      play.disabled = false; seek.disabled = false;
      $('player-note').textContent = '';
      if (keepTime) audio.addEventListener('loadedmetadata', () => { audio.currentTime = Math.min(was, audio.duration || was); if (playing) audio.play(); }, { once: true });
    } else {
      audio.removeAttribute('src');
      play.disabled = true; seek.disabled = true;
      play.textContent = 'Play';
      $('player-note').textContent = 'The audio for this one is being loaded into the site. Flip the switch to see the timeline crack, or hear it now on Spotify.';
    }
  };

  const renderPlayer = (list) => {
    pairs = list;
    const sel = $('pair');
    list.forEach((p, i) => { const o = el('option', '', p.a.title + ' / ' + p.b.title); o.value = i; sel.append(o); });
    sel.addEventListener('change', () => { pair = pairs[sel.value]; side = 'a'; audio.pause(); show(false); });
    pair = pairs[0];
    show(false);
  };

  flip.addEventListener('click', () => { side = side === 'a' ? 'b' : 'a'; show(true); });
  play.addEventListener('click', () => { audio.paused ? audio.play() : audio.pause(); });
  audio.addEventListener('play', () => { play.textContent = 'Pause'; });
  audio.addEventListener('pause', () => { play.textContent = 'Play'; });
  audio.addEventListener('timeupdate', () => {
    $('time').textContent = fmt(audio.currentTime);
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
  });
  audio.addEventListener('error', () => {
    if (audio.getAttribute('src')) $('player-note').textContent = 'That song did not load. Try again, or hear the full song on Spotify.';
  });
  seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; });

  /* ---------- Catalog ---------- */
  fetch('data/catalog.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((c) => { renderSagas(c.albums); renderPlayer(c.pairs); })
    .catch(() => {
      $('sagas').textContent = '';
      $('sagas').append(el('p', 'note', 'The catalog did not load. Refresh the page, or hear everything on Spotify.'));
      $('now-title').textContent = 'The catalog did not load';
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
      if (r.ok) { out.textContent = 'Signal received. You are on the list.'; form.reset(); }
      else if (r.status === 409) { out.textContent = 'You are already on the list.'; }
      else { out.textContent = 'That did not go through. Try again in a minute.'; }
    }).catch(() => {
      out.textContent = 'That did not go through. Check your connection and try again.';
    }).finally(() => { go.disabled = false; });
  });
})();
