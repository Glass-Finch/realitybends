/* Reality Bends: the carnival at the edge of the multiverse. No libraries. */
import { setEraColor } from './styles.js';
import { $, el, key, small } from './shared.js';
import { typeLines, say as sayLine } from './dialogue.js';
import { atHome } from './way.js';
import { HOST, HEADERS, arrive, shade } from './signal.js';
import { listen, fill, counts, played, reach, visits, here } from './plays.js';
import { draw as drawSignal, parts } from './signal.js';
import { wireShare } from './share.js';

const root = document.documentElement;
const setEra = (color) => setEraColor(color);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const cover = (src, title, size) => {
  const i = el('img');
  i.src = small(src); i.alt = 'Cover art for ' + title; i.width = size; i.height = size; i.loading = 'lazy'; i.decoding = 'async';
  return i;
};

/* ---------- What the page knows about the songs ---------- */
// Filled in when the data files arrive. Everything is looked up by key(title), except titles, which goes from short link to title.
const twins = {}, versions = {}, worldByTitle = {}, playableByTitle = {}, full = {}, links = {}, titles = {}, bSides = new Set();

// What the hunt listens for: a song heard to the end, a door opened, the timeline broken.
const tell = (detail) => { if (window.__rbQueue) window.__rbQueue.push(detail); document.dispatchEvent(new CustomEvent('rb', { detail })); };
window.__rbQueue = [];
// Section photographs wait until the section is close. The stylesheet holds them back from the first moment; this lets them in.
{
  const near = new IntersectionObserver((seen) => seen.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('near'); near.unobserve(x.target); } }), { rootMargin: '600px' });
  document.querySelectorAll('.scene').forEach((x) => near.observe(x));
}
// The level meter needs nothing from the network, so it paints at once.
import('./hunt.js').then((m) => m.meter()).catch(() => {});

/* ---------- Now playing ---------- */
const audio = $('audio'), play = $('play'), seek = $('seek'), flip = $('flip'), start = $('start'), music = $('music');
let now = null, firstPair = null, pendingSeek = null, queue = [], wanted = null, catalogFailed = false;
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
// On the fractured side the page has been taken over by his shadow. The box does not say who is talking.
const SPEAKER = ['Player One', '???'];
// The fractured side talks differently. data/carnival.json pairs each straight line with its madhouse twin; a line with no twin stays as it is.
let carnival = null, mirror = null;
const straight = new WeakMap();
// His own words have a second self too: the dialogue boxes, the Journal and the captions. Same facts, told by the one in the mirror.
const reflect = (frac) => {
  if (!mirror) return;
  const turn = (pick, twins) => document.querySelectorAll(pick).forEach((e) => {
    if (e.querySelector('a,img,br')) return;
    if (!straight.has(e)) straight.set(e, (e.querySelector('.sr') || e).textContent);
    const a = straight.get(e), b = twins[a.trim()];
    if (!b) return;
    if (!sayLine(e, frac ? b : a)) e.textContent = frac ? b : a;
  });
  // His creed is never rewritten. On the other side the shadow recites its own over it, and the first flip back puts every word and line break where it was.
  document.querySelectorAll('#manifesto .manifesto > p').forEach((e, i) => {
    const b = (mirror.manifesto || [])[i];
    if (!b) return;
    if (!straight.has(e)) straight.set(e, [...e.childNodes]);
    if (frac) e.textContent = b; else e.replaceChildren(...straight.get(e));
  });
  shade(frac ? mirror.route : null);
  turn('.vn-text', mirror.lines); turn('#journal .prose p', mirror.journal); turn('.shots span, .plate span, .posters span', mirror.captions);
};
const speak = (frac) => {
  reflect(frac);
  if (!carnival) return;
  document.querySelectorAll('.hud-label, h2, .sub, .lede, #start').forEach((e) => {
    if (e.children.length) return;
    if (!straight.has(e)) straight.set(e, e.textContent);
    const a = straight.get(e), b = carnival[a.trim()];
    if (b) e.textContent = frac ? b : a;
  });
};
fetch('/data/mirror.json').then((r) => (r.ok ? r.json() : null)).then((j) => { mirror = j; if (j && root.classList.contains('fractured')) reflect(true); }).catch(() => {});
fetch('/data/carnival.json').then((r) => (r.ok ? r.json() : null)).then((j) => { carnival = j; if (j && root.classList.contains('fractured')) speak(true); }).catch(() => {});
const setSide = (frac) => {
  root.classList.toggle('fractured', frac);
  speak(frac);
  Object.entries(SIDES).forEach(([id, words]) => { $(id).textContent = words[frac ? 1 : 0]; });
  // The plaque under the painting keeps his own name beside whichever self is speaking.
  document.querySelectorAll('.vn-name').forEach((n) => { (n.querySelector('.vn-who') || n).textContent = SPEAKER[frac ? 1 : 0]; });
};

