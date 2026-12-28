/* The hunt: every song is locked, and this is how a visitor opens it. Loaded by site.js on the home page and song.js on a song page.
   The save lives in this browser and nowhere else. The answers are stored as fingerprints, so reading the files does not spoil them. */
const SAVE = 'rb-hunt';
const RANKS = ['Unknown', 'Wake Up', 'Red Pill', 'Tunnel Vision', 'Keep Moving', 'Living Paradox', 'Gravity', 'Parallel Self', 'The Observed', 'Echo Chamber', 'The Observer', 'Unbreakable', 'Event Horizon', 'Singularity', 'Beyond Infinity', 'Super Saiyan', 'Reality Bends'];
export const XP = { song: 100, secret: 50, heard: 25, door: 10 };
const TOP = 12000; // XP for the last rank. Slightly under everything there is, so new songs never take a rank away.

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const stored = (name) => { try { return JSON.parse(localStorage.getItem(name)); } catch { return null; } };
const load = () => { const s = stored(SAVE) || {}; return { songs: list(s.songs), secrets: list(s.secrets), heard: list(s.heard) }; };
let memory = null; // A private window may refuse to save. The hunt still works until the page closes.
const get = () => memory || load();
const put = (s) => { try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { memory = s; } };
const doors = () => list(stored('rb-doors')).length;

export const points = (s, d = 0) => s.songs.length * XP.song + s.secrets.length * XP.secret + s.heard.length * XP.heard + d * XP.door;
export const level = (xp) => Math.min(RANKS.length, 1 + Math.floor((RANKS.length - 1) * Math.sqrt(xp / TOP)));
const floorOf = (lv) => Math.ceil(TOP * ((lv - 1) / (RANKS.length - 1)) ** 2);
export const plain = (text) => String(text).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const print = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

let paint = () => {}, box = null, timer = 0;
const say = (title, text, link) => {
  if (!box) { box = el('div', 'toast'); box.setAttribute('role', 'status'); document.body.append(box); }
  box.textContent = '';
  const card = el('div', 'toast-card');
  card.append(el('b', '', title), el('p', '', text));
  if (link) { const a = el('a', '', link[0]); a.href = link[1]; card.append(a); }
  const x = el('button', 'toast-x', 'Close'); x.type = 'button';
  x.addEventListener('click', () => { box.textContent = ''; });
  card.append(x);
  box.append(card);
  clearTimeout(timer);
  timer = setTimeout(() => { if (!box.matches(':hover') && !box.contains(document.activeElement)) box.textContent = ''; }, 12000);
};

// Add to the save. Returns the new XP and rank line, or nothing if it was already there.
const earn = (change) => {
  const s = get(), before = points(s, doors());
  change(s);
  const after = points(s, doors());
  if (after === before) return null;
  put(s);
  paint();
  const lv = level(after);
  return '+' + (after - before) + ' XP.' + (lv > level(before) ? ' Level ' + lv + ': ' + RANKS[lv - 1] + '.' : '');
};
const add = (arr, v) => { if (!arr.includes(v)) arr.push(v); };
const heard = (slug, title) => { const got = slug && earn((s) => add(s.heard, slug)); if (got) say('You heard it out', title + ', all the way to the end. ' + got); };

/* ---------- A song page ---------- */
export function song() {
  const lock = document.getElementById('lock');
  if (!lock) return;
  const { slug, title, print: want, first, size } = lock.dataset;
  const form = lock.querySelector('form'), out = document.getElementById('lock-out'), open = document.getElementById('lock-open'), shut = document.getElementById('lock-shut');
  const show = () => {
    const mine = get().songs.includes(slug);
    shut.hidden = mine; open.hidden = !mine;
    if (mine && !open.querySelector('.btn')) {
      const a = el('a', 'btn start', 'Download the song');
      a.href = '/audio/' + slug + '.mp3';
      // "Reality Bends - Parallax.mp3", without characters a computer refuses in a file name.
      a.download = 'Reality Bends - ' + title.replace(/\u221e/g, 'Infinity').replace(/\s*[/\\:*?"<>|]+\s*/g, ' ').trim() + '.mp3';
      open.append(a);
    }
  };
  lock.hidden = false;
  show();
  let misses = 0;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const word = plain(form.code.value);
    if (!word) { out.textContent = 'The lock wants one word.'; return; }
    let got;
    try { got = await print(slug + ':' + word); } catch { out.textContent = 'This browser is too old to turn the lock. Try a newer one.'; return; }
    if (got === want) {
      const line = earn((s) => add(s.songs, slug));
      show();
      open.querySelector('.btn').focus();
      say('Lock open', title + ' is yours. ' + (line || ''));
      return;
    }
    misses += 1;
    out.textContent = misses < 3 ? 'Not that word. Listen again.' : 'Not that word. It starts with ' + first.toUpperCase() + ' and has ' + size + ' letters.';
    form.code.select();
  });
  const audio = document.querySelector('.song-audio');
  if (audio) audio.addEventListener('ended', () => heard(slug, title));
  if (location.hash === '#lock') lock.scrollIntoView({ block: 'center' });
}

