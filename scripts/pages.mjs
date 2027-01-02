// Every page but the home page. One per song, from data/catalog.json, data/links.json and data/songs/<link>.md; one per album
// that has a `bio` in the catalog; one per entry
// in data/galleries.json; and the achievements page. Run `npm run pages` after changing any of those. `npm test` fails if the pages on disk have drifted.
//
// The short link for a song (realitybends.vercel.app/false-reality) is kept in data/links.json.
// A link is given once and never changed, because the book prints them.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { key } from '../js/shared.js';

export const SITE = 'https://realitybends.vercel.app/';
export const SOCIAL = {
  YouTube: 'https://youtube.com/@realitybends1221',
  TikTok: 'https://www.tiktok.com/@reality.bends',
  Instagram: 'https://www.instagram.com/realitybends1221',
  Facebook: 'https://www.facebook.com/RealityBends1221'
};
// Names a link may not take, because something else lives there.
export const RESERVED = ['css', 'js', 'img', 'fonts', 'data', 'docs', 'scripts', 's', 'supabase', 'audio', 'index', 'robots', 'sitemap', 'api', 'photography', 'wildlife', 'fishing', 'work', 'off-the-map', 'pets', 'kairo-and-maki', 'achievements', 'stats', 'album', 'timeline', 'mirrors', 'page-17', 'game'];
const SMALL = new Set("the a an of in that to you i ill whos and like is my me your it its we are on for with from at this be".split(' '));

// A cover is either a full address at Spotify or a file on this site. Search engines and link previews need the full address.
export const absolute = (src) => (src.startsWith('/') ? SITE + src.slice(1) : src);

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const words = (s) => s.toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);

// One or two telling words from the title, then whatever was in brackets: "False Reality (Fractured)" -> false-reality-fractured.
export function suggest(title) {
  const tail = [...title.matchAll(/\(([^)]*)\)/g)].flatMap((m) => words(m[1]));
  const all = words(title.replace(/\([^)]*\)/g, ''));
  const telling = all.filter((w) => !SMALL.has(w));
  return [...(telling.length ? telling : all).slice(0, 2), ...tail].join('-');
}

// Every song once, however many releases it is on.
export function songs(c, links) {
  const by = new Map();
  const add = (title) => { const k = key(title); if (!by.has(k)) by.set(k, { title, on: [] }); return by.get(k); };
  c.worlds.forEach((w) => w.tracks.forEach((t, i) => {
    const s = add(t.title);
    s.on.push({ world: w, n: t.n, prev: w.tracks[i - 1], next: w.tracks[i + 1] });
    if (t.twin) { s.twin = t.twin; add(t.twin).twin ??= t.title; }
    if (t.fractured) s.fractured = true;
    if (t.preview) s.preview ??= t.preview;
    if (t.versionOf) s.versionOf = t.versionOf;
    if (t.cover) s.cover = t.cover;
    if (t.part) s.part = t.part;
  }));
  c.singles.forEach((r) => { add(r.title).single = r; });
  c.pairs.forEach((p) => {
    // Fractured is decided by the pairs list alone: a song that is a B-side, or any song on an album that is one.
    c.worlds.filter((w) => key(w.title) === key(p.b.title)).forEach((w) => w.tracks.forEach((t) => { add(t.title).fractured = true; }));
    const a = by.get(key(p.a.title)), b = by.get(key(p.b.title));
    if (!a || !b) return;
    a.twin ??= b.title; b.twin ??= a.title; b.fractured = true;
    a.preview ??= p.a.src; b.preview ??= p.b.src;
  });
  // A song with more than one Fractured version: each member of the family lists all the others, original first.
  const all = [...by.values()];
  new Set(all.filter((s) => s.versionOf).map((s) => key(s.versionOf))).forEach((k) => {
    const first = by.get(k);
    const family = [first, ...all.filter((s) => s !== first && ((s.fractured && s.twin && key(s.twin) === k) || (s.versionOf && key(s.versionOf) === k)))];
    family.forEach((s) => { s.versions = family.filter((x) => x !== s).map((x) => x.title); });
  });
  const slugOf = Object.fromEntries(Object.entries(links).map(([slug, title]) => [key(title), slug]));
  return [...by.values()].map((s) => {
    const home = s.on[0];
    // A track with a `part` came after the album did, so the album in the stores does not have it.
    const store = s.part ? {} : home?.world || {};
    return { ...s, slug: slugOf[key(s.title)],
      cover: s.single?.cover || s.cover || home?.world.cover || null,
      spotify: s.single?.spotify || store.spotify,
      // A song in an album opens the album when it has no Apple Music page of its own.
      apple: s.single?.apple || store.apple || null,
      preview: s.single?.preview || s.preview || null,
      era: home?.world.era || null, slugOf };
  });
}

// Gives every song without a link a new one. Existing links are never touched.
export function assign(c, links) {
  const out = { ...links };
  const taken = new Set(Object.keys(out));
  const have = new Set(Object.values(out).map(key));
  songs(c, out).forEach((s) => {
    if (have.has(key(s.title))) return;
    let slug = suggest(s.title), n = 2;
    while (taken.has(slug) || RESERVED.includes(slug)) slug = suggest(s.title) + '-' + n++;
    out[slug] = s.title; taken.add(slug); have.add(key(s.title));
  });
  return out;
}

// data/songs/<link>.md: optional "key: value" lines between --- marks, then "## Lyrics" and "## Behind the music".
export function readNotes(text) {
  const notes = { meta: {}, lyrics: '', story: '' };
  if (!text) return notes;
  let body = text.replace(/\r/g, '');
  const fm = body.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) {
    fm[1].split('\n').forEach((l) => { const m = l.match(/^([a-z]+):\s*(.+)$/i); if (m) notes.meta[m[1].toLowerCase()] = m[2].trim(); });
    body = body.slice(fm[0].length);
  }
  body.split(/^## +/m).slice(1).forEach((part) => {
    const [head, ...rest] = part.split('\n');
    const textOf = rest.join('\n').trim();
    if (/^lyrics/i.test(head)) notes.lyrics = textOf;
    else if (/^behind/i.test(head)) notes.story = textOf;
  });
  return notes;
}
const paras = (t, cls, line = (l) => l) => t.split(/\n{2,}/).map((p) => '      <p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(p.trim()).split('\n').map(line).join('<br>') + '</p>').join('\n');
// The words of a song, each line that is sung in a span that says when. data/times.json has one entry for each of those lines: its start, and its end if a long silence follows.
const isSung = (l) => l.trim() && !/^\[.*\]$/.test(l.trim());
const TIMES = JSON.parse(readFileSync('data/times.json', 'utf8'));
const sheet = (slug, lyrics) => {
  const times = (TIMES[slug] || '').split(' ').filter(Boolean);
  if (times.length && times.length !== lyrics.split('\n').filter(isSung).length) throw new Error(slug + ': the lyrics changed. Time the song again (scripts/sing.py) or take it out of data/times.json.');
  const mark = (l) => {
    if (!times.length || !isSung(l)) return l;
    const [start, end] = times.shift().split('-');
    return '<span data-t="' + start + '"' + (end ? ' data-end="' + end + '"' : '') + '>' + l + '</span>';
  };
  return paras(lyrics, '', mark);
};
// Only a real YouTube address counts. A bare word that happens to be eleven letters long does not.
export const videoId = (v) => (v ? (String(v).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/) || [])[1] : undefined);

// The words under a player that walks through many songs. They arrive with the song.
const SING = '    <div class="lyrics" id="sing" role="region" aria-label="Lyrics" tabindex="0" hidden></div>';

// 284 seconds is 4:44.
const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// The page of lyrics, the same drawing as the one on the player.
const LYRICS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14.5h7M9 18h4"/></svg>';

// What the player on the home page needs to know about every song that has a full file in audio/.
// A twin is listed only when both halves have a file, so Glitch never jumps between a full song and a clip.
export function playlist(list) {
  const full = list.filter((s) => s.file);
  const by = new Map(full.map((s) => [key(s.title), s]));
  return full.map((s) => {
    const twin = s.twin && by.get(key(s.twin));
    return { title: s.title, src: s.file, length: clock(s.seconds), cover: s.cover, ...(s.spotify ? { spotify: s.spotify } : s.apple ? { apple: s.apple } : {}),
      ...(s.fractured ? { fractured: true } : {}),
      ...(twin && !!twin.fractured !== !!s.fractured ? { twin: twin.title } : {}),
      ...(s.versions ? { versions: s.versions.filter((t) => by.has(key(t))) } : {}),
      ...(s.credit ? { credit: s.credit } : {}) };
  });
}