// The other versions of a song: usually one twin, sometimes several.
const others = (t) => versions[key(t.title)] || (twins[key(t.title)] ? [twins[key(t.title)]] : []);

/* What the bar says. Trouble replaces the title until something plays, and keeps the Spotify link on screen. */
const hud = $('hud');
const paintHud = () => {
  hud.classList.remove('trouble');
  const isPreview = /^https:/.test(now.src);
  $('hud-side').textContent = isPreview ? 'Preview' : isFrac(now) ? 'Fractured' : 'Now playing';
  hud.classList.toggle('preview', isPreview);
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

/* Sing along. While a song plays, the line being sung sits just above the bar. A tap on it, or on the lyrics icon, opens the whole sheet, and the song plays on. */
const singBox = $('sing-box'), lineNow = $('line-now');
let onStand = null;
const stand = import('./sing.js').then((m) => m.follow(audio, $('sing'), { onLine: (a, b) => {
  lineNow.hidden = !a || !singBox.hidden;
  $('line-a').textContent = a; $('line-b').textContent = b;
} })).catch(() => null);
const fetchWords = async () => {
  const slug = now && links[key(now.title)];
  // A 30-second preview starts in the middle of the song, so the times would be wrong.
  if (!slug || slug === onStand || /^https:/.test(now.src)) return;
  onStand = slug;
  const put = await stand;
  if (!put || await put(slug) === false) onStand = null;
};
const openSing = () => { singBox.hidden = false; lineNow.hidden = true; fetchWords(); stand.then((put) => put && put.find()); singBox.focus({ preventScroll: true }); };
const shutSing = () => { singBox.hidden = true; lineNow.hidden = !$('line-a').textContent; $('words').focus({ preventScroll: true }); };
lineNow.addEventListener('click', openSing);
$('sing-shut').addEventListener('click', shutSing);
$('words').addEventListener('click', (e) => {
  // Opening the song's own page in a new tab is the visitor's choice, so leave that alone.
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (singBox.hidden) openSing(); else shutSing();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !singBox.hidden) shutSing(); });
audio.addEventListener('play', fetchWords);

let film = null;
const watch = $('watch');
watch.addEventListener('click', () => film.click());

const load = (track, opts = {}) => {
  const k = key(track.title);
  // A song with nothing to play is never handed to the player. Say where it does play, by its right name.
  if (!track.src) { trouble('That one is not on the site yet.' + (track.spotify || track.apple ? ' Hear it on ' + (track.spotify ? 'Spotify' : 'Apple Music') + '.' : '')); return; }
  const nearEnd = audio.ended || (audio.duration && audio.currentTime >= audio.duration - 1.5);
  // Between two quick flips the new song has not found its place yet, so carry the place it was heading for.
  const was = nearEnd ? 0 : pendingSeek ?? audio.currentTime, wasPlaying = !audio.paused;
  now = track;
  // A song from an album lines up the rest of it, and Glitch turns that line.
  queue = opts.queue || restOf(track);
  const frac = isFrac(track);
  setSide(frac);
  const era = worldByTitle[k] && worldByTitle[k].era;
  if (era) setEra(era);
  paintHud();
  // The lock screen, the headphones and the car show the song that is loaded.
  if ('mediaSession' in navigator && window.MediaMetadata) {
    const art = track.cover;
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: $('hud-by').textContent || 'Reality Bends', artwork: art ? [{ src: new URL(art, location.href).href }] : [] });
  }
  const c = $('hud-cover'); c.onerror = () => { c.hidden = true; }; c.src = track.cover ? small(track.cover) : ''; c.hidden = false;
  // Some singles are on Apple Music and not on Spotify, and some songs are in neither.
  $('full').hidden = !(track.spotify || track.apple);
  $('full').href = track.spotify || track.apple || '/'; $('full').setAttribute('aria-label', track.spotify ? 'Hear it on Spotify' : 'Hear it on Apple Music');
  const slug = links[k];
  $('words').hidden = !slug;
  if (slug) $('words').href = $('sing-page').href = '/' + slug;
  // The words are only sent for once the song is really playing.
  onStand = null;
  lineNow.hidden = true;
  if (!singBox.hidden) queueMicrotask(fetchWords);
  // A song with a music video offers it in one tap. It plays on the screen in the Transmission Room.
  film = document.querySelector('#videos a[href="/' + slug + '#video-h"]');
  watch.hidden = !film;
  watch.setAttribute('aria-label', 'Watch the video for ' + track.title);
  paintFlip(track, frac);
  pendingSeek = (opts.keepTime && was > 0) ? was : null;
  // A paused song that is keeping its place needs its length now, so the bar can show where it is.
  audio.preload = pendingSeek != null ? 'metadata' : 'none';
  audio.src = track.src;
  seek.disabled = false;
  if (opts.autoplay || (opts.keepTime && wasPlaying)) playNow();
  document.querySelectorAll('.tile').forEach((b) => { b.setAttribute('aria-pressed', String(key(b.dataset.track) === k)); });
};

