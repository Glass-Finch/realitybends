/* The hunt: every song is locked, and this is how a visitor opens it. Loaded by site.js on the home page and song.js on a song page.
   The save lives in this browser and nowhere else. The answers are stored as fingerprints, so reading the files does not spoil them. */
import { $, el, key } from './shared.js';

const SAVE = 'rb-hunt';
const RANKS = ['Unknown', 'Wake Up', 'Red Pill', 'Tunnel Vision', 'Keep Moving', 'Living Paradox', 'Gravity', 'Parallel Self', 'The Observed', 'Echo Chamber', 'The Observer', 'Unbreakable', 'Event Horizon', 'Singularity', 'Beyond Infinity', 'Super Saiyan', 'Reality Bends'];
export const XP = { song: 100, secret: 50, badge: 50, heard: 25, door: 10, mark: 25 };
const TOP = 13500; // XP for the last rank. Slightly under everything there is, so new songs never take a rank away.

// Achievements. Each one is a name, what was done to earn it, how far along a save is ([so far, needed]), and the song it opens.
// The last one is for opening every song, so there is nothing left for it to open.
const most = (groups, has) => groups.reduce((best, g) => { const n = g.filter((x) => has.includes(x)).length; return n / g.length > best[0] / best[1] ? [n, g.length] : best; }, [0, groups.length ? groups[0].length : 1]);
const marked = (s, start) => s.marks.filter((m) => m.startsWith(start)).length;
const bosses = (s) => marked(s, 'boss:');
export const REALMS = ['luminous-paradox', 'unknown', 'resonance', 'fractured-destinies', 'parallax', 'parallax-fractured', 'fractured-carnival', 'first-reality', 'blood-in-the-mirror'];
export const BADGES = [
  ['listen-1', 'Needle drop', 'You heard a song to the end.', (s) => [s.heard.length, 1], 'first-signal'],
  ['listen-10', 'Ten deep', 'You heard 10 songs to the end.', (s) => [s.heard.length, 10], 'echoes-tomorrow'],
  ['listen-25', 'Lost in the static', 'You heard 25 songs to the end.', (s) => [s.heard.length, 25], 'laughing-static'],
  ['listen-50', 'Fifty heartbeats', 'You heard 50 songs to the end.', (s) => [s.heard.length, 50], 'quantum-heart'],
  ['listen-all', 'Every reality, out loud', 'You heard every song to the end.', (s, c) => [s.heard.length, c.songs], 'reality-bends'],
  ['twins', 'Both sides of the fracture', 'You heard a song and its Fractured twin.', (s, c) => most(c.twins, s.heard), 'parallax-fractured'],
  ['album', 'Front to back', 'You heard every song on one album.', (s, c) => most(c.worlds, s.heard), 'last-parallax'],
  ['egg-1', 'Something moved', 'You found an Easter egg.', (s) => [s.secrets.length, 1], 'whisper'],
  ['egg-5', 'Now you are suspicious', 'You found 5 Easter eggs.', (s) => [s.secrets.length, 5], 'whos-dreaming'],
  ['egg-10', 'Off the path', 'You found 10 Easter eggs.', (s) => [s.secrets.length, 10], 'the-angle'],
  ['egg-17', 'Ticket holder', 'You found 17 Easter eggs.', (s) => [s.secrets.length, 17], 'carnival-awakens'],
  ['egg-all', 'Nothing left to hide', 'You found every Easter egg.', (s, c) => [s.secrets.length, c.secrets], 'infinity'],
  ['open-1', 'First lock', 'You opened a song.', (s) => [s.songs.length, 1], 'wake-up'],
  ['open-10', 'Locksmith', 'You opened 10 songs.', (s) => [s.songs.length, 10], 'fracture-theory'],
  ['open-25', 'Skeleton key', 'You opened 25 songs.', (s) => [s.songs.length, 25], 'beyond-veil'],
  ['world', 'World cleared', 'You opened every song on one album.', (s, c) => most(c.worlds, s.songs), 'false-reality'],
  // The game. `marks` is what the game at /game says was done there: boss:<reality>, two, end, coder, pet:<letter>, wear:<shirt>.
  ['game-1', 'First one home', 'You beat a boss in the game.', (s) => [bosses(s), 1], 'parallel-mirror'],
  ['game-two', 'Player Two has entered', 'You brought Queen Maki along.', (s) => [marked(s, 'two'), 1], 'find-you'],
  ['game-pets', 'Good company', 'You took every pet for a walk.', (s) => [marked(s, 'pet:'), 5], 'my-way'],
  ['game-9', 'Everybody in one room', 'You brought all nine selves home.', (s) => [REALMS.filter((id) => s.marks.includes('boss:' + id)).length, 9], 'be-someone'],
  ['game-end', 'You put your hands down', 'You finished the game.', (s) => [marked(s, 'end'), 1], 'find-my-way'],
  ['game-17', 'The fine print', 'You beat what is under the Carnival.', (s) => [marked(s, 'boss:page-17'), 1], 'original-sin'],
  ['game-wear', 'Dressed for it', 'You wore every shirt in the mirror.', (s) => [marked(s, 'wear:'), 7], 'super-saiyan'],
  ['game-coder', 'The one asking', 'You beat the one who wrote it.', (s) => [marked(s, 'coder'), 1], 'computer-code'],
  ['open-all', 'Master key', 'You opened every song.', (s, c) => [s.songs.length, c.songs], null]
];
// What the achievements need to know about the catalog. Without it, nothing is awarded until the next visit.
let ctx = null;
export const context = (catalog, idOf, songs, secrets, titles) => ({
  songs, secrets, titles,
  worlds: catalog.worlds.map((w) => w.tracks.map((t) => idOf(t.title)).filter(Boolean)),
  // A second or third Fractured version of a song is the other side of it too.
  twins: [...catalog.worlds.flatMap((w) => w.tracks.filter((t) => t.twin || t.versionOf).map((t) => [t.title, t.twin || t.versionOf])), ...catalog.pairs.map((p) => [p.a.title, p.b.title])].map((p) => p.map(idOf)).filter((p) => p[0] && p[1])
});