// The lock on a song page. Its clue is a line with a missing word, from this song, its twin, or a track on another album.
function lockOn(s) {
  const { lock, from } = s, spot = from.on[0];
  const lead = from.slug === s.slug ? 'This lock listens to this song. Finish the line.'
    : [s.twin, s.versionOf].some((t) => t && key(t) === key(from.title)) ? 'The other side of the fracture knows this one. Hear <a href="/' + from.slug + '">' + esc(from.title) + '</a> and finish the line.'
      : 'The signal is coming from another world. Go to <a href="' + albumLink(spot.world) + '">' + esc(spot.world.title) + '</a>, track ' + spot.n + ', and finish the line.';
  return ['      <section class="lock" id="lock" hidden aria-labelledby="lock-h" data-slug="' + s.slug + '" data-title="' + esc(s.title) + '" data-print="' + lock.print + '" data-first="' + lock.first + '" data-size="' + lock.size + '">',
    '        <h2 class="lyrics-h" id="lock-h">Pick the lock</h2>',
    '        <div id="lock-shut">',
    '          <p>' + lead + '</p>',
    '          <p class="lock-line">' + esc(lock.line).replace('____', '<span class="blank" role="img" aria-label="missing word"></span>') + '</p>',
    '          <form><label for="code">The missing word</label>',
    '            <div class="lock-row"><input id="code" name="code" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="40"> <button class="btn" type="submit">Turn the key</button></div></form>',
    '          <p class="note" id="lock-out" role="status"></p>',
    '        </div>',
    '        <div id="lock-open" tabindex="-1" hidden><p>Unlocked. This one is yours to keep.</p></div>',
    '        <p><a href="/#hunt">My save file</a></p>',
    '      </section>'];
}

// The level meter, fixed in the bottom left corner of every page. js/hunt.js fills it in; a tap opens the achievements.
export const METER = '<a class="xp" href="/achievements"><span class="xp-lv" id="xp-lv">My level</span><span class="xp-track"><span class="xp-fill" id="xp"></span></span></a>';

export const albumLink = (w) => '/album/' + w.id;
// The magnifying glass and the dialog it opens: the search, and under it the map of every page that is not a song. The same on every page.
const WAY = (() => {
  const { worlds } = JSON.parse(readFileSync('data/catalog.json', 'utf8')), own = JSON.parse(readFileSync('data/galleries.json', 'utf8'));
  // A planet in the album's own color. Drawn with attributes, because the security header allows no inline styles.
  const planet = (url, name, color) => '      <li><a href="' + url + '"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="17" fill="' + color + '"/><path d="M24 7a17 17 0 0 1 0 34a26 26 0 0 0 0-34z" fill="#07040D" opacity=".45"/><ellipse cx="24" cy="24" rx="23" ry="6" fill="none" stroke="' + color + '" stroke-width="1.5" transform="rotate(-18 24 24)"/></svg>' + esc(name) + '</a></li>';
  const places = (list) => ['    <ul class="way-to">', ...list.map(([url, name]) => '      <li><a href="' + url + '">' + esc(name) + '</a></li>'), '    </ul>'];
  return ['<button type="button" class="way-open" id="way-open" data-way aria-label="Find a song, or your way around" aria-haspopup="dialog" hidden><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button>',
    '<dialog class="way" id="way" aria-labelledby="find-h">', '  <div class="way-in">',
    '    <button type="button" class="way-close" id="way-close" aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg></button>',
    '    <p class="hud-label">Lost and found</p>', '    <h2 id="find-h">Find a song</h2>',
    '    <p class="sub">Half a title or one line of the words is enough.</p>',
    '    <form id="find-form" class="find" role="search" hidden>',
    '      <div class="find-q"><label for="find-q">Title, lyric, world or page</label>',
    '        <input id="find-q" name="q" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="80" placeholder="player 1"></div>',
    '      <div><label for="find-world">World</label>',
    '        <select id="find-world" name="world"><option value="">Every world</option></select></div>',
    '      <div><label for="find-side">Version</label>',
    '        <select id="find-side" name="side"><option value="">Every version</option><option value="a">A-side</option><option value="b">Fractured</option><option value="video">Has a video</option></select></div>',
    '    </form>', '    <p class="note" id="find-note" role="status"></p>',
    '    <button type="button" id="find-clear" class="btn" hidden>Clear the search</button>',
    '    <ol id="find-list" class="rows" hidden></ol>',
    '    <nav id="way-map" aria-labelledby="way-h">', '    <p class="hud-label">The map</p>', '    <h2 id="way-h">Every door</h2>',
    '    <p class="note">You are here: <b id="way-here"></b></p>',
    '    <ol class="way-to way-worlds">', planet('/', 'The front gate', '#F5D58A'), ...worlds.map((w) => planet(albumLink(w), w.title, w.era)), planet('/#side-quests', 'The singles', '#DCE4F5'), '    </ol>',
    ...places([['/#party', 'Join the party'], ['/#every-song', 'Every song'], ['/#videos', 'Videos'], ['/#inventory', 'Merch'], ['/#manifesto', 'Manifesto'], ['/achievements', 'Achievements'], ['/game', 'Play the game'], ['/stats', 'Signal log'], ['/timeline', 'The road so far'], ['/mirrors', 'The house of mirrors'], ['/page-17', 'Page 17'], ...own.map((g) => ['/' + g.slug, g.menu || g.label])]),
    '    </nav>', '  </div>', '</dialog>', '<script type="module" src="/js/way.js"></script>'].join('\n');
})();
export const withWay = (html) => html.replace(/<!-- way:start[\s\S]*?<!-- way:end -->/, () => '<!-- way:start (written by scripts/pages.mjs) -->\n' + WAY + '\n<!-- way:end -->');

// What the search can find, as data/find.json: the albums, the songs, the pages and the videos whose song is not on the site.
function findable(c, list, galleries, videos) {
  const credit = (who) => (who ? [who + ' king queen'] : []);
  return [
    ...c.worlds.map((w) => ({ kind: 'world', title: w.title, url: albumLink(w), worlds: [w.id], also: [w.saga || ''], where: w.type + ', ' + w.tracks.length + ' tracks' })),
    ...list.map((s) => ({ kind: 'song', title: s.title, url: '/' + s.slug, worlds: [...s.on.map((o) => o.world.id), ...(s.single || !s.on.length ? ['singles'] : [])],
      on: s.on.map((o) => ({ id: o.world.id, title: o.world.title, n: o.n })), ...(s.fractured ? { frac: true } : {}), ...(videos.songs[s.slug] ? { video: true } : {}),
      also: (c.aliases || {})[s.title] || [], near: [s.twin || '', ...credit(s.credit), ...s.on.flatMap((o) => [o.world.title, o.world.saga || '']), s.single ? 'single' : ''].filter(Boolean) })),
    ...galleries.map((g) => ({ kind: 'page', title: g.title, url: '/' + g.slug, worlds: [], also: [g.label], near: [g.slug, ...(g.sections || []).map((x) => x.title)], where: 'Page' })),
    ...[['Achievements', '/achievements', 'level experience eggs'], ['How Far It Got', '/stats', 'signal log stats visits plays countries'], ['The Road So Far', '/timeline', 'timeline history story'], ['Every Version of Me', '/game', 'game play gameboy boss battle arcade'], ['Page 17', '/page-17', 'torn pieces carnival hunt egg'], ['The House of Mirrors', '/mirrors', 'map themes mirror pairs twins character sheet']]
      .map(([title, url, near]) => ({ kind: 'page', title, url, worlds: [], near: [near], where: 'Page' })),
    ...videos.more.map((v) => ({ kind: 'video', title: v.title, url: '/#videos', yt: v.id, worlds: [], video: true, near: ['video', ...credit(v.credit)], where: 'Video only' + (v.credit ? ', ' + v.credit : '') + ', plays in the Transmission Room' }))
  ];
}

// The frame around every page this script writes: the head, the meter, the menu and the footer.
// Every way off this site opens in a new tab, so the music never stops. Kairo's call, December 31st, 2026.
export const OUT = 'target="_blank" aria-describedby="nt" rel="noopener"';
const SITE_FILE = JSON.parse(readFileSync('data/site.json', 'utf8'));
// My Queen Maki's own links, at the foot of every page. The list is hers, in data/site.json.
export const MAKI_LINKS = '<ul class="maki-links">' + SITE_FILE.makiLinks.map((l) => '<li><a href="' + esc(l.url) + '" ' + OUT + '>' + (/^https:\/\/maki-lisk/.test(l.url) ? '' : '<span class="sr">Maki on </span>') + esc(l.label) + '</a></li>').join('') + '</ul>';