/* Glitch. One other version: a switch, and the bar names where it goes before you tap. Several: a list to pick from. */
const picker = $('versions');
const closePicker = () => { picker.hidden = true; if (flip.hasAttribute('aria-expanded')) flip.setAttribute('aria-expanded', 'false'); };
// A paused song stays paused on the other side. One that had just finished starts its twin from the top.
// The rest of the album turns with it. Some albums hold both sides of a song, so nothing is lined up twice.
const swap = (t) => {
  const frac = isFrac(t), seen = new Set([key(t.title)]);
  const line = queue.map((q) => (isFrac(q) === frac ? q : others(q).find((o) => isFrac(o) === frac) || q))
    .filter((q) => !seen.has(key(q.title)) && seen.add(key(q.title)));
  load(t, { keepTime: true, autoplay: audio.ended, queue: line });
  tell({ glitch: true });
};
function paintFlip(track, frac) {
  const alt = others(track), many = alt.length > 1, line = $('hud-twin');
  closePicker();
  // Glitch is never locked. With no twin to switch to, it turns the page itself.
  flip.disabled = false;
  root.classList.toggle('has-twin', !!alt.length);
  line.hidden = !alt.length;
  line.textContent = many ? 'Glitch: ' + alt.length + ' other versions' : alt.length ? (frac ? 'Glitch goes back to ' : 'Glitch opens ') + alt[0].title : '';
  if (many) {
    flip.removeAttribute('role'); flip.removeAttribute('aria-checked');
    flip.setAttribute('aria-expanded', 'false'); flip.setAttribute('aria-controls', 'versions');
    flip.setAttribute('aria-label', 'Glitch: pick from ' + alt.length + ' other versions');
  } else {
    flip.setAttribute('role', 'switch'); flip.setAttribute('aria-checked', String(alt.length ? frac : root.classList.contains('fractured')));
    flip.removeAttribute('aria-expanded'); flip.removeAttribute('aria-controls');
    flip.setAttribute('aria-label', alt.length ? 'Glitch: switch to ' + alt[0].title : 'Glitch: turn the page to its fractured side');
  }
}
flip.addEventListener('click', () => {
  const alt = now ? others(now) : [];
  // Nothing playing, or a song with no twin: the page turns anyway, and turns back on the next tap.
  if (!alt.length) { const on = !root.classList.contains('fractured'); setSide(on); flip.setAttribute('aria-checked', String(on)); tell({ glitch: true }); return; }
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
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !picker.hidden) { closePicker(); flip.focus(); } });
document.addEventListener('click', (e) => { if (!picker.hidden && !hud.contains(e.target)) closePicker(); });