const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const stored = (name) => { try { return JSON.parse(localStorage.getItem(name)); } catch { return null; } };
const load = () => { const s = stored(SAVE) || {}; return { songs: list(s.songs), secrets: list(s.secrets), heard: list(s.heard), badges: list(s.badges), marks: list(s.marks) }; };
let memory = null; // A private window may refuse to save. The hunt still works until the page closes.
const get = () => memory || load();
const put = (s) => { try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { memory = s; } };
// The page tells the hunt how many doors are open. A private window cannot save them, so storage alone would always say none.
const doors = () => list(stored('rb-doors')).length;

export const points = (s, d = 0) => s.songs.length * XP.song + s.secrets.length * XP.secret + s.heard.length * XP.heard + (s.badges || []).length * XP.badge + (s.marks || []).length * XP.mark + d * XP.door;
export const level = (xp) => Math.min(RANKS.length, 1 + Math.floor((RANKS.length - 1) * Math.sqrt(xp / TOP)));
const floorOf = (lv) => Math.ceil(TOP * ((lv - 1) / (RANKS.length - 1)) ** 2);
export const plain = (text) => String(text).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const print = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

// Where a save stands: its XP, its level, how far into that level it is, and the words for all of it.
const standing = (s) => {
  const xp = points(s, doors()), lv = level(xp), last = lv === RANKS.length, from = floorOf(lv);
  const size = last ? 1 : floorOf(lv + 1) - from, into = last ? 1 : xp - from;
  return { xp, lv, size, into, name: 'Level ' + lv + ': ' + RANKS[lv - 1],
    line: xp + ' XP. ' + (last ? 'There is no level above this one.' : (size - into) + ' more to level ' + (lv + 1) + '.') };
};
const songLink = (slug, text) => { const a = el('a', '', text); a.href = '/' + slug + '#lock'; return a; };