// Everything here is escaped on the way in. What goes in head and main has to be escaped already.
function frame({ url, title, description, type = 'website', image, imageAlt, skip, isFractured, era, mainClass = '', head = [], main }) {
  const here = (path) => (url === absolute(path) ? ' aria-current="page"' : '');
  const font = isFractured ? 'jersey-25-small-400-normal.woff2' : 'poiret-one-small-400-normal.woff2';
  return ['<!doctype html>', '<html lang="en"' + (isFractured ? ' class="fractured"' : '') + '>', '<head>', '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(description) + '">',
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<link rel="canonical" href="' + url + '">', '<link rel="icon" href="/img/ui/rb-tab.png" type="image/png">', '<link rel="apple-touch-icon" href="/img/ui/rb-home.png">',
    '<meta name="theme-color" content="#07040D">',
    '<meta property="og:type" content="' + type + '">',
    '<meta property="og:site_name" content="Reality Bends">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + esc(image) + '">',
    '<meta property="og:image:alt" content="' + esc(imageAlt) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<link rel="preload" href="/fonts/' + font + '" as="font" type="font/woff2" crossorigin>',
    '<link rel="stylesheet" href="/css/site.css">', ...head, '</head>',
    '<body class="song-page"' + (era ? ' data-era="' + esc(era) + '"' : '') + '>',
    '<a class="skip" href="#main">' + skip + '</a>',
    METER,
    '<header class="top">',
    '  <a class="mark" href="/">Reality Bends</a>',
    '  <nav aria-label="Menu">',
    '    <a class="play" href="/game"' + here('/game') + '>Play the game</a>',
    '    <a href="/#worlds">Worlds</a>',
    '    <a href="/#every-song" data-way>Find</a>',
    '    <a href="/#side-quests">Singles</a>',
    '    <a href="/achievements"' + here('/achievements') + '>Achievements</a>',
    '    <a href="/#manifesto">Manifesto</a>',
    '    <a href="/#co-op">Co-op</a>',
    '    <a href="/#journal">Journal</a>',
    '    <a href="/#party">Join</a>',
    '  </nav>',
    '</header>',
    '<main id="main" class="wrap' + mainClass + '">',
    ...main,
    '</main>',
    '<footer class="foot">', '  <div class="wrap">',
    '    <p class="fine tally" id="tally" hidden><b id="tally-n"></b> total reach / <span id="tally-more"></span></p>',
    '    <p class="fine">Kairo Sol / Player One / Reality Bends. <a href="/stats">Signal log</a></p>',
    '    <p class="made">Built by Reality Bends and Glass Finch Studios. Visit <a href="https://maki-lisk.vercel.app/?from=realitybends" ' + OUT + '>my Queen Maki at maki-lisk.vercel.app</a>.</p>',
    '    ' + MAKI_LINKS,
    '  </div>', '</footer>',
    '<p class="sr" id="nt" hidden>Opens in a new tab.</p>', WAY,
    '<script src="/js/song.js" defer></script>', '<script type="module" src="/js/tally.js"></script>', '</body>', '</html>', ''].join('\n');
}

// A page that is not a song: a title, a line from Player One, and whatever goes inside.
const shell = (g, picture, inside) => frame({
  url: SITE + g.slug, title: g.title + ' / Reality Bends', description: g.description,
  image: SITE + picture.src, imageAlt: picture.alt, skip: 'Skip to the page', head: g.head || [],
  main: ['  <p class="hud-label">' + esc(g.label) + '</p>', '  <h1 class="song-title">' + esc(g.title) + '</h1>',
    '  <div class="vn small"><div class="vn-box">', '    <p class="vn-name">Player One</p>', ...g.lines.map((l) => '    <p class="vn-text">' + esc(l) + '</p>'), '  </div></div>',
    ...inside, ...shareRow(SITE + g.slug, g.title + ' / Reality Bends')]
});

// The photo pages. One per entry in data/galleries.json: my photography, wild animals, fishing, my work, my adventures, my pets, Kairo and Queen Maki.
const pictures = (photos, isTop) => ['  <ul class="gallery">',
  ...photos.map((f, i) => '    <li><img src="/' + f.src + '" width="' + f.w + '" height="' + f.h + '"' + (isTop && !i ? '' : ' loading="lazy"') + ' alt="' + esc(f.alt) + '"><span>' + esc(f.caption) + (f.place ? '<small>' + esc(f.place) + '</small>' : '') + '</span></li>'),
  '  </ul>'];

// A gallery with `sections` is sorted into them, with a row of links at the top that jump to each one.
const sorted = (g) => ['  <nav class="jump" id="sections" aria-label="Photo sections">',
  ...g.sections.map((s) => '    <a href="#' + s.id + '">' + esc(s.title) + ' <span>' + g.photos.filter((f) => f.section === s.id).length + '</span></a>'),
  '  </nav>',
  ...g.sections.flatMap((s, i) => ['  <section aria-labelledby="' + s.id + '">', '  <h2 id="' + s.id + '">' + esc(s.title) + '</h2>', '  <p>' + esc(s.line) + '</p>',
    ...pictures(g.photos.filter((f) => f.section === s.id), !i),
    '  <p class="jump"><a href="#sections">Back to the sections</a></p>', '  </section>'])];

// Short sections of words, each with a title, a description and, if it leads somewhere, one link.
// `story` sits above the photos, `about` under them. Both are optional.
const blurbs = (list = []) => list.flatMap((a) => ['  <h2>' + esc(a.title) + '</h2>', ...a.text.map((t) => '  <p>' + esc(t) + '</p>'), ...(a.link ? ['  <p><a class="btn lime" href="' + a.link[1] + '" ' + OUT + '>' + esc(a.link[0]) + '</a></p>'] : [])]);

export const gallery = (g) => shell(g, g.photos[0], [...blurbs(g.story), ...(g.sections ? sorted(g) : pictures(g.photos, true)), ...blurbs(g.about),
  '  <p class="start-row">' + (g.more ? '<a class="btn start" href="' + g.more[1] + '">' + esc(g.more[0]) + '</a> ' : '') + '<a class="btn" href="/#journal">Back to the journal</a></p>']);

// What a wrong address gets. Vercel serves 404.html by itself and still answers 404.
export const lostPage = () => shell({ slug: '404', title: 'Wrong Door', label: 'Signal lost',
  description: 'There is nothing at this address in the world of Reality Bends. The music is one tap away.',
  lines: ['You tried a door that is not on any of my maps. I respect that.', 'Whatever was here moved, or it never happened. The music is back this way.'] },
{ src: 'img/og.jpg', alt: 'Poster art for The First Reality by Reality Bends.' },
['  <span class="beast" aria-hidden="true"></span>', '  <p class="start-row"><a class="btn start" href="/#worlds">Back to the music</a> <a class="btn" href="/#every-song" data-way>Find a song</a></p>'])
  // A wrong address is not a page to list in a search engine or to send to a friend.
  .replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">').replace(/\s*<section id="share"[\s\S]*?<\/section>/, '');

// The achievements page. js/hunt.js fills the list from the visitor's own save: ??? until one is earned.
export const achievementsPage = () => shell({ slug: 'achievements', title: 'Achievements', label: 'Save file',
  description: 'The achievements hidden in the world of Reality Bends. Listen, look around, open songs, and see what you find.',
  lines: ['Twenty-five of these. I am not telling you what they are. Listen, tap things, pick locks, play the game. When you earn one, it tells you what you did and what it opened.'] },
{ src: 'img/og.jpg', alt: 'Poster art for The First Reality by Reality Bends.' },
['  <section class="panel hunt" aria-labelledby="a-rank">', '    <h2 id="a-rank">Level 1</h2>', '    <p id="a-xp"></p>', '    <p id="a-count" role="status">Loading your save.</p>', '  </section>',
  '  <ul id="badges" class="badges"></ul>', '  <noscript><p class="note">Achievements need JavaScript. The music does not.</p></noscript>',
  '  <p class="start-row"><a class="btn start" href="/#hunt">Go hunting</a></p>']);

// Page 17, torn into pieces that are hidden on the songs it is about. js/hunt.js writes in the ones this visitor has found.
export const tornPage = (pieces) => shell({ slug: 'page-17', title: 'Page 17', label: 'Torn out',
  description: 'A page torn out of The Fractured Carnival by Reality Bends. Find the pieces and it puts itself back together.',
  lines: ['Somebody tore a page out of my Carnival and hid the pieces on the songs it was about. Find one and it lands here. Find them all and the page puts itself back together.'] },
{ src: 'img/og.jpg', alt: 'Poster art for The First Reality by Reality Bends.' },
['  <p id="torn-n" class="note" role="status">Looking for your pieces.</p>',
  '  <ol id="torn" class="torn">', ...Array.from({ length: pieces }, () => '    <li></li>'), '  </ol>', '  <p id="torn-end" class="torn-end" hidden></p>',
  '  <noscript><p class="note">Page 17 needs JavaScript. The music does not.</p></noscript>',
  '  <p class="start-row"><a class="btn start" href="/album/fractured-carnival">Back to the Carnival</a></p>']);