// Play always answers. With no song chosen yet it starts the first one, the same as Skip to music.
play.addEventListener('click', () => (now ? toggle() : playFirst()));
// Straight to a song, no story. If the catalog is still on its way, the tap is remembered.
const playFirst = () => {
  if (now) { if (audio.paused) playNow(); return; }
  if (firstPair) load(playableByTitle[key(firstPair.a.title)] || firstPair.a, { autoplay: true });
  else if (catalogFailed) trouble('The songs did not load. Refresh the page, or hear them on Spotify.');
  else { wanted = playFirst; $('hud-title').textContent = 'Finding the first song'; }
};
music.addEventListener('click', () => (now ? toggle() : playFirst()));
audio.addEventListener('play', () => { play.setAttribute('aria-label', 'Pause'); $('play-mid').setAttribute('aria-label', 'Pause'); music.textContent = 'Pause the music'; root.classList.add('playing'); });
// The play button in the middle of the icon row is the same button as the one on the cover.
$('play-mid').addEventListener('click', () => play.click());
audio.addEventListener('pause', () => { play.setAttribute('aria-label', 'Play'); $('play-mid').setAttribute('aria-label', 'Play'); music.textContent = 'Play the music'; root.classList.remove('playing'); });
audio.addEventListener('playing', () => { if (hud.classList.contains('trouble')) paintHud(); });
// The cover drifts behind the bar while its song plays.
audio.addEventListener('play', () => { const art = $('hud-art'); if (now.cover) art.src = now.cover; art.hidden = !now.cover; });
audio.addEventListener('play', () => { if (now && !hud.classList.contains('trouble')) paintHud(); });
// The bar shows that the tap landed: a turning ring while the song loads, then a line saying it is playing.
// A phone on silent plays with no sound and no script can tell, so the first time, the line says to check.
const hint = $('hud-hint');
let hinted = false;
const say = (text, ms) => { hint.textContent = text; hint.hidden = !text; if (ms) setTimeout(() => { if (hint.textContent === text) { hint.textContent = ''; hint.hidden = true; } }, ms); };
['loadstart', 'waiting'].forEach((type) => audio.addEventListener(type, () => { if (audio.getAttribute('src') && !audio.paused) { hud.classList.add('loading'); say('Tuning in'); } }));
audio.addEventListener('play', () => { if (audio.readyState < 3) { hud.classList.add('loading'); say('Tuning in'); } });
audio.addEventListener('playing', () => { hud.classList.remove('loading'); say(hinted ? 'Playing' : 'Playing. No sound? Check that your phone is not on silent.', hinted ? 2500 : 9000); hinted = true; });
// What happens when a song ends: carry on through the album, loop this one, or stop. Shuffle picks any other full song.
const MODES = [['through', 'play through'], ['one', 'repeat this song'], ['once', 'play once and stop']];
let mode = 0, shuffled = false;
const rep = $('hud-repeat'), shuf = $('hud-shuffle');
const setMode = (m) => { mode = m; rep.dataset.mode = MODES[mode][0]; rep.setAttribute('aria-label', 'When the song ends: ' + MODES[mode][1]); };
rep.addEventListener('click', () => setMode((mode + 1) % MODES.length));
const setShuffle = (on) => { shuffled = on; shuf.setAttribute('aria-pressed', String(on)); };
shuf.addEventListener('click', () => setShuffle(!shuffled));
export const afterEnd = (m, mixed, line, pool, pick = Math.random) => (m === 'one' ? 'again' : m === 'once' ? null : mixed && pool.length ? pool[Math.floor(pick() * pool.length)] : line[0] || null);
// Every full song but the one that is on. Nothing comes around twice until all of them have had a turn.
const heard = new Set();
const unheard = () => {
  if (now && (!audio.paused || audio.ended)) heard.add(now);
  const all = [...new Set(Object.values(playableByTitle))].filter((t) => t !== now && !/^https:/.test(t.src)), left = all.filter((t) => !heard.has(t));
  if (left.length) return left;
  heard.clear();
  return all;
};
// A hop: any song from any world, and shuffle stays on so the next one is a surprise too.
const hop = () => {
  const pool = unheard();
  if (!pool.length) {
    if (catalogFailed) trouble('The songs did not load. Refresh the page, or hear them on Spotify.');
    else { wanted = hop; $('hud-title').textContent = 'Spinning the multiverse'; }
    return;
  }
  setMode(0); setShuffle(true);
  load(afterEnd('through', true, [], pool), { autoplay: true, queue: [] });
};
$('hop').addEventListener('click', hop);
['pause', 'error', 'ended'].forEach((type) => audio.addEventListener(type, () => { hud.classList.remove('loading'); if (type !== 'error') say(''); }));
audio.addEventListener('ended', () => {
  if (now) tell({ ended: now.title });
  const next = afterEnd(MODES[mode][0], shuffled, queue, shuffled ? unheard() : []);
  if (next === 'again') { audio.currentTime = 0; playNow(); } else if (next) load(next, { autoplay: true, queue: next === queue[0] ? queue.slice(1) : [] });
});
audio.addEventListener('timeupdate', () => {
  $('time').textContent = fmt(audio.currentTime);
  if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
});
audio.addEventListener('error', () => {
  if (audio.getAttribute('src')) trouble('That song did not load. Tap play to try again, or hear it on Spotify.');
});
// A video has its own sound, so the song stops when one opens.
['click', 'auxclick'].forEach((type) => document.addEventListener(type, (e) => { if (e.target.closest('a[href^="https://youtu.be/"]')) audio.pause(); }));
let seekTo = null;
seek.addEventListener('input', () => { if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration; else { seekTo = seek.value / 100; audio.preload = 'metadata'; if (audio.getAttribute('src')) audio.load(); } });
audio.addEventListener('loadedmetadata', () => { if (seekTo != null && audio.duration) { audio.currentTime = seekTo * audio.duration; seekTo = null; } });