// The meter in the corner of every page: the level, the XP, and how far to the next level.
export const meter = () => {
  const bar = $('xp'), label = $('xp-lv');
  if (!bar) return;
  const { xp, lv, size, into } = standing(get());
  bar.style.width = (into / size) * 100 + '%';
  label.textContent = '';
  label.append(el('b', '', 'Level ' + lv), ' ' + xp + ' XP');
};
let paint = meter, box = null, timer = 0;
const say = (title, text, link) => {
  if (!box) { box = el('div', 'toast'); box.setAttribute('role', 'status'); ($('gb-note') || document.body).append(box); }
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

// Give out whatever has been earned. Opening a song for one achievement can earn the next, so go round until nothing changes.
export const award = (s, c) => {
  const won = [];
  for (let more = true; more;) {
    more = false;
    for (const [id, name, , far, opens] of BADGES) {
      const [n, need] = far(s, c);
      if (n >= need && !s.badges.includes(id)) { s.badges.push(id); won.push([name, opens]); more = true; }
      if (opens && c.titles[opens] && s.badges.includes(id) && !s.songs.includes(opens)) { s.songs.push(opens); more = true; }
    }
  }
  return won;
};

// Add to the save. Returns the new XP and rank line, or nothing if it was already there.
const earn = (change) => {
  const s = get(), before = points(s, doors());
  change(s);
  const won = ctx ? award(s, ctx) : [];
  const after = points(s, doors());
  if (after === before) return null;
  put(s);
  paint();
  const lv = level(after);
  return '+' + (after - before) + ' XP.' + (lv > level(before) ? ' Level ' + lv + ': ' + RANKS[lv - 1] + '.' : '')
    + won.map(([name, opens]) => ' Achievement: ' + name + '.' + (opens ? ' It opened ' + ctx.titles[opens] + '.' : '')).join('');
};
const missing = (x) => !get().secrets.includes(x.id);
const add = (arr, v) => { if (!arr.includes(v)) arr.push(v); };
export const heard = (slug, title) => { const got = slug && earn((s) => add(s.heard, slug)); if (got) say('You heard it out', title + ', all the way to the end. ' + got); };

// Achievements earned where they could not be awarded, on a song page or before this one existed, are given out here.
// For pages with no lock of their own, like an album: learn the catalog first, so a song heard to the end can earn what it should.
export const ready = () => know().then(() => { meter(); catchUp(); }).catch(() => {});
const catchUp = () => { const got = earn(() => {}); if (got) say('Save loaded', got); };

// Away from the home page, the catalog has to be fetched before anything can be awarded.
let known = null, book = [];
const know = () => {
  // Asked once a page. A flip of the song asks again and gets the same answer.
  if (known) return known;
  const json = (f) => fetch('/data/' + f + '.json').then((r) => r.json());
  return known = Promise.all([json('catalog'), json('links'), json('secrets')]).then(([catalog, links, secrets]) => {
    const ids = Object.fromEntries(Object.entries(links).map(([s, t]) => [key(t), s]));
    ctx = context(catalog, (t) => ids[key(t)], Object.keys(links).length, secrets.length, links);
    book = secrets;
    // One dropped connection must not end the hunt for the rest of the visit: forget the failure and ask again next time.
  }).catch((e) => { known = null; throw e; });
};

const find = (x, link = ['It opened ' + ctx.titles[x.song], '/' + x.song + '#lock']) => {
  const line = earn((s) => { add(s.secrets, x.id); add(s.songs, x.song); });
  if (line) say('Secret found', x.found + ' ' + line, link);
};
// The game at /game calls this with what was just done there and the songs it opens.
export const mark = (marks, slugs = []) => know().then(() => {
  const songs = slugs.filter((x) => ctx.titles[x]), line = earn((s) => { marks.forEach((m) => add(s.marks, m)); songs.forEach((x) => add(s.songs, x)); });
  // A few XP on their own are shown by the meter. A notice is for a song, an achievement or a new level.
  if (!line || (!songs.length && /^\+\d+ XP\.$/.test(line))) return;
  const last = songs[songs.length - 1];
  say('From the game', (songs.length === 1 ? ctx.titles[last] + ' is yours to download. ' : songs.length ? songs.length + ' songs are yours to download. ' : '') + line, last ? ['Go get it', '/' + last + '#lock'] : ['See my achievements', '/achievements']);
}).catch(() => {});
// Away from the home page, a secret is found by what the visitor did there: a flip, or the whole mirror.
const did = (on) => know().then(() => book.filter((x) => x.on === on).forEach((x) => find(x))).catch(() => {});
// A flip on a song page is the same break as the switch on the home page, so it finds the same secret.
export const flipped = () => did('glitch');
export const mirrored = () => did('mirror');

// The save as a list of stats: what each is called, how many there are so far, and out of how many.
export const sheet = () => know().then(() => {
  const s = get();
  return [['Level', level(points(s, doors())), RANKS.length], ['Songs heard to the end', s.heard.length, ctx.songs], ['Songs opened', s.songs.length, ctx.songs],
    ['Doors opened', doors(), ctx.worlds.length], ['Easter eggs found', s.secrets.length, ctx.secrets], ['Achievements', s.badges.length, BADGES.length]];
});

/* ---------- The achievements page ---------- */
// A locked one says ??? and nothing else. An earned one says what was done and what it opened.
export function achievements() {
  const box = $('badges');
  if (!box) return;
  paint = () => {
    meter();
    const s = get(), at = standing(s), titles = ctx.titles;
    $('a-rank').textContent = at.name;
    $('a-xp').textContent = at.line;
    $('a-count').textContent = s.badges.length + ' of ' + BADGES.length + ' achievements earned.';
    box.textContent = '';
    BADGES.forEach(([id, name, did, , opens]) => {
      const has = s.badges.includes(id), li = el('li', has ? 'won' : 'shut');
      if (!has) { const q = el('b', '', '???'); q.setAttribute('aria-hidden', 'true'); li.append(q, el('span', 'sr', 'Locked achievement')); box.append(li); return; }
      li.append(el('b', '', name), el('span', '', did));
      if (opens && titles[opens]) li.append(songLink(opens, 'Opened: ' + titles[opens]));
      else li.append(el('span', '', 'Opened: everything. There is nothing left to open.'));
      box.append(li);
    });
  };
  know().then(() => {
    paint();
    catchUp();
  }).catch(() => { $('a-count').textContent = 'The achievements did not load. Refresh the page to try again.'; });
}

/* ---------- Page 17 ---------- */
export function torn() {
  const page = $('torn');
  if (!page) return;
  know().then(() => {
    const pieces = book.filter((x) => x.on === 'scrap'), have = pieces.filter((x) => !missing(x));
    meter();
    $('torn-n').textContent = have.length + ' of ' + pieces.length + ' pieces found.';
    page.classList.toggle('whole', have.length === pieces.length);
    pieces.forEach((x, i) => {
      const li = page.children[i], found = have.includes(x);
      li.className = found ? 'here' : 'gone';
      li.replaceChildren(...(found ? [el('p', '', x.page), songLink(x.song, ctx.titles[x.song])] : [el('p', '', '???')]));
    });
    $('torn-end').hidden = have.length < pieces.length;
    $('torn-end').textContent = have.length < pieces.length ? '' : 'The chapter is closed. Not the book.';
    catchUp();
  }).catch(() => { $('torn-n').textContent = 'Page 17 did not load. Refresh the page to try again.'; });
}

/* ---------- A song page ---------- */
// A piece of Page 17, stuck to the cover until somebody picks it up.
const piece = () => know().then(() => {
  const scrap = $('scrap'), x = book.find((y) => y.on === 'scrap' && location.pathname === '/' + y.song);
  if (!scrap || !x || !missing(x)) return;
  scrap.hidden = false;
  scrap.onclick = () => { scrap.hidden = true; find(x, ['Put it with the others', '/page-17']); };
}).catch(() => {});
export function song() {
  const lock = $('lock');
  piece();
  // A song with no lock still has to let go of the last song's ending, or the wrong song gets the credit.
  if (!lock) { const kept = document.querySelector('.song-audio'); if (kept) kept.onended = null; return; }
  const { slug, title, print: want, first, size } = lock.dataset;
  const form = lock.querySelector('form'), out = $('lock-out'), open = $('lock-open'), shut = $('lock-shut');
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
  // The prizes are checked once the lists have landed, so a lock opened early still earns its achievement.
  know().then(catchUp).catch(() => {});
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
  // Set, not added: Glitch keeps this player for the next version, and only the song that ended counts.
  if (audio) audio.onended = () => heard(slug, title);
  if (location.hash === '#lock') lock.scrollIntoView({ block: 'center' });
}

/* ---------- The home page ---------- */
export function home({ secrets, titles, doorCount, slugOf, catalog }) {
  const slugs = Object.keys(titles);
  // Without the song list there is nothing to check a save against, so leave the save alone.
  if (!slugs.length) throw new Error('no songs');
  ctx = context(catalog, slugOf, slugs.length, secrets.length, titles);
  // Anything saved from a song or secret that no longer exists does not count.
  const tidy = get(), was = JSON.stringify(tidy);
  tidy.songs = tidy.songs.filter((s) => titles[s]); tidy.heard = tidy.heard.filter((s) => titles[s]);
  tidy.secrets = tidy.secrets.filter((id) => secrets.some((x) => x.id === id));
  tidy.badges = tidy.badges.filter((id) => BADGES.some((b) => b[0] === id));
  if (JSON.stringify(tidy) !== was) put(tidy);

  const clues = $('hunt-clues'), mine = $('hunt-songs'), log = $('hunt-log');
  paint = () => {
    meter();
    const s = get(), at = standing(s), bar = $('hunt-bar');
    $('hunt-rank').textContent = at.name;
    $('hunt-xp').textContent = at.line;
    bar.max = at.size; bar.value = at.into;
    $('hunt-count').textContent = s.songs.length + ' of ' + slugs.length + ' songs opened. ' + s.heard.length + ' heard to the end. ' + Math.min(doors(), doorCount) + ' of ' + doorCount + ' worlds opened.';
    $('hunt-log-n').textContent = 'Easter egg log: ' + s.secrets.length + ' of ' + secrets.length;
    $('hunt-badges-n').textContent = 'My achievements: ' + s.badges.length + ' of ' + BADGES.length;
    clues.textContent = '';
    const left = secrets.filter((x) => !s.secrets.includes(x.id));
    left.forEach((x) => clues.append(el('li', '', x.clue)));
    $('hunt-clues-n').textContent = left.length ? 'Clues still open: ' + left.length : 'No clues left. You found them all.';
    // The log keeps the order they were found in.
    log.textContent = '';
    s.secrets.forEach((id) => {
      const x = secrets.find((y) => y.id === id), li = el('li', '', x.found + ' ');
      li.append(songLink(x.song, 'It opened ' + titles[x.song]));
      log.append(li);
    });
    if (!s.secrets.length) log.append(el('li', 'none', 'Nothing yet. Start with a clue, or just start tapping.'));
    mine.textContent = '';
    s.songs.forEach((slug) => { const li = el('li'); li.append(songLink(slug, titles[slug])); mine.append(li); });
    $('hunt-mine').hidden = !s.songs.length;
    $('hunt-reset').hidden = !at.xp;
    $('hunt-next').hidden = s.songs.length >= slugs.length;
  };
  // A secret still hidden blinks, and a picture holding one is a button. Once it is found, the picture is a picture again.
  const hide = (x, on) => {
    const n = document.querySelector(x.at);
    if (!n) return;
    n.classList.toggle('egg', on);
    if (n.matches('a')) return;
    if (on) { n.setAttribute('role', 'button'); n.tabIndex = 0; } else { n.removeAttribute('role'); n.removeAttribute('tabindex'); }
  };
  const by = (on) => secrets.filter((x) => x.on === on);

  by('tap').forEach((x) => {
    const n = document.querySelector(x.at);
    if (!n) return;
    const tapped = () => { find(x); hide(x, false); };
    if (missing(x)) hide(x, true);
    if (n.matches('a')) {
      // The first tap on a painting finds the secret. After that it opens the painting, like the others.
      n.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || !missing(x)) return; e.preventDefault(); tapped(); });
      return;
    }
    n.addEventListener('click', tapped);
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapped(); } });
  });
  by('search').forEach((x) => $('find-q').addEventListener('input', (e) => { if (plain(e.target.value) === plain(x.at)) { $('way').close(); find(x); } }));
  $('hunt-say').addEventListener('submit', async (e) => {
    e.preventDefault();
    const box = e.target.word, out = $('hunt-say-out'), word = plain(box.value);
    if (!word) { out.textContent = 'Say something.'; return; }
    let got;
    try { got = await print('word:' + word); } catch { out.textContent = 'This browser is too old to hear you. Try a newer one.'; return; }
    const hit = by('word').find((x) => x.print === got);
    out.textContent = !hit ? 'Nothing moved.' : missing(hit) ? 'Something heard that.' : 'You already said that one.';
    if (hit) { find(hit); box.value = ''; } else box.select();
  });
  // The count outlives a trip to a song page and back, for this sitting.
  const looped = () => { try { return Number(sessionStorage.getItem('rb-loops')) || 0; } catch { return 0; } };
  let loops = looped();
  $('loop').addEventListener('click', () => { loops += 1; try { sessionStorage.setItem('rb-loops', String(loops)); } catch { /* kept in memory */ } if (loops >= 2) by('loop').forEach((x) => find(x)); });
  $('ticket').addEventListener('click', () => by('ticket').forEach((x) => find(x)));
  const allDoors = () => { paint(); if (doorCount && doors() >= doorCount) by('doors').forEach((x) => find(x)); };
  document.addEventListener('rb', (e) => {
    const d = e.detail;
    if (d.glitch) by('glitch').forEach((x) => find(x));
    if (d.ended) heard(slugOf(d.ended), d.ended);
  });
  // Whatever was tapped before this was listening gets its credit now, once.
  const early = window.__rbQueue || []; window.__rbQueue = null;
  early.forEach((detail) => document.dispatchEvent(new CustomEvent('rb', { detail })));
  $('hunt-next').addEventListener('click', () => {
    const left = slugs.filter((s) => !get().songs.includes(s));
    location.href = '/' + left[Math.floor(Math.random() * left.length)] + '#lock';
  });
  const reset = $('hunt-reset');
  let sure = false;
  reset.addEventListener('click', () => {
    if (!sure) { sure = true; reset.textContent = 'Erase my XP and songs? Tap again'; return; }
    sure = false; reset.textContent = 'Start over';
    put({ songs: [], secrets: [], heard: [], badges: [], marks: [] });
    // The doors are part of the save.
    try { localStorage.removeItem('rb-doors'); } catch { /* nothing to clear */ }
    // A reset save starts the loop count over too, or the loop egg could never be earned again this sitting.
    loops = 0;
    try { sessionStorage.removeItem('rb-loops'); } catch { /* kept in memory */ }
    by('tap').forEach((x) => hide(x, true));
    paint();
    $('hunt-h').focus();
  });
  $('hunt-game').hidden = false;
  allDoors();
  // Back from an album: the page can come out of the browser's memory as it was, so the doors are counted again.
  addEventListener('pageshow', (e) => { if (e.persisted) allDoors(); });
  catchUp();
}