// The game. js/game.js fills in everything that moves; the words are in data/game.json.
const gamePage = (game, things) => shell({ slug: 'game', title: game.title, label: 'Playable', head: ['<script type="module" src="/js/game.js"></script>'],
  description: 'A handheld game by Reality Bends. Walk through nine realities, fight the other versions of yourself, and work out what it is about.',
  lines: ['I made you a game out of my paintings and my songs. Nine realities, nine bosses, and every last one of them has a problem with you.'] },
{ src: 'img/og.jpg', alt: 'Poster art for The First Reality by Reality Bends.' },
['  <section id="gb" class="gb" aria-label="The game">',
  '    <div class="gb-top"><p id="gb-place" class="hud-label">Player One</p><span class="gb-keys"><button type="button" id="gb-start" class="gb-chip" aria-expanded="false" aria-controls="gb-menu" hidden>Start</button> <button type="button" id="gb-switch" class="gb-chip" hidden>Switch</button> <button type="button" id="gb-sound" class="gb-chip" aria-pressed="false">Sound</button></span></div>',
  '    <div class="gb-glass">', '      <canvas id="gb-screen" width="240" height="208" tabindex="0" role="img" aria-label="The game screen. Walk with the arrow keys, or use the list of things to go to under the controls."></canvas>',
  '      <p id="gb-saga" class="gb-saga" aria-hidden="true" hidden></p>', '      <p id="gb-near" class="gb-near" aria-hidden="true" hidden></p>', '      <p id="gb-title" class="gb-title" aria-hidden="true">' + esc(game.title) + '</p>',
  '      <div id="gb-bars" class="gb-bars" hidden>',
  '        <p><span id="gb-foe"></span> <b id="gb-foe-n"></b><progress id="gb-foe-hp" aria-labelledby="gb-foe"></progress></p>',
  '        <p><span id="gb-me">You</span> <b id="gb-my-n"></b><progress id="gb-my-hp" aria-labelledby="gb-me"></progress></p>', '      </div>', '    </div>',
  '    <div class="gb-box">', '      <p id="gb-who" class="gb-who">Player One</p>', '      <p id="gb-text" role="status">Loading.</p>', '      <p id="gb-wheel" class="fine"></p>', '      <div id="gb-acts" class="gb-acts"></div>', '    </div>', 
  '    <div id="gb-menu" class="gb-menu" role="group" aria-label="Start menu" hidden>',
  '      <div id="gb-tabs" class="gb-tabs" role="tablist" aria-label="Start menu">' + things.menu.tabs.map((name) => '<button type="button" class="gb-chip" role="tab" id="gb-tab-' + name.toLowerCase() + '" aria-controls="gb-pane" aria-selected="false">' + esc(name) + '</button>').join('') + '</div>',
  '      <div id="gb-pane" class="gb-pane" role="tabpanel" tabindex="0"></div>', '      <p id="gb-told" role="status"></p>', '      <p class="start-row"><button type="button" class="btn" id="gb-shut">Back to the game</button></p>', '    </div>',
  '    <div class="gb-pad" id="gb-pad" role="group" aria-label="Walk">', ...[['up', 'Up'], ['left', 'Left'], ['right', 'Right'], ['down', 'Down']].map(([way, name]) => '      <button type="button" class="gb-' + way + '" data-way-to="' + way + '" aria-label="' + name + '"></button>'), '    </div>', '    <div id="gb-note"></div>',
  '    <p id="gb-stats" class="fine"></p>',
  '    <details class="index"><summary>Where can I go?</summary><ul id="gb-go" class="gb-go"></ul></details>',
  '    <details class="index" id="gb-board"><summary>The scoreboard</summary>', '      <p id="gb-empty">Nobody is up here yet. Go first.</p>', '      <ol id="gb-top" class="gb-top-runs"></ol>', '      <p id="gb-rank" role="status"></p>',
  '      <p class="start-row"><button type="button" class="btn" id="gb-sign-go">Put my name up</button></p>',
  '      <form id="gb-sign" class="gb-sign" hidden>', '        <p>This run is worth <b id="gb-worth">0</b>.</p>',
  '        <label for="gb-name">Your name, up to 24 characters. Make one up.</label>', '        <input id="gb-name" type="text" maxlength="24" autocomplete="nickname" required>',
  '        <fieldset><legend>Pick a face</legend><div id="gb-faces" class="gb-faces"></div></fieldset>',
  '        <p class="gb-own"><span id="gb-picked"></span> <label for="gb-file">Or turn your own picture into pixels</label> <input id="gb-file" type="file" accept="image/*"></p>',
  '        <p id="gb-public" class="fine" hidden>The name, the face and the score go on the board for everybody to see, so make the name up.</p>', '        <p class="start-row"><button type="submit" class="btn start">Put it up</button> <button type="button" class="btn" id="gb-not-now">Not now</button></p>', '        <p id="gb-said" role="status"></p>', '      </form>',
  '      <p class="fine" id="gb-whose"></p>', '    </details>',
  '    <p id="gb-card-go" class="start-row" hidden><button type="button" class="btn">Make my card</button></p>', '    <div id="gb-card" class="gb-cardbox"></div>',
  '    <p class="fine">Playing: <a id="gb-song" href="/#worlds">nothing yet</a></p>', '    <audio id="gb-audio" loop preload="none"></audio>', '  </section>',
  '  <noscript><p class="note">The game needs JavaScript. The music does not.</p></noscript>',
  '  <p class="fine">Your game is saved in this browser and nowhere else.</p>']);

// Where a song on this site links to another one.
const linkTo = (s, title) => '/' + s.slugOf[key(title)];

// Every other version of a song. This is the Glitch switch of a song page, so it sits right under the player.
// data-src lets js/song.js change the sound inside the tap. Without it, the button is a plain link to the other page.
function glitchRow(s) {
  const aSide = s.fractured && key(s.versionOf || s.twin);
  const others = s.versions || (s.twin && s.slugOf[key(s.twin)] ? [s.twin] : []);
  if (!others.length) return [];
  return ['      <p class="start-row glitch-row">',
    ...others.map((t) => '        <a class="btn glitch-link" href="' + linkTo(s, t) + '"' + (s.fileOf[key(t)] ? ' data-src="' + s.fileOf[key(t)] + '"' : '') + '>' + (key(t) === aSide ? 'Back to the A-side: ' : 'Glitch: ') + esc(t) + '</a>'),
    '      </p>'];
}

// Drawn icons for the two sets of links: where a visitor can send the page, and where Kairo is. None is a company's logo.
export const ICONS = JSON.parse(readFileSync(new URL('../data/icons.json', import.meta.url), 'utf8'));
export const ico = (n) => '<svg class="ico" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">' + ICONS[n] + '</svg>';
export function shareMenu(url, title) {
  const share = encodeURIComponent(url), say = encodeURIComponent(title);
  const to = [['X', 'https://twitter.com/intent/tweet?url=' + share + '&amp;text=' + say], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + share],
    ['Threads', 'https://www.threads.net/intent/post?text=' + say + '%20' + share], ['Bluesky', 'https://bsky.app/intent/compose?text=' + say + '%20' + share],
    ['Reddit', 'https://www.reddit.com/submit?url=' + share + '&amp;title=' + say], ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + share],
    ['Pinterest', 'https://www.pinterest.com/pin/create/button/?url=' + share + '&amp;description=' + say], ['Tumblr', 'https://www.tumblr.com/widgets/share/tool?canonicalUrl=' + share + '&amp;title=' + say],
    ['WhatsApp', 'https://wa.me/?text=' + say + '%20' + share], ['Telegram', 'https://t.me/share/url?url=' + share + '&amp;text=' + say],
    ['Email', 'mailto:?subject=' + say + '&amp;body=' + share], ['Text message', 'sms:?&amp;body=' + say + '%20' + share]];
  // One button. A phone opens its own share sheet; anywhere else, and with the script missing, the button folds out this menu of plain links.
  return ['<details class="share-menu" id="share-menu" data-url="' + url + '" data-title="' + esc(title) + '">',
    '      <summary class="chip" aria-label="Share" title="Share">' + ico('share') + '</summary>',
    '      <div class="share-panel">',
    '        <p class="share-link"><span id="share-url">' + url.replace(/^https:\/\//, '') + '</span></p>',
    '        <ul class="share-to">',
    '          <li><button type="button" id="copy" data-url="' + url + '">' + ico('copy') + '<span>Copy link</span></button></li>',
    ...to.map(([name, href]) => '          <li><a href="' + href + '" ' + (href.startsWith('http') ? OUT : 'rel="noopener"') + ' aria-label="Share: ' + name + '">' + ico(name) + '<span>' + name + '</span></a></li>'),
    '        </ul>',
    '        <p class="note" id="copy-note" role="status"></p>',
    '      </div>',
    '    </details>'];
}
// The share button at the foot of a song or album page. The home page puts the same button at the end of the Find me row.
export function shareRow(url, title, cls = 'song-part') {
  const [first, ...rest] = shareMenu(url, title);
  return ['  <section id="share" class="' + cls + ' share-host" aria-labelledby="share-h">', '    <p class="hud-label">Pass it on</p>', '    <h2 id="share-h">Send it to someone</h2>',
    '    ' + first, ...rest, '  </section>'];
}