/* ---------- Worlds ---------- */
// The full song when we have it, Spotify's 30-second preview when we do not. An album with no preview of its own plays its first track.
const asTrack = (r) => full[key(r.title)] || (!r.preview && r.tracks && r.tracks[0] && full[key(r.tracks[0].title)]) || { title: r.title, src: r.preview, cover: r.cover, spotify: r.spotify, apple: r.apple };
// The rest of the album after a song, so play through has somewhere to go.
const restOf = (track) => {
  const w = worldByTitle[key(track.title)], line = w ? w.tracks : [], at = line.findIndex((t) => key(t.title) === key(track.title));
  return at < 0 ? [] : line.slice(at + 1).map((t) => full[key(t.title)]).filter(Boolean);
};

// One song in a list: its number, a button that plays it, the facts under it, and an icon that opens its page.
const songRow = ({ title, n, where }, onPlay) => {
  const li = el('li');
  const name = el(onPlay ? 'button' : 'span', onPlay ? 't t-play' : 't', title);
  if (onPlay) { name.type = 'button'; name.setAttribute('aria-label', 'Play ' + title); name.addEventListener('click', onPlay); }
  if (n) li.append(el('span', 'n', String(n).padStart(2, '0')));
  li.append(name);
  const song = full[key(title)];
  li.append(el('span', 'where', [song && song.length, where, isFrac({ title }) && 'Fractured'].filter(Boolean).join(' / ')));
  const slug = links[key(title)];
  if (slug) {
    const plays = el('span', 't-plays'); plays.dataset.plays = slug; plays.hidden = true; fill(plays);
    // The same page of lyrics as the icon on the player.
    const more = el('a', 't-page'); more.href = '/' + slug; more.setAttribute('aria-label', title + ': lyrics and more');
    more.append($('words').firstElementChild.cloneNode(true));
    li.append(plays, more);
  }
  return li;
};

// Which songs can play, which are Fractured, and what each one flips to.
const indexSongs = (c) => {
  c.pairs.forEach((p) => { twins[key(p.a.title)] = p.b; twins[key(p.b.title)] = p.a; bSides.add(key(p.b.title)); });
  // A track can also be marked as a B-side in the catalog itself.
  c.worlds.forEach((w) => w.tracks.forEach((t) => { if (t.fractured) bSides.add(key(t.title)); }));
  c.worlds.forEach((w) => { worldByTitle[key(w.title)] = w; });
  // Every track knows its world too, so the sky follows the song wherever it was started from.
  c.worlds.forEach((w) => w.tracks.forEach((t) => { worldByTitle[key(t.title)] = w; }));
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
  // At rest the bar already holds the first song, so it looks the same before and after the tap. Nothing loads but the cover.
  if (!now && firstPair) { const side = root.classList.contains('fractured') ? firstPair.b : firstPair.a; load(playableByTitle[key(side.title)] || side, {}); $('hud-side').textContent = 'Ready'; }
};