/* ---------- The home page ---------- */
export function home({ secrets, titles, doorCount, slugOf }) {
  const $ = (id) => document.getElementById(id);
  const slugs = Object.keys(titles);
  // Without the song list there is nothing to check a save against, so leave the save alone.
  if (!slugs.length) throw new Error('no songs');
  // Anything saved from a song or secret that no longer exists does not count.
  const tidy = get(), was = JSON.stringify(tidy);
  tidy.songs = tidy.songs.filter((s) => titles[s]); tidy.heard = tidy.heard.filter((s) => titles[s]);
  tidy.secrets = tidy.secrets.filter((id) => secrets.some((x) => x.id === id));
  if (JSON.stringify(tidy) !== was) put(tidy);

  const clues = $('hunt-clues'), mine = $('hunt-songs');
  paint = () => {
    const s = get(), xp = points(s, doors()), lv = level(xp), last = lv === RANKS.length;
    $('hunt-rank').textContent = 'Level ' + lv + ': ' + RANKS[lv - 1];
    $('hunt-xp').textContent = last ? xp + ' XP. There is no level above this one.' : xp + ' XP. ' + (floorOf(lv + 1) - xp) + ' more to level ' + (lv + 1) + '.';
    const bar = $('hunt-bar'), from = floorOf(lv);
    bar.max = last ? 1 : floorOf(lv + 1) - from; bar.value = last ? 1 : xp - from;
    $('hunt-count').textContent = s.songs.length + ' of ' + slugs.length + ' songs opened. ' + s.secrets.length + ' of ' + secrets.length + ' secrets found.';
    clues.textContent = '';
    secrets.forEach((x) => {
      const has = s.secrets.includes(x.id), li = el('li', has ? 'found' : '', x.clue);
      if (has) { li.append(' '); const a = el('a', '', 'Found. It opened ' + titles[x.song] + '.'); a.href = '/' + x.song; li.append(a); }
      clues.append(li);
    });
    mine.textContent = '';
    s.songs.forEach((slug) => { const li = el('li'), a = el('a', '', titles[slug]); a.href = '/' + slug + '#lock'; li.append(a); mine.append(li); });
    $('hunt-mine').hidden = !s.songs.length;
    $('hunt-reset').hidden = !xp;
    $('hunt-next').hidden = s.songs.length >= slugs.length;
  };
  const find = (x) => {
    const line = earn((s) => { add(s.secrets, x.id); add(s.songs, x.song); });
    if (line) say('Secret found', x.found + ' ' + line, ['It opened ' + titles[x.song], '/' + x.song + '#lock']);
  };
  const missing = (x) => !get().secrets.includes(x.id);
  const by = (on) => secrets.filter((x) => x.on === on);

  by('tap').forEach((x) => {
    const n = document.querySelector(x.at);
    if (!n) return;
    n.classList.add('egg');
    if (n.matches('a')) {
      // The first tap on a painting finds the secret. After that it opens the painting, like the others.
      n.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || !missing(x)) return; e.preventDefault(); find(x); });
      return;
    }
    n.setAttribute('role', 'button'); n.tabIndex = 0;
    n.addEventListener('click', () => find(x));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); find(x); } });
  });
  by('search').forEach((x) => $('find-q').addEventListener('input', (e) => { if (plain(e.target.value) === plain(x.at)) find(x); }));
  let loops = 0;
  $('loop').addEventListener('click', () => { loops += 1; if (loops === 2) by('loop').forEach(find); });
  $('ticket').addEventListener('click', () => by('ticket').forEach(find));
  const allDoors = () => { paint(); if (doorCount && doors() >= doorCount) by('doors').forEach(find); };
  document.addEventListener('rb', (e) => {
    const d = e.detail;
    if (d.door) allDoors();
    if (d.glitch) by('glitch').forEach(find);
    if (d.ended) heard(slugOf(d.ended), d.ended);
  });
  $('hunt-next').addEventListener('click', () => {
    const left = slugs.filter((s) => !get().songs.includes(s));
    location.href = '/' + left[Math.floor(Math.random() * left.length)] + '#lock';
  });
  const reset = $('hunt-reset');
  let sure = false;
  reset.addEventListener('click', () => {
    if (!sure) { sure = true; reset.textContent = 'Erase my XP and songs? Tap again'; return; }
    sure = false; reset.textContent = 'Start over';
    put({ songs: [], secrets: [], heard: [] });
    paint();
    $('hunt-h').focus();
  });
  $('hunt-game').hidden = false;
  allDoors();
}