const STORE = SITE_FILE.storeUrl + '/products/';
const forSale = (m, from) => ({ name: m.name, href: STORE + m.handle, alt: m.alt, from });
const disc = (w, from) => ({ name: w.title + ' CD', href: w.cd, alt: 'The front cover of the ' + w.title + ' CD.', from });
// What the store has for this song: its own things first, then its album's, then the CD. A single with nothing of its own gets no section.
export function merchFor(s, merch) {
  const worlds = s.on.map((o) => o.world), ids = worlds.map((w) => w.id);
  return [
    ...merch.filter((m) => (m.songs || []).includes(s.slug)).map((m) => forSale(m, s.title)),
    ...merch.filter((m) => ids.includes(m.world)).map((m) => forSale(m, worlds.find((w) => w.id === m.world).title)),
    ...(s.part ? [] : worlds.filter((w) => w.cd).map((w) => disc(w, 'The whole album')))
  ];
}

// The picture is a copy of the store's own, kept in img/merch under the product's name. The store shoots on white; the page tints that.
const shot = (m) => { const f = m.href.split('/').pop(); return '<span class="shot' + (f.endsWith('-cd') ? ' cd' : '') + '"><img src="/img/merch/' + f + '.webp" width="480" height="480" loading="lazy" alt="' + esc(m.alt) + '"></span>'; };
function merchRow(items) {
  if (!items.length) return [];
  return ['  <section class="song-part" aria-labelledby="wear-h">', '    <h2 id="wear-h">Wear your reality</h2>', '    <ul class="slots">',
    ...items.map((m) => '      <li class="slot"><b><a href="' + esc(m.href) + '" ' + OUT + '>' + esc(m.name) + '</a></b><i>' + esc(m.from) + '</i>' + shot(m) + '<span class="where" aria-hidden="true">See it in the store</span></li>'),
    '    </ul>', '  </section>'];
}

// An album's own page. It sits under /album/ because some albums share a name with a song, and the song has the short link.
const LONG_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export function albumPage(w, tracks, merch) {
  const url = absolute(albumLink(w)), title = w.title + ' by Reality Bends', big = w.cover.replace('00001e02', '0000b273');
  const ld = { '@context': 'https://schema.org', '@type': 'MusicAlbum', name: w.title, url, image: big, ...(w.released ? { datePublished: w.released } : {}), numTracks: tracks.length,
    byArtist: { '@type': 'MusicGroup', name: 'Reality Bends', url: SITE },
    track: tracks.map((s) => ({ '@type': 'MusicRecording', name: s.title, url: SITE + s.slug })), sameAs: [w.spotify, w.apple].filter(Boolean) };
  // Things made for the album first, then for one of its songs, then the CD.
  const goods = [...merch.filter((m) => m.world === w.id).map((m) => forSale(m, w.title)),
    ...tracks.flatMap((s) => merch.filter((m) => (m.songs || []).includes(s.slug)).map((m) => forSale(m, s.title))),
    ...(w.cd ? [disc(w, 'All ' + tracks.filter((s) => !s.part).length + ' songs')] : [])];
  return frame({
    url, title, description: title + ' (Kairo Sol). ' + w.tagline + ' Play all ' + tracks.length + ' songs from the first to the last.', type: 'music.album',
    image: big, imageAlt: 'Cover art for ' + title + '.', skip: 'Skip to the album', era: w.era, mainClass: ' album album-' + w.id,
    head: ['<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>', '<script type="module" src="/js/album.js"></script>'],
    main: ['  <div class="album-stage">', '    <div class="valance"></div>', '    <div class="song-top">',
      '      <figure class="plate song-cover"><img src="' + esc(big) + '" width="640" height="640" alt="Cover art for ' + esc(w.title) + '."></figure>',
      '      <div class="song-head">', ...(w.saga ? ['        <p class="hud-label">' + esc(w.saga) + '</p>'] : []),
      '        <h1 class="song-title">' + esc(w.title) + '</h1>', '        <p class="song-by">' + esc(w.tagline) + '</p>',
      '        <p class="note">' + w.type + ' / ' + tracks.length + ' songs' + (w.released ? ' / ' + LONG_DATE.format(new Date(w.released)) : '') + '</p>',
      '        <p class="start-row"><button class="btn start" type="button" id="album-play">Play the album</button></p>',
      '        <ul class="links mine">', ...[['Spotify', w.spotify, 'Hear it on Spotify'], ['Apple Music', w.apple, 'Hear it on Apple Music'], ['CD', w.cd, 'Get the CD'], ['Store', w.shop, 'Shop this world'], ['worlds', '/#worlds', 'All worlds']].filter(([, href]) => href)
        .map(([icon, href, name]) => '          <li><a class="chip" href="' + esc(href) + '" ' + (href.startsWith('/') ? '' : OUT + ' ') + 'aria-label="' + name + '" title="' + name + '">' + ico(icon) + '</a></li>'), '        </ul>',
      '      </div>', '    </div>', '  </div>',
      '  <section class="album-bar" aria-label="Album player">', '    <p id="album-now">Up first: ' + esc(tracks[0].title) + '</p>',
      '    <audio id="album-audio" data-id="' + w.id + '" data-album="' + esc(w.title) + '" data-cover="' + esc(big) + '" data-end="That was the whole album." controls controlslist="nodownload" preload="none" src="' + tracks[0].file + '" aria-label="Album player"></audio>',
      '    <p class="note" id="album-note" role="status"></p>', SING, '  </section>',
      '  <section class="song-part prose" aria-labelledby="bio-h">', '    <h2 id="bio-h">About this album</h2>', ...w.bio.map((t) => '    <p>' + esc(t) + '</p>'), '  </section>',
      '  <section class="song-part" aria-labelledby="tracks-h">', '    <h2 id="tracks-h">The songs</h2>', '    <ol class="admits">',
      ...tracks.map((s, i) => '      <li class="admit"><button type="button" class="admit-play" data-src="' + s.file + '" data-slug="' + s.slug + '" aria-pressed="false" aria-label="Play ' + esc(s.title) + '"><span class="admit-n" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span><span class="admit-name"><b>' + esc(s.title) + '</b><span class="admit-facts">' + clock(s.seconds) + (s.fractured ? ' / Fractured' : '') + (s.part ? ' / ' + esc(s.part) : '') + '</span></span><span class="t-plays" data-plays="' + s.slug + '" hidden></span></button><a href="/' + s.slug + '" aria-label="' + esc(s.title) + ': lyrics and more">' + LYRICS + '</a></li>'),
      '    </ol>', '  </section>', ...merchRow(goods), ...shareRow(url, title)]
  });
}

// The song before, the album, and the song after.
const songNav = (s, { world, prev, next }) => {
  const step = (t, rel, word) => (t ? '    <a href="' + linkTo(s, t.title) + '" rel="' + rel + '"><span>' + word + '</span> ' + esc(t.title) + '</a>' : '    <span></span>');
  return ['  <nav class="song-nav" aria-label="More from ' + esc(world.title) + '">', step(prev, 'prev', 'Before'),
    '    <a href="' + albumLink(world) + '"><span>The whole world</span> ' + esc(world.title) + '</a>', step(next, 'next', 'After'), '  </nav>'];
};