// The color goes back to the album of the song in the player.
const restEra = () => { const w = now && worldByTitle[key(now.title)]; if (w) setEra(w.era); };

const drawWorlds = (c) => {
  const grid = $('world-grid');
  grid.textContent = '';
  c.worlds.forEach((w) => {
    // Every world is a door to its own page: the album, its songs, its story and its merch.
    const b = el('a', 'world'); b.href = '/album/' + w.id; b.id = 'world-' + w.id;
    b.style.setProperty('--c', w.era);
    const cap = el('span', 'cap');
    cap.append(el('b', '', w.title), el('i', '', w.type + (w.tracks.length ? ' / ' + w.tracks.length + ' tracks' : '')));
    // One of his photographs behind the card, in the color of the world. It waits until the card is near.
    const sky = el('img', 'sky'); sky.loading = 'lazy'; sky.alt = ''; sky.src = small(w.photo);
    b.append(sky, cover(w.cover, w.title, 300), cap);
    b.addEventListener('pointerenter', () => setEra(w.era));
    b.addEventListener('focus', () => setEra(w.era));
    grid.append(b);
  });

  grid.addEventListener('pointerleave', restEra);
  grid.addEventListener('focusout', (e) => { if (!grid.contains(e.relatedTarget)) restEra(); });
};

const drawSingles = (c) => {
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
};

// The hunt is extra. The page works without it.
const loadExtras = (c) => {
  fetch('data/secrets.json').then((r) => r.json()).then((secrets) => import('./hunt.js').then((m) => m.home({
    secrets, titles, doorCount: c.worlds.length, catalog: c, slugOf: (title) => links[key(title)]
  }))).catch(() => { $('hunt-game').hidden = true; $('hunt-off').hidden = false; });
};
// A song found through the magnifying glass plays in the bar here.
atHome({ row: songRow, play: (title) => { const t = playableByTitle[key(title)]; return t && (() => load(t, { autoplay: true })); } });

let catalog = null;
const render = (c) => {
  catalog = c;
  indexSongs(c);
  drawWorlds(c);
  drawSingles(c);

  // An old link straight to a world still lands on it.
  const asked = c.worlds.find((w) => location.hash === '#world-' + w.id);
  if (asked) { location.replace('/album/' + asked.id); return; }
  if (wanted) wanted();
  loadExtras(c);
};

// Every song with a full file, from data/audio.json. Without it the page falls back to previews.
const getFull = fetch('data/audio.json').then((r) => (r.ok ? r.json() : [])).catch(() => [])
  .then((list) => list.forEach((s) => { full[key(s.title)] = s; }));