export function page(s, notes) {
  const url = SITE + s.slug;
  const from = s.on.length
    ? s.on.map((o) => esc(o.world.title) + ', track ' + o.n).join(' / ')
    : 'Single';
  const credit = notes.meta.credit || 'Reality Bends', vid = videoId(notes.meta.video), nav = s.on[0];
  const title = s.title + ' by ' + credit;
  const has = [notes.lyrics && 'lyrics', notes.story && 'the story behind it', vid && 'the video'].filter(Boolean);
  const desc = title + (notes.meta.credit ? '' : ' (Kairo Sol)') + (nav ? ', from ' + nav.world.title : '') + '. '
    + (has.length ? has.join(', ').replace(/^./, (ch) => ch.toUpperCase()) + ', the artwork' : 'The artwork') + ' and where to hear it.';
  const image = absolute(s.cover || '/img/og.jpg');
  const ld = { '@context': 'https://schema.org', '@type': 'MusicRecording', name: s.title, url, image,
    byArtist: { '@type': 'MusicGroup', name: 'Reality Bends', url: SITE }, creditText: credit,
    ...(nav ? { inAlbum: { '@type': 'MusicAlbum', name: nav.world.title, url: nav.world.spotify || absolute(albumLink(nav.world)) } } : {}),
    ...(notes.lyrics ? { recordingOf: { '@type': 'MusicComposition', name: s.title, lyrics: { '@type': 'CreativeWork', text: notes.lyrics } } } : {}),
    sameAs: [s.spotify, s.apple].filter(Boolean) };
  const L = [];
  L.push(
    '  <div class="song-top">',
    '    <figure class="plate song-cover">',
    s.cover
      ? '      <img src="' + esc(s.cover) + '" width="300" height="300" alt="Cover art for ' + esc(s.title) + '.">'
      : '      <img src="/img/og.jpg" width="1200" height="630" alt="Poster art for The First Reality by Reality Bends.">',
    // A piece of Page 17, on the song it is hidden on. js/hunt.js shows it until it is picked up.
    ...(s.scrap ? ['      <button type="button" class="scrap" id="scrap" aria-label="A torn piece of paper" hidden></button>'] : []),
    '    </figure>',
    '    <div class="song-head">',
    '      <p class="hud-label">' + (s.fractured ? 'Fractured / ' : '') + from + '</p>',
    '      <h1 class="song-title">' + esc(s.title) + '</h1>',
    '      <p class="song-by">' + esc(credit) + '</p>',
    '      <p class="note plays" data-plays="' + s.slug + '" hidden></p>');
  if (s.file || s.preview) L.push('      <audio class="song-audio" controls controlslist="nodownload" preload="none" src="' + esc(s.file || s.preview) + '" aria-label="' + (s.file ? 'Play ' : 'Preview of ') + esc(s.title) + '"></audio>');
  L.push(...glitchRow(s));
  // The words sit under the player, in a box that scrolls, so the player stays in reach. Kairo's call, December 28th, 2026.
  if (notes.lyrics) L.push('      <h2 class="lyrics-h" id="lyrics-h">Lyrics</h2>', '      <div class="lyrics" id="lyrics" role="region" aria-labelledby="lyrics-h" tabindex="0">', sheet(s.slug, notes.lyrics), '      </div>');
  const [store, href] = s.spotify ? ['Spotify', s.spotify] : ['Apple Music', s.apple];
  if (href) L.push('      <p class="start-row">', '        <a class="btn start" href="' + esc(href) + '" ' + OUT + '>Hear it on ' + store + '</a>', '      </p>');
  if (s.file && s.lock) L.push(...lockOn(s));
  L.push('    </div>', '  </div>');
  if (vid) L.push('  <section class="song-part" aria-labelledby="video-h">', '    <h2 id="video-h">The video</h2>',
    '    <div class="video" data-yt="' + vid + '" data-title="' + esc(s.title) + '">',
    '      <a class="btn" href="https://youtu.be/' + vid + '" ' + OUT + '>Play the video</a>', '    </div>',
    ...(s.videoNote ? ['    <div class="video-words" role="region" aria-label="About the video" tabindex="0">', paras(s.videoNote), '    </div>'] : []), '  </section>');
  if (notes.story) L.push('  <section class="song-part prose" aria-labelledby="story-h">', '    <h2 id="story-h">Behind the music</h2>', paras(notes.story), '  </section>');
  L.push('  <section class="song-part" aria-labelledby="find-h">', '    <h2 id="find-h">Where to hear it</h2>', '    <ul class="links">');
  if (s.spotify) L.push('      <li><a href="' + esc(s.spotify) + '" ' + OUT + '>Spotify</a></li>');
  if (s.apple) L.push('      <li><a href="' + esc(s.apple) + '" ' + OUT + '>Apple Music</a></li>');
  L.push(...Object.entries(SOCIAL).map(([name, href]) => '      <li><a href="' + href + '" ' + OUT + '>' + name + '</a></li>'),
    '    </ul>', '  </section>', ...merchRow(s.merch), ...shareRow(url, title));
  if (nav) L.push(...songNav(s, nav));
  return frame({
    url, title, description: desc, type: 'music.song', image, imageAlt: 'Cover art for ' + s.title + ' by ' + credit + '.',
    skip: 'Skip to the song', isFractured: s.fractured, era: s.era, mainClass: ' song',
    head: ['<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>'],
    main: L
  });
}

function withVideo(notes, id) {
  if (id && !videoId(notes.meta.video)) notes.meta.video = 'https://youtu.be/' + id;
  return notes;
}

// The signal log at /stats. It holds no number of its own: js/stats.js draws every one from data/stats.json.
const STAT_LISTS = [['st-everywhere', 'Where the songs got played'], ['st-plays', 'Most played here'], ['st-days', 'Day by day'], ['st-pages', 'Pages that got opened'], ['st-places', 'Where in the world'], ['st-roads', 'How they got here'],
  ['st-sites', 'The websites that sent someone'], ['st-robots', 'Robots that signed the guest book'], ['st-answers', 'What my host answered']];
export const STAT_NOTES = ['A request is one file asked for: a page, a song, a picture or a font. One visit makes many requests, so these are not people.',
  'My host counts robots too. Link checkers and crawlers are most of this.',
  'The country comes from my host\'s own log. This site never sees an address and keeps nothing about you.',
  'The numbers are read once a day. The time of the last reading is at the top.',
  'A play is thirty seconds of a full song heard on this site. Those, the signal and sign-ups are counted live, as numbers and nothing else.',
  'Plays anywhere else are the number that service showed on the day it was read. YouTube, TikTok, Instagram and Facebook count views, and the last two are reels only. A service that is not on the list has not been read yet, so the real number is bigger.'];
export const statsPage = () => shell({ slug: 'stats', title: 'How Far It Got', label: 'Signal log',
  description: 'How far the Reality Bends signal has travelled: requests by day, page, country and road, counted by the host with no trackers and nothing kept about a visitor.',
  lines: ['I count requests, not people. No cookies, no trackers, nothing kept about you.', 'These are the numbers my host hands me, robots and all.'],
  head: ['<script type="module" src="/js/stats.js"></script>'] },
{ src: 'img/og.jpg', alt: 'Poster art for The First Reality by Reality Bends.' },
['  <p id="st-read" class="note" role="status">Loading the numbers.</p>',
  '  <section class="panel" aria-labelledby="st-all">', '    <h2 id="st-all">All of it</h2>', '    <dl id="st-totals" class="st-tiles"></dl>', '    <p id="st-fold" class="note"></p>', '  </section>',
  '  <section class="panel" id="st-game" aria-labelledby="st-game-h" hidden>', '    <h2 id="st-game-h">The game</h2>', '    <dl id="st-game-totals" class="st-tiles"></dl>', '    <p class="note">A player is a browser that had never opened the game before. Minutes only count while somebody is playing. Nothing about who is kept.</p>', '  </section>',
  ...STAT_LISTS.flatMap(([id, title]) => ['  <section aria-labelledby="' + id + '-h">', '    <h2 id="' + id + '-h">' + esc(title) + '</h2>', '    <ol id="' + id + '" class="st-bars"></ol>', '  </section>']),
  '  <section aria-labelledby="st-notes-h">', '    <h2 id="st-notes-h">Notes</h2>', '    <ol class="st-notes">', ...STAT_NOTES.map((n) => '      <li>' + esc(n) + '</li>'), '    </ol>', '  </section>',
  '  <noscript><p class="note">The numbers need JavaScript. The music does not.</p></noscript>',
  '  <p class="start-row"><a class="btn start" href="/#worlds">Back to the music</a></p>']);

// The road so far, at /timeline. His own years are in data/timeline.json; every album with a release date comes from the catalog.
// Drawn as a spiral that has no last ring, then written out under it as a plain list. Each stop on the spiral jumps to its line.
export const stops = (own, albums) => [...own, ...albums.filter((w) => w.released).sort((a, b) => (a.released < b.released ? -1 : 1)).map((w) => ({
  id: 'w-' + w.id, when: LONG_DATE.format(new Date(w.released)), title: w.title, line: w.type + ', ' + w.tracks.length + ' songs.', cover: w.cover, link: albumLink(w), go: 'Go inside ' + w.title }))];
function spiral(list) {
  const turn = 2 * Math.PI, grow = 62 / turn, first = 3.3, last = 15.4, at = [];
  const spot = (a) => [180 + grow * a * Math.cos(a), 180 + grow * a * Math.sin(a)].map((n) => n.toFixed(1));
  // Even steps along the line, so no two stops touch.
  const long = (a) => a * a, step = (long(last) - long(first)) / (list.length - 1);
  list.forEach((s, i) => at.push(spot(Math.sqrt(long(first) + step * i))));
  const line = Array.from({ length: 180 }, (_, i) => spot(i * (17.2 / 179)).join(' ')).join('L');
  return ['  <nav class="spiral" aria-label="The road, as a spiral">', '    <svg viewBox="0 0 360 360" role="presentation">', '      <path d="M' + line + '"/>',
    ...list.map((s, i) => { const [x, y] = at[i], pic = s.photos ? '/' + s.photos[0].src : s.cover;
      return '      <a href="#' + s.id + '" aria-label="' + esc(s.when + ': ' + s.title) + '"><clipPath id="c-' + s.id + '"><circle cx="' + x + '" cy="' + y + '" r="22"/></clipPath><circle cx="' + x + '" cy="' + y + '" r="25"/>'
        + (pic ? '<image href="' + esc(pic) + '" x="' + (x - 23).toFixed(1) + '" y="' + (y - 23).toFixed(1) + '" width="46" height="46" preserveAspectRatio="xMidYMid slice" clip-path="url(#c-' + s.id + ')"/>' : '<text x="' + x + '" y="' + y + '">' + (i + 1) + '</text>') + '</a>'; }),
    '    </svg>', '  </nav>'];
}
export function timelinePage(own, albums) {
  const list = stops(own, albums);
  return shell({ slug: 'timeline', title: 'The Road So Far', label: 'Timeline',
    description: 'How Kairo Sol got here: horses, ladders, storms, the first song, and every Reality Bends album on the day it opened.',
    lines: ['It does not go in a line. It goes around, and every time around is bigger.', 'Tap a stop on the spiral, or read it straight down.'] },
  { src: own.find((s) => s.photos).photos[0].src, alt: own.find((s) => s.photos).photos[0].alt },
  [...spiral(list), '  <ol class="road">',
    ...list.flatMap((s) => ['    <li id="' + s.id + '">', '      <p class="hud-label">' + esc(s.when) + '</p>', '      <h2>' + esc(s.title) + '</h2>', '      <p>' + esc(s.line) + '</p>',
      ...(s.photos ? ['      <div class="road-shots">', ...s.photos.map((x) => '        <img src="/' + esc(x.src) + '" width="' + x.w + '" height="' + x.h + '" loading="lazy" alt="' + esc(x.alt) + '">'), '      </div>'] : []),
      ...(s.link ? ['      <p><a class="btn" href="' + s.link + '">' + esc(s.go) + '</a></p>'] : []), '    </li>']),
    '  </ol>', '  <p class="start-row"><a class="btn start" href="/#journal">Back to the journal</a></p>']);
}

// The House of Mirrors, at /mirrors: the drag mirror, a map of what the songs keep circling, every pair, and the character sheet.
// The themes and their worlds are Kairo's, in data/themes.json. Every light, line and count is worked out from the catalog.
const BOX = 400, MID = BOX / 2, RING = 130, ORBIT = 39;
const around = (x, y, r, i, n) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [x + r * Math.cos(a), y + r * Math.sin(a)].map((v) => Number(v.toFixed(1))); };
// Every A-side with the Fractured song that looks back at it.
const mirrored = (list) => list.filter((s) => s.fractured && (s.versionOf || s.twin)).map((b) => [list.find((s) => s.slug === b.slugOf[key(b.versionOf || b.twin)]), b]).filter(([a]) => a);
function themeMap(worlds, songsOf, pairs) {
  const center = worlds.map((_, i) => around(MID, MID, RING, i, worlds.length)), spot = {};
  const lights = worlds.flatMap((w, i) => songsOf(w).map((s, j, all) => {
    const [x, y] = around(...center[i], ORBIT, j, all.length);
    (spot[s.slug] ??= []).push([x, y]);
    return '      <circle class="light" data-world="' + w.id + '" data-slug="' + s.slug + '" cx="' + x + '" cy="' + y + '" r="5.5" fill="' + w.era + '"><title>' + esc(s.title) + '</title></circle>';
  }));
  const twins = pairs.filter(([a, b]) => spot[a.slug] && spot[b.slug]).map(([a, b]) => '      <path class="twin" d="M' + spot[a.slug][0].join(' ') + 'Q' + MID + ' ' + MID + ' ' + spot[b.slug][0].join(' ') + '"/>');
  return ['    <svg id="theme-map" class="theme-map" viewBox="20 20 ' + (BOX - 40) + ' ' + (BOX - 40) + '" aria-hidden="true" focusable="false">', ...twins,
    ...worlds.flatMap((w, i) => { const [x, y] = center[i], at = '" cx="' + x + '" cy="' + y + '" r="';
      return ['      <line data-world="' + w.id + '" x1="' + MID + '" y1="' + MID + '" x2="' + x + '" y2="' + y + '" stroke="' + w.era + '"/>',
        '      <g class="star" data-world="' + w.id + '"><clipPath id="m-' + w.id + '"><circle cx="' + x + '" cy="' + y + '" r="25"/></clipPath><circle class="orbit' + at + ORBIT + '" stroke="' + w.era + '"/><image href="' + esc(w.cover) + '" x="' + (x - 25).toFixed(1) + '" y="' + (y - 25).toFixed(1) + '" width="50" height="50" clip-path="url(#m-' + w.id + ')"/><circle class="rim' + at + '25" stroke="' + w.era + '"/></g>']; }),
    '      <circle class="heart" cx="' + MID + '" cy="' + MID + '" r="9"/>', ...lights, '    </svg>'];
}
export function mirrorsPage(themes, c, list, films) {
  // A world with no store release has no date, so it stands after the ones that do.
  const worlds = c.worlds.slice().sort((a, b) => (a.released || '~').localeCompare(b.released || '~'));
  const songsOf = (w) => w.tracks.map((t) => list.find((s) => key(s.title) === key(t.title))).filter((s) => s.file);
  const pairs = mirrored(list), onMap = worlds.flatMap((w) => songsOf(w).map((s) => [w, s]));
  const side = (s, cls) => '<a class="' + cls + '" href="/' + s.slug + '"><img src="' + esc(s.cover) + '" width="64" height="64" loading="lazy" alt=""><b>' + esc(s.title) + '</b></a>';
  return shell({ slug: 'mirrors', title: 'The House of Mirrors', label: 'Every reflection',
    description: 'Drag the mirror between Kairo Sol and Player One, light up the themes behind every Reality Bends album, and see every song face its Fractured twin.',
    lines: ['Everything I make is looking back at something else I made.', 'Drag the glass. Light a theme. Tap a song and it plays.'],
    head: ['<script type="module" src="/js/album.js"></script>', '<script type="module" src="/js/mirrors.js"></script>'] },
  { src: 'img/art/player-one-signal.webp', alt: 'Player One holding out a glowing hand.' },
  ['  <section aria-labelledby="glass-h">', '    <h2 id="glass-h">Which one is me?</h2>', '    <div class="mirror">',
    '      <img src="/img/art/player-one-signal.webp" width="900" height="1200" alt="Player One: a painted man in a black leather coat marked RB, holding out a glowing hand under a violet galaxy.">',
    '      <img class="mirror-me" src="/img/kairo/paint-selfie.webp" width="640" height="852" alt="Kairo Sol smiling in a backwards cap and a paint-spattered hoodie.">',
    '      <input type="range" id="mirror-at" min="0" max="100" value="50" aria-label="The mirror, from Player One to Kairo">', '    </div>',
    '    <p class="note">Left of the glass is Kairo Sol in a paint-spattered hoodie. Right of it is Player One. Drag it, or use the arrow keys.</p>', '  </section>',
    '  <section aria-labelledby="map-h">', '    <h2 id="map-h">What I keep circling</h2>', '    <p id="theme-said" role="status">Every light is a song on an album. Every thread is a song and its twin.</p>',
    '    <div class="themes" role="group" aria-label="Themes">', ...themes.map((t) => '      <button type="button" aria-pressed="false" data-worlds="' + t.worlds.join(' ') + '">' + esc(t.name) + '</button>'), '    </div>',
    ...themeMap(worlds, songsOf, pairs),
    '    <section class="album-bar" aria-label="Player">', '      <p id="album-now">Up first: ' + esc(onMap[0][1].title) + '</p>',
    '      <audio id="album-audio" data-end="That was every light on the map." controls controlslist="nodownload" preload="none" src="' + onMap[0][1].file + '" aria-label="Player"></audio>',
    '      <p class="note" id="album-note" role="status"></p>', SING, '      <p class="start-row"><button class="btn start" type="button" id="album-play">Play the whole map</button></p>', '    </section>',
    '    <details class="map-list">', '      <summary class="btn">The map as a list</summary>', '      <ul>', ...themes.map((t) => '        <li><b>' + esc(t.name) + ':</b> ' + t.worlds.map((id) => { const w = worlds.find((x) => x.id === id); return '<a href="' + albumLink(w) + '">' + esc(w.title) + '</a>'; }).join(', ') + '</li>'), '      </ul>', '      <ol class="admits">',
    ...onMap.map(([w, s], i) => '        <li class="admit" data-world="' + w.id + '"><button type="button" class="admit-play" data-src="' + s.file + '" data-slug="' + s.slug + '" data-album="' + esc(w.title) + '" data-cover="' + esc(w.cover) + '" aria-pressed="false" aria-label="Play ' + esc(s.title) + '"><span class="admit-n" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span><span class="admit-name"><b>' + esc(s.title) + '</b><span class="admit-facts">' + esc(w.title) + '</span></span></button></li>'),
    '      </ol>', '    </details>', '  </section>',
    '  <section aria-labelledby="pairs-h">', '    <h2 id="pairs-h">Every song that looks back</h2>', '    <p>The A-side is on the left. What came back is on the right.</p>', '    <ul class="facing">',
    ...pairs.map(([a, b]) => '      <li>' + side(a, 'facing-a') + side(b, 'facing-b') + '</li>'), '    </ul>', '  </section>',
    '  <section aria-labelledby="sheet-h">', '    <h2 id="sheet-h">The character sheet</h2>', '    <h3>Me</h3>', '    <dl class="st-tiles">',
    ...[['Worlds', worlds.length], ['Songs', list.length], ['Singles', c.singles.length], ['Mirrored pairs', pairs.length], ['Music videos', films], ['Themes', themes.length]].map(([name, n]) => '      <div><dt>' + name + '</dt><dd>' + n + '</dd></div>'), '    </dl>',
    '    <h3>You</h3>', '    <ol id="sheet-you" class="st-bars"><li class="st-none">Loading your save.</li></ol>', '    <p class="note">Your numbers live in this browser and nowhere else.</p>', '  </section>',
    '  <p class="start-row"><a class="btn start" href="/#worlds">Back to the worlds</a></p>']);
}