// Song title -> short link, from data/links.json. The page still works if it does not load.
const getLinks = fetch('data/links.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  .then((map) => Object.entries(map).forEach(([slug, title]) => { links[key(title)] = slug; titles[slug] = title; }));

fetch('data/catalog.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((c) => Promise.all([getLinks, getFull]).then(() => render(c)))
  .catch(() => {
    catalogFailed = true;
    if (wanted) wanted();
    searchOff();
    $('world-grid').textContent = '';
    $('world-grid').append(el('p', 'note', 'The catalog did not load. Refresh the page, or hear everything on Spotify.'));
  });

/* ---------- The dialogue box ---------- */
// Player One's lines are in the page already. This only types them out when they scroll into view.
if (!calm.matches && 'IntersectionObserver' in window) typeLines();
document.querySelectorAll('[data-act="music"]').forEach((b) => b.addEventListener('click', playFirst));

/* ---------- The entrance ---------- */
// Press start opens the story. If any part of it is missing, or the browser is too old for it, the button plays music instead.
let enter = null;
fetch('data/entrance.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((data) => import('./entrance.js').then((m) => {
    enter = m.setup({
      data, still: calm.matches, music: playFirst, isPlaying: () => !audio.paused || !$('tv').hidden,
      world: (id) => catalog && catalog.worlds.find((w) => w.id === id),
      focusPlayer: () => play.focus({ preventScroll: true })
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
  // The first press only asks. The second goes back to the top, so nobody walks the whole page twice to loop twice.
  const again = loops % 2 === 0;
  $('loop').textContent = again ? 'Again?' : 'Run the loop again';
  if (again) return;
  scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  start.focus({ preventScroll: true });
});

/* ---------- The ticket ---------- */
const ticket = $('ticket'), room = $('room');
ticket.addEventListener('click', () => {
  const open = room.hidden;
  room.hidden = !open;
  ticket.setAttribute('aria-expanded', String(open));
  ticket.textContent = open ? 'ADMIT ONE: #117' : 'ADMIT ONE: #017';
  // The ticket lends the page its color and gives the world's own back when it is put away.
  if (open) setEra('#AD50FF'); else restEra();
});

/* ---------- The signal ---------- */
arrive();
listen(audio);
wireShare();

/* ---------- The numbers at the top ---------- */
// Visits and plays are read live. The host's log comes from the last daily reading. Nothing shows until one of them has answered.
Promise.all([counts(), fetch('/data/stats.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)]).then(([live, log]) => {
  if (!live && !log) return;
  // If the database does not answer, the last daily reading stands in.
  const n = (x) => x.toLocaleString('en-US');
  $('c-visits').textContent = n(visits(log, live));
  $('c-plays').textContent = n(played(log, live));
  $('c-reach').textContent = n(reach(log, live));
  $('counts').hidden = false;
  // The dial in Signal reach is the same number as the Total reach tile, plays on this site included.
  if ($('signal') && reach(log, live) > 0) drawSignal(reach(log, live), parts(log, live, here(live)));
  // The tiles count up to the numbers already written above, once, for anyone who has not asked for less motion.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [['c-visits', visits(log, live)], ['c-plays', played(log, live)], ['c-reach', reach(log, live)]].forEach(([id, to]) => {
    const spot = $(id), t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1100);
      spot.textContent = n(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    if (to > 0) requestAnimationFrame(tick);
  });
});

/* ---------- The screen in the Transmission Room ---------- */
// Every video plays here, in the page, after a tap. Nothing loads from YouTube before that.
const tv = $('tv'), tvNow = $('tv-now'), tvWords = $('tv-words');
// A link to a heading inside a closed drawer opens the drawer first.
document.querySelectorAll('a.to-list').forEach((a) => a.addEventListener('click', () => { const drawer = document.querySelector(a.hash).closest('details'); if (drawer) drawer.open = true; }));
document.querySelectorAll('#videos a[data-yt]').forEach((a) => a.addEventListener('click', (e) => {
  // Opening it in a new tab is the visitor's choice, so leave that alone.
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  audio.pause();
  const f = el('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1';
  f.title = 'Video: ' + a.dataset.title;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  tv.replaceChildren(f);
  tv.hidden = false;
  tvNow.textContent = 'Now showing: ' + a.dataset.title + '.';
  document.querySelectorAll('#videos a[aria-current]').forEach((x) => x.removeAttribute('aria-current'));
  a.setAttribute('aria-current', 'true');
  tv.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  f.focus({ preventScroll: true });
  // His own description of the video. The answer is ignored if another video was tapped while it was on its way.
  tvWords.hidden = true;
  fetch('/data/video-notes.json').then((r) => r.json()).then((notes) => {
    const words = notes[a.dataset.yt];
    if (!words || !a.hasAttribute('aria-current') || tv.hidden) return;
    tvWords.replaceChildren(...words.split('\n\n').map((t) => el('p', '', t)));
    tvWords.hidden = false;
    tvWords.scrollTop = 0;
  }).catch(() => {});
}));
// One sound at a time: the music starting puts the video away.
audio.addEventListener('play', () => { if (!tv.hidden) { tv.replaceChildren(); tv.hidden = true; tvWords.hidden = true; tvNow.textContent = ''; } });

/* ---------- Sign-up ---------- */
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
  fetch(HOST + 'realitybends_email_list', {
    method: 'POST',
    headers: { ...HEADERS, Prefer: 'return=minimal' },
    body: JSON.stringify({ email, name: name || null, source: 'site' })
  }).then((r) => {
    if (r.ok) { out.textContent = 'Signal received. You are in the party.'; form.reset(); }
    else if (r.status === 409) { out.textContent = 'You are already in the party.'; }
    else { out.textContent = 'That did not go through. Try again in a minute.'; }
  }).catch(() => {
    out.textContent = 'That did not go through. Check your connection and try again.';
  }).finally(() => { go.disabled = false; });
});