export function sitemap(list, today, art = [], galleries = [], albums = []) {
  const pic = (f) => '<image:image><image:loc>' + SITE + 'img/art/' + f + '</image:loc></image:image>';
  const one = (loc, extra = '') => '  <url><loc>' + loc + '</loc><lastmod>' + today + '</lastmod>' + extra + '</url>';
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    one(SITE, art.map(pic).join('')), ...galleries.map((g) => one(SITE + g.slug)), one(SITE + 'achievements'), one(SITE + 'page-17'), one(SITE + 'game'), one(SITE + 'stats'), one(SITE + 'timeline'), one(SITE + 'mirrors'), ...albums.map((w) => one(absolute(albumLink(w)))), ...list.map((s) => one(SITE + s.slug)), '</urlset>', ''].join('\n');
}

const linksDoc = (list) => ['# Short links', '',
  'Every song has a page, and every page has a short link off the main address. The book prints these, so a link is given once and never changed. This file is written by `npm run pages` from `data/links.json`; change that file, not this one.', '',
  'When the site moves to its own domain, the part after the slash stays the same.', '',
  '| Song | Link | Side |', '| --- | --- | --- |',
  ...list.map((s) => '| ' + s.title.replace(/\|/g, '/') + ' | ' + SITE.replace('https://', '') + s.slug + ' | ' + (s.fractured ? 'Fractured' : 'A-side') + ' |'), '',
  '## The rules for a link', '',
  '- One or two telling words from the title, lowercase, joined by a hyphen. Small words (the, of, in, you) are dropped.',
  '- Whatever is in brackets goes on the end: `false-reality-fractured`.',
  '- A new song gets its link the first time `npm run pages` runs after it is added to the catalog. To choose the link yourself, add it to `data/links.json` before running it.',
  '- Never rename or reuse a link once it has been shared. If a title changes, keep the old link and change only the title beside it in `data/links.json`.',
  '- If a song leaves the site, its link is not dropped. It is sent to the closest song, under `redirects` in `vercel.json`: `/observer-fractured` opens `/observed`, `/feels-home-og` opens `/feels-home-0`, and `/destiny-player-1` opens `/destiny-player`.',
  '- Tell Maki before changing a link that already exists, because her book prints them. New links need no one\'s say but Kairo\'s.', ''].join('\n');

// Everything this script writes, as { path: text }, so the checks can compare it with what is on disk.
export function buildAll(read, exists) {
  const c = JSON.parse(read('data/catalog.json'));
  const links = assign(c, exists('data/links.json') ? JSON.parse(read('data/links.json')) : {});
  const list = songs(c, links);
  // Videos are typed once, in data/videos.json. A video line in a song's own notes wins.
  const videos = JSON.parse(read('data/videos.json'));
  // A full song is a file in audio/ named after the song's short link. Nothing else has to be typed.
  const lengths = JSON.parse(read('data/lengths.json'));
  list.forEach((s) => { if (exists('audio/' + s.slug + '.mp3')) { s.file = '/audio/' + s.slug + '.mp3'; s.seconds = lengths[s.slug]; } });
  const fileOf = Object.fromEntries(list.filter((s) => s.file).map((s) => [key(s.title), s.file]));
  list.forEach((s) => { s.fileOf = fileOf; });
  const locks = JSON.parse(read('data/locks.json'));
  list.forEach((s) => { if (locks[s.slug]) { s.lock = locks[s.slug]; s.from = list.find((x) => x.slug === s.lock.from); } });
  const torn = JSON.parse(read('data/secrets.json')).filter((x) => x.on === 'scrap');
  list.forEach((s) => { s.scrap = torn.some((x) => x.song === s.slug); });
  const merch = JSON.parse(read('data/merch.json'));
  list.forEach((s) => { s.merch = merchFor(s, merch); });
  const notesOf = (s) => { const f = 'data/songs/' + s.slug + '.md'; return withVideo(readNotes(exists(f) ? read(f) : ''), videos.songs[s.slug]); };
  list.forEach((s) => { const { credit } = notesOf(s).meta; if (credit) s.credit = credit; });
  const videoNotes = JSON.parse(read('data/video-notes.json'));
  list.forEach((s) => { s.videoNote = videoNotes[videos.songs[s.slug]]; });
  const files = { 'data/links.json': JSON.stringify(links, null, 2) + '\n', 'data/audio.json': JSON.stringify(playlist(list), null, 1) + '\n' };
  list.forEach((s) => { files['s/' + s.slug + '.html'] = page(s, notesOf(s)); });
  const galleries = JSON.parse(read('data/galleries.json'));
  galleries.forEach((g) => { files[g.slug + '.html'] = gallery(g); });
  const albums = c.worlds.filter((w) => w.bio);
  albums.forEach((w) => { files['album/' + w.id + '.html'] = albumPage(w, list.filter((s) => s.on.some((o) => o.world.id === w.id)).sort((a, b) => a.on[0].n - b.on[0].n), merch); });
  files['achievements.html'] = achievementsPage();
  files['page-17.html'] = tornPage(torn.length);
  files['game.html'] = gamePage(JSON.parse(read('data/game.json')), JSON.parse(read('data/game-items.json')));
  files['stats.html'] = statsPage();
  files['timeline.html'] = timelinePage(JSON.parse(read('data/timeline.json')), albums);
  files['mirrors.html'] = mirrorsPage(JSON.parse(read('data/themes.json')), c, list, Object.keys(videos.songs).length + videos.more.length);
  files['404.html'] = lostPage();
  files['docs/LINKS.md'] = linksDoc(list);
  files['data/find.json'] = JSON.stringify(findable(c, list, galleries, videos)) + '\n';
  // The words to every song, without the stage directions in brackets.
  files['data/lines.json'] = JSON.stringify(Object.fromEntries(list.map((s) => [s.slug, notesOf(s).lyrics.split('\n').filter(isSung).join('\n')]).filter(([, text]) => text))) + '\n';
  return { files, list, links, galleries, albums };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const { files, list, galleries, albums } = buildAll((f) => readFileSync(f, 'utf8'), existsSync);
  mkdirSync('s', { recursive: true });
  mkdirSync('album', { recursive: true });
  readdirSync('s').filter((f) => f.endsWith('.html') && !files['s/' + f]).forEach((f) => rmSync('s/' + f));
  Object.entries(files).forEach(([f, text]) => writeFileSync(f, text));
  // The date in the sitemap only moves when the list of pages does.
  const old = existsSync('sitemap.xml') ? readFileSync('sitemap.xml', 'utf8') : '';
  const today = new Date().toISOString().slice(0, 10);
  const kept = (old.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || today;
  const art = readdirSync('img/art').filter((f) => f.endsWith('.webp')).sort();
  if (sitemap(list, kept, art, galleries, albums) !== old) writeFileSync('sitemap.xml', sitemap(list, today, art, galleries, albums));
  console.log(list.length + ' song pages written to s/, links kept in data/links.json');
}
