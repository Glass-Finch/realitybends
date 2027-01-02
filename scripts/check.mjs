import { execSync } from 'node:child_process';
// Pre-merge checks. No dependencies: run with `npm test` or `node scripts/check.mjs`.
// Every check here can fail, and each one guards a rule written down in docs/QA.md.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { build } from './seo.mjs';
import { key as pageKey, small } from '../js/shared.js';
import { buildAll, playlist, RESERVED, STAT_NOTES, videoId } from './pages.mjs';
import { answers, print } from './hunt.mjs';
import { BADGES, REALMS, level, points } from '../js/hunt.js';
import { join, extname } from 'node:path';
import { verdict } from './gate.mjs';
import { lineAt } from '../js/sing.js';
import { aim, steering } from '../js/game-pad.js';
import { nameOf, isFace, ranked, toFace, fit, prints, LONGEST, SIDE } from '../js/game-board.js';
import { gameTotals } from '../js/game-count.js';
import { ROOM, buy, carried, gearOf, give, hang, nextGift, packed, payFor, sell, stock, takeOff, ticketsOwed, unhang, unpacked, wear } from '../js/game-bag.js';
import { TOP, addShards, biting, canMake, cast, lesson, make, practiced, pull, rareDrop, skillAt, toNext, train, wiser } from '../js/game-skill.js';
import { FREQS, START, SOLID, at, find, levelOf, loopOn, makeFoe, match, maxHp, route, startFight, turn, scoreAfter, owed } from '../js/game-rules.js';

const fails = [];
const ok = [];
const check = (name, pass, detail = '') => (pass ? ok : fails).push(name + (pass || !detail ? '' : ': ' + detail));
const read = (p) => readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
  if (['.git', 'node_modules'].includes(d.name)) return [];
  const p = join(dir, d.name);
  return d.isDirectory() ? walk(p) : [p];
});
const files = walk('.');
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.md', '.txt', '.xml', '.yml']);
const textFiles = files.filter((f) => TEXT.has(extname(f)));

// 1. House rules for words
const EM = String.fromCharCode(0x2014);
const emDash = textFiles.filter((f) => read(f).includes(EM));
check('no em dashes in any text file', emDash.length === 0, emDash.join(', '));
const WRONG = ['C', 'a', 'i', 'r', 'o'].join('');
const cairo = textFiles.filter((f) => new RegExp('\\b' + WRONG + '\\b').test(read(f)));
check('the name is spelled Kairo', cairo.length === 0, cairo.join(', '));

// 2. The page
const html = read('index.html');
check('page is indexable (no noindex)', !/noindex/i.test(html));
check('has one <title>', (html.match(/<title>/g) || []).length === 1);
check('has a meta description', /<meta name="description" content="[^"]{50,}"/.test(html));
check('title is 30 to 65 characters', (() => { const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''; return t.length >= 30 && t.length <= 65; })());
check('description is 120 to 200 characters', (() => { const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''; return d.length >= 120 && d.length <= 200; })());
check('exactly one h1', (html.match(/<h1[ >]/g) || []).length === 1);
check('share image has size, alt text and a large-card tag', /og:image:width/.test(html) && /og:image:alt/.test(html) && /twitter:image/.test(html));
check('structured data and release list match the catalog (run npm run seo)', (() => { try { return build(html, json('data/catalog.json'), json('data/links.json'), json('data/videos.json')) === html; } catch (e) { return false; } })());
check('has a canonical link', /<link rel="canonical" href="https:\/\/[^"]+"/.test(html));
check('has a share image', /property="og:image" content="https:\/\/[^"]+"/.test(html));
check('no inline style attributes (CSP)', !/\sstyle="/.test(html));
const scripts = [...html.matchAll(/<script([^>]*)>/g)].map((m) => m[1]);
check('no inline scripts except structured data (CSP)', scripts.every((a) => /src=/.test(a) || /application\/ld\+json/.test(a)));
check('no script, style or font from another host', !/<(script|link)[^>]+(src|href)="https?:\/\/(?!realitybends\.vercel\.app)/.test(html.replace(/<link rel="canonical"[^>]*>/, '')));

let ld = null;
try { ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); } catch { /* reported below */ }
const group = ld && Array.isArray(ld['@graph']) ? ld['@graph'].find((n) => n['@type'] === 'MusicGroup') : null;
check('structured data parses, names the artist and lists the releases', !!group && group.name === 'Reality Bends' && Array.isArray(group.sameAs) && group.sameAs.length >= 4 && Array.isArray(group.album) && group.album.length >= 1);

const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const staticImgs = imgs.filter((t) => /\ssrc="/.test(t));
check('every image has alt text', staticImgs.every((t) => /\salt="[^"]{8,}"/.test(t)), staticImgs.filter((t) => !/\salt="[^"]{8,}"/.test(t)).join(' '));
check('every image has width and height', staticImgs.every((t) => /\swidth="\d+"/.test(t) && /\sheight="\d+"/.test(t)));
const srcs = staticImgs.map((t) => t.match(/\ssrc="([^"]+)"/)[1]);
const missing = srcs.filter((s) => !existsSync(s));
check('every image file exists', missing.length === 0, missing.join(', '));
const photos = readdirSync('img/kairo').filter((f) => f.endsWith('.webp'));
// A photograph hung behind a section by the stylesheet counts as on the page.
const unused = photos.filter((f) => !(html + read('css/site.css')).includes('img/kairo/' + f));
check('every photo in img/kairo is on the page or behind it', unused.length === 0, unused.join(', '));
// The photo pages: my photography, wild animals, fishing, my work, my adventures, my pets, Kairo and Queen Maki.
const galleries = json('data/galleries.json'), shown = galleries.flatMap((g) => g.photos);
const onPages = ['img/photos/', 'img/fishing/', 'img/work/', 'img/quests/', 'img/pets/'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.webp')).map((f) => d + f));
check('every photo in img/photos, img/fishing, img/work, img/quests and img/pets is on a photo page', onPages.every((f) => shown.some((x) => x.src === f)), onPages.filter((f) => !shown.some((x) => x.src === f)).join(', '));
check('every picture on a photo page exists, is described and has a size', shown.every((x) => existsSync(x.src) && x.alt.length >= 8 && x.caption && x.w > 0 && x.h > 0), shown.filter((x) => !existsSync(x.src)).map((x) => x.src).join(', '));
check('the home page and the sitemap lead to every photo page', galleries.every((g) => html.includes('href="/' + g.slug + '"') && read('sitemap.xml').includes('/' + g.slug + '</loc>')));
// Kairo's call: only his photography says where it was taken, and never closer than the city. /wildlife is his photography too.
check('only the photography and wildlife pages name places, as a city and a state', galleries.every((g) => g.photos.every((f) => !f.place || (['photography', 'wildlife'].includes(g.slug) && /^[A-Z][A-Za-z. ]+, [A-Z][A-Za-z ]+$/.test(f.place)))));
// Every page scripts/pages.mjs writes, as it is on disk.
const written = ['404.html', 'achievements.html', 'page-17.html', 'game.html', 'stats.html', 'timeline.html', 'mirrors.html', ...readdirSync('album').map((f) => 'album/' + f), ...readdirSync('s').map((f) => 's/' + f), ...galleries.map((g) => g.slug + '.html')];
const sortedPages = galleries.filter((g) => g.sections);
check('a sorted photo page has every photo in a section, no empty section, and a link to each one', sortedPages.every((g) => g.photos.every((f) => g.sections.some((s) => s.id === f.section))
  && g.sections.every((s) => g.photos.some((f) => f.section === s.id) && read(g.slug + '.html').includes('<a href="#' + s.id + '">') && read(g.slug + '.html').includes('id="' + s.id + '"'))));
check('a photo page never takes a song link', galleries.every((g) => !json('data/links.json')[g.slug]));
check('the level meter is on the home page, every song page and every photo page', html.includes('id="xp-lv"') && written.every((f) => read(f).includes('id="xp-lv"')));
check('every page says Queen Maki, not King Maki (his call, December 28th, 2026)', ['index.html', ...written].every((f) => !/\bKing Maki\b/i.test(read(f))));
check('every page ends with all of my Queen Maki\'s links, from data/site.json', json('data/site.json').makiLinks.length > 5 && ['index.html', ...readdirSync('s').map((f) => 's/' + f), ...readdirSync('album').map((f) => 'album/' + f), ...readdirSync('.').filter((f) => f.endsWith('.html'))].every((f) => { const foot = read(f).split('<footer')[1] || ''; return json('data/site.json').makiLinks.every((l) => foot.includes('href="' + l.url + '" target="_blank"')); }));
check('footer credits Reality Bends and Glass Finch Studios, and links to Maki', /Built by Reality Bends and Glass Finch Studios/.test(html) && html.includes('href="https://maki-lisk.vercel.app/?from=realitybends"'));
// Every door to Maki's site says where it came from, so both logs can see who flips between us (issue #296).
{
  const pagesOut = ['index.html', ...written].filter((f) => /href="https:\/\/maki-lisk\.vercel\.app\/(?![^"]*\?from=realitybends)[^"]*"/.test(read(f)));
  check('every link to Maki carries the tag', pagesOut.length === 0, pagesOut.slice(0, 5).join(', '));
  check('a short link still opens with a tag on it', JSON.stringify(json('vercel.json').rewrites).includes('/:link([a-z0-9-]+)'));
}
const art = readdirSync('img/art').filter((f) => f.endsWith('.webp'));
const unusedArt = art.filter((f) => !html.includes('img/art/' + f));
check('every piece of art in img/art is on the page', unusedArt.length === 0, unusedArt.join(', '));
const heavy = files.filter((f) => f.startsWith('img') && statSync(f).size > 220 * 1024);
check('no image over 220 KB', heavy.length === 0, heavy.join(', '));

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
check('no duplicate ids', new Set(ids).size === ids.length);
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((a) => !a.startsWith('world-'));
check('every in-page link has a target', anchors.every((a) => ids.includes(a)), anchors.filter((a) => !ids.includes(a)).join(', '));
const labelled = [...html.matchAll(/<input[^>]*\sid="([^"]+)"[^>]*>/g)].map((m) => m[1]).filter((id) => id !== 'seek');
check('every form field has a label', labelled.every((id) => html.includes('for="' + id + '"')));
check('the seek bar has an accessible name', /id="seek"[^>]*aria-label=/.test(html));
check('Instagram is realitybends1221', html.includes('instagram.com/realitybends1221'));
check('Facebook is RealityBends1221', html.includes('facebook.com/RealityBends1221'));

// 3. The stylesheet
const css = read('css/site.css');
const fonts = [...css.matchAll(/url\("\.\.\/(fonts\/[^"]+)"\)/g)].map((m) => m[1]);
check('every font file exists and is self-hosted', fonts.length >= 1 && fonts.every((f) => existsSync(f)), fonts.join(', '));
check('gilded text has a forced-colors fallback', /forced-colors:\s*active/.test(css));
check('reduced motion is respected', /prefers-reduced-motion:\s*reduce/.test(css));
check('focus is visible', /:focus-visible\{[^}]*outline/.test(css));
check('the Glitch label stays on phones', !/max-width:\s*(2[3-9]|[3-9]\d)rem\)\{[^@]*\.glitch-label\{display:none/.test(css));

// 4. The catalog
let c = null;
try { c = json('data/catalog.json'); } catch { /* reported below */ }
check('catalog parses', !!c);
if (c) {
  const rel = [...c.worlds, ...c.singles];
  const linkOf = Object.fromEntries(Object.entries(JSON.parse(read('data/links.json'))).map(([slug, title]) => [title, slug]));
  check('catalog has worlds and singles', c.worlds.length >= 1 && c.singles.length >= 1);
  // Kairo, January 1st, 2027: a song that is public on his Suno counts as released. It plays here in full, with no store link.
  const hasFile = (title) => existsSync('audio/' + linkOf[title] + '.mp3'), playsHere = (r) => (r.tracks || [r]).every((t) => hasFile(t.title));
  check('a world in one store is in both, with a CD, a shelf and a date, and every Apple Music link is one', c.worlds.every((w) => new Set([w.spotify, w.apple, w.cd, w.shop, w.released].map(Boolean)).size === 1) && rel.every((r) => !r.apple || /^https:\/\/music\.apple\.com\/us\/album\/(?:[\w-]+\/)?\d+$/.test(r.apple)));
  check('every release is on Spotify, or on Apple Music, or plays here in full', rel.every((r) => (r.spotify ? /^https:\/\/open\.spotify\.com\/album\/\w+$/.test(r.spotify) : !!r.apple || playsHere(r))));
  check('a track that came after its album has its own cover and its full song', c.worlds.every((w) => w.tracks.every((t) => (t.part || !w.spotify ? !!t.cover && hasFile(t.title) : !t.cover))));
  check('every cover comes from Spotify, or from img/covers for a release that is not there', rel.every((r) => (r.spotify ? /^https:\/\/i\.scdn\.co\/image\/\w+$/.test(r.cover) : /^\/img\/covers\/[\w-]+\.webp$/.test(r.cover) && existsSync(r.cover.slice(1)))));
  const pictures = new Set(['img/thumb/player-one-signal.webp', ...[...rel, ...c.worlds.flatMap((w) => w.tracks)].flatMap((r) => [r.cover, r.photo]).filter(Boolean).map((src) => small(src).slice(1))]);
  check('every cover and album photograph has its small copy, and no small copy is left over (python3 scripts/thumbs.py)', [...pictures].every((f) => existsSync(f)) && readdirSync('img/thumb').length === pictures.size);
  check('every file in img/covers is a cover in use', readdirSync('img/covers').every((f) => [...rel, ...c.worlds.flatMap((w) => w.tracks)].some((r) => r.cover === '/img/covers/' + f)));
  check('every preview comes from Spotify, and a release without one has its full song', rel.every((r) => (r.spotify ? /^https:\/\/p\.scdn\.co\/mp3-preview\/\w+$/.test(r.preview) : !r.preview && playsHere(r))));
  check('every track preview comes from Spotify', c.worlds.every((w) => w.tracks.every((t, i) => t.n === i + 1 && (!t.preview || /^https:\/\/p\.scdn\.co\/mp3-preview\/\w+$/.test(t.preview)))));
  const wid = c.worlds.map((w) => w.id);
  check('world ids are unique and the Carnival door resolves', new Set(wid).size === wid.length && wid.includes('fractured-carnival') && html.includes('href="/album/fractured-carnival"'));
  check('every world has an era color', c.worlds.every((w) => /^#[0-9A-F]{6}$/i.test(w.era)));
  const titles = new Set([...rel, ...c.worlds.flatMap((w) => w.tracks)].map((r) => r.title.toLowerCase()));
  const sides = c.pairs.flatMap((p) => [p.a, p.b]);
  check('every Glitch pair points at a real release', sides.every((s) => titles.has(s.title.toLowerCase())), sides.filter((s) => !titles.has(s.title.toLowerCase())).map((s) => s.title).join(', '));
  check('no title is both an A-side and a B-side', c.pairs.every((p) => !c.pairs.some((q) => q.a.title === p.b.title)));
  const plays = [...html.matchAll(/data-play="([^"]+)"/g)].map((m) => m[1].toLowerCase());
  check('every song button on the page is in the catalog', plays.every((t) => c.singles.some((s) => s.title.toLowerCase() === t)));
}

// 5. The player script
const js = read('js/site.js');
const allJs = readdirSync('js').map((f) => read('js/' + f)).join('\n');
check('fractured mode comes from the pairs list, not the title', /bSides\.has\(/.test(js) && !/\/fractured\/i\.test\(t\.title\)/.test(js));
check('no secret key in the page script', !/service_role|sb_secret_|-----BEGIN/.test(allJs));
check('sign-up only inserts', (allJs.match(/method:\s*'(\w+)'/g) || []).every((m) => /POST/.test(m)));
check('no alert, confirm or console.log', !/\b(alert|confirm|console\.log)\(/.test(allJs));

// 6. Headers and crawlers
const v = json('vercel.json');
const csp = v.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
check('the pictures of the game are never a day old, and the page and the stylesheet ask for the same ones', /max-age=0/.test(JSON.stringify(v.headers.filter((h) => h.source === '/img/game/(.*)'))) && v.headers.findIndex((h) => h.source === '/img/game/(.*)') > v.headers.findIndex((h) => h.source === '/img/(.*)') && read('js/game-draw.js').match(/const ART = (\d+)/)[1] === read('css/site.css').match(/game\/items\.webp\?(\d+)/)[1]);
check('browsers keep pictures and songs for a day', ['/img/(.*)', '/audio/(.*)'].every((src) => v.headers.some((h) => h.source === src && h.headers.some((x) => x.key === 'Cache-Control' && x.value === 'public, max-age=86400'))));
check('CSP keeps scripts and styles to this site', /script-src 'self';/.test(csp) && /style-src 'self';/.test(csp) && !/unsafe-inline|unsafe-eval/.test(csp));
check('CSP allows Spotify covers and previews', csp.includes('img-src') && csp.includes('https://i.scdn.co') && csp.includes('https://p.scdn.co'));
check('CSP allows the sign-up host only', /connect-src 'self' https:\/\/\w+\.supabase\.co;/.test(csp));
// Song pages and their short links
const made = buildAll(read, existsSync);
check('a song that came after its album never sends anyone to a store that does not have it', made.list.filter((s) => s.part).length > 0 && made.list.filter((s) => s.part).every((s) => !s.spotify && !s.apple));
const stale = Object.entries(made.files).filter(([f, text]) => !existsSync(f) || read(f) !== text).map(([f]) => f);
check('song pages and links match the catalog (run npm run pages)', stale.length === 0, stale.slice(0, 5).join(', '));
const extra = existsSync('s') ? readdirSync('s').filter((f) => !made.files['s/' + f]) : ['s is missing'];
// Full songs
const mp3s = existsSync('audio') ? readdirSync('audio') : [];
const orphans = mp3s.filter((f) => !made.list.some((s) => s.file === '/audio/' + f));
check('every file in audio/ is an mp3 named after a song link', mp3s.length > 0 && orphans.length === 0, orphans.join(', '));
// A song file carries its title, artist, album and track number, and nothing else: no lyrics, comments, account names or pictures.
const tagsOf = (f) => {
  const b = readFileSync('audio/' + f);
  if (b.toString('latin1', 0, 3) !== 'ID3') return ['no ID3 tag'];
  if (b[3] !== 3) return ['ID3 version is not 2.3'];
  const end = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]);
  const found = [];
  for (let i = 10; i + 10 <= end && b[i]; i += 10 + b.readUInt32BE(i + 4)) found.push(b.toString('latin1', i, i + 4));
  if (b.toString('latin1', b.length - 128, b.length - 125) === 'TAG') found.push('ID3v1');
  return found;
};
const badTags = mp3s.map((f) => [f, tagsOf(f)]).filter(([, t]) => !t.includes('TIT2') || !t.includes('TPE1') || t.some((x) => !['TIT2', 'TPE1', 'TALB', 'TRCK'].includes(x))).map(([f, t]) => f + ' (' + t.join(' ') + ')');
check('song files carry only title, artist, album and track number', badTags.length === 0, badTags.join(', '));
const vids = json('data/videos.json');
const vidList = [...Object.values(vids.songs), ...vids.more.map((x) => x.id)];
check('every video is a YouTube id and every video link is a song', vidList.every((id) => /^[\w-]{11}$/.test(id)) && Object.keys(vids.songs).every((k) => made.links[k]), Object.keys(vids.songs).filter((k) => !made.links[k]).join(', '));
check('no video is listed twice on the home page or shown there and on a song', new Set(vids.more.map((x) => x.id)).size === vids.more.length && vids.more.every((x) => !Object.values(vids.songs).includes(x.id)));
check('a link that moved still opens a song', (v.redirects || []).every((r) => made.links[r.destination.slice(1)] && !made.links[r.source.slice(1)]) && (v.redirects || []).some((r) => r.source === '/observer-fractured'));
const plist = playlist(made.list);
check('every full song knows how long it is, and the length fits its file', made.list.filter((s) => s.file).every((s) => { const rate = statSync(s.file.slice(1)).size / s.seconds; return s.seconds > 30 && rate > 8000 && rate < 45000; }));
check('a song row says its length and where it lives, and a drawn page of lyrics opens the song', plist.every((s) => /^\d+:\d\d$/.test(s.length)) && /more\.append\(\$\('words'\)\.firstElementChild\.cloneNode/.test(read('js/site.js')) && !/'lyrics and more'\)/.test(read('js/site.js')) && json('data/catalog.json').worlds.every((w) => { const p = read('album/' + w.id + '.html'); return p.match(/class="admit-facts">\d+:\d\d/g).length === w.tracks.length && p.match(/: lyrics and more"><svg/g).length === w.tracks.length; }));
check('a phone that saves the site to its home screen gets our icon', existsSync('img/ui/rb-home.png') && [html, ...Object.entries(made.files).filter(([f]) => f.endsWith('.html')).map(([, t]) => t)].every((t) => t.includes('rel="apple-touch-icon" href="/img/ui/rb-home.png"')));
check('full-song twins point at each other, one on each side', plist.filter((s) => s.twin).length >= 2 && plist.filter((s) => s.twin).every((s) => { const t = plist.find((x) => x.title === s.twin); return t && t.twin === s.title && !!t.fractured !== !!s.fractured; }), plist.filter((s) => s.twin && (plist.find((x) => x.title === s.twin) || {}).twin !== s.title).map((s) => s.title).join(', '));
// Kairo, December 28th, 2026: the songs play in full, and the site does not offer them as downloads.
check('every full song plays on its page and none is offered as a download', made.list.every((s) => { const h = made.files['s/' + s.slug + '.html']; return !s.file || (h.includes('controlslist="nodownload" preload="none" src="' + s.file + '"') && h.split(s.file).length === 2 && !/ download[=>\s]/.test(h)); }));
const slugs = Object.keys(made.links);
// The hunt. Every lock must open with the words on the site, and every secret must have something to tap.
const locks = json('data/locks.json'), secrets = json('data/secrets.json');
const wordsOf = (slug) => read('data/songs/' + slug + '.md').split('## Lyrics')[1] || '';
const stuck = made.list.filter((s) => s.file).filter((s) => {
  const l = locks[s.slug], fit = l && l.line.split('____').length === 2 && s.from ? answers(l.line, wordsOf(l.from)) : [];
  return fit.length !== 1 || print(s.slug, fit[0]) !== l.print || fit[0][0] !== l.first || fit[0].length !== l.size || (l.from !== s.slug && !s.from.on.length && s.twin !== s.from.title);
}).map((s) => s.slug);
check('every full song has a lock, and exactly one word in the lyrics opens it (npm run lock)', stuck.length === 0 && Object.keys(locks).every((s) => made.links[s]), stuck.join(', '));
check('every lock is on its page with its clue', made.list.every((s) => !s.file || made.files['s/' + s.slug + '.html'].includes('data-print="' + locks[s.slug].print + '"')));
check('forty Easter eggs, each with its own song, clue and place to find it', secrets.length === 40 && html.includes('forty Easter eggs') && new Set(secrets.map((x) => x.id)).size === 40 && new Set(secrets.map((x) => x.song)).size === 40
  && secrets.every((x) => existsSync('audio/' + x.song + '.mp3') && x.clue && x.found && (x.on !== 'tap' || html.includes(((x.at.match(/'([^']+)'/) || [])[1] || x.at.slice(1)) + '"'))));
const scraps = secrets.filter((x) => x.on === 'scrap');
check('Page 17 is in seven pieces, each on the song it opens, and the page gives none of them away', scraps.length === 7 && (read('page-17.html').match(/<li><\/li>/g) || []).length === 7 && made.list.every((s) => read('s/' + s.slug + '.html').includes('id="scrap"') === scraps.some((x) => x.song === s.slug)) && scraps.every((x) => x.page && !read('page-17.html').includes(x.page)) && html.includes('href="/page-17"'));
check('dragging the mirror all the way finds a secret', secrets.some((x) => x.on === 'mirror') && /mirrored\(\)/.test(read('js/mirrors.js')));
// A spoken word must be somewhere a visitor can see it: on the page, in an album's tagline or story, in the lyrics, or in the name tag the fracture swaps in.
const said = (html.replace(/<[^>]+>/g, ' ') + ' ' + (html.match(/instagram\.com\/\w+/) || [''])[0].replace(/(\d+)/, ' $1 ') + ' ' + json('data/catalog.json').worlds.map((w) => w.tagline + ' ' + w.bio.join(' ')).join(' ') + ' ' + Object.values(json('data/lines.json')).join(' ') + ' ' + (js.match(/SPEAKER = \[[^\]]+\]/) || [''])[0]).toLowerCase().match(/[a-z0-9]+/g);
const heardIt = new Set(said.flatMap((w, i) => [w, w + (said[i + 1] || '')]).map((w) => print('word', w)));
check('every spoken word can be found on the site', secrets.filter((x) => x.on === 'word').length === 12 && secrets.every((x) => x.on !== 'word' || heardIt.has(x.print)));
const prizes = BADGES.map((b) => b[4]).filter(Boolean);
check('every achievement but the last opens a real song, and none repeats another achievement or an Easter egg', prizes.length === BADGES.length - 1 && prizes.every((x) => slugs.includes(x) && !secrets.some((y) => y.song === x)) && new Set(prizes).size === prizes.length, prizes.filter((x) => !slugs.includes(x)).join(', '));
check('the achievements page does not give the locked ones away', BADGES.every((b) => !read('achievements.html').includes(b[1]) && !html.includes(b[2])) && html.includes('href="/achievements"'));
check('the last level can be reached', level(points({ songs: slugs, secrets: secrets.map((x) => x.id), heard: slugs, badges: BADGES.map((b) => b[0]) }, json('data/catalog.json').worlds.length)) === 17 && level(0) === 1);
check('no song page without a song', extra.length === 0, extra.join(', '));
check('every song has a link', made.list.length > 0 && made.list.every((s) => s.slug));
check('links are lowercase words and hyphens, and none takes a reserved name', slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && !RESERVED.includes(s) && !existsSync(s)), slugs.filter((s) => RESERVED.includes(s) || existsSync(s)).join(', '));
check('no two songs share a link', new Set(Object.values(made.links).map((t) => t.toLowerCase())).size === slugs.length);
const pagesHtml = Object.entries(made.files).filter(([f]) => f.startsWith('s/'));
check('every song page has one h1, a canonical short link and described images', pagesHtml.every(([f, t]) => (t.match(/<h1[ >]/g) || []).length === 1 && t.includes('rel="canonical" href="https://realitybends.vercel.app/' + f.slice(2, -5) + '"') && [...t.matchAll(/<img[^>]*>/g)].every((m) => /alt="[^"]+"/.test(m[0]) && /width=/.test(m[0]))));
check('song pages carry no inline style and no script from another host', pagesHtml.every(([, t]) => !/ style="/.test(t) && !/<script[^>]+src="https?:/.test(t)));
check('short links are rewritten to the song pages', (v.rewrites || []).some((r) => r.destination === '/s/:link'));
check('every song page is linked from the home page', made.list.every((s) => html.includes('<a href="/' + s.slug + '">')), made.list.filter((s) => !html.includes('<a href="/' + s.slug + '">')).map((s) => s.slug).join(', '));
check('the catalog holds released work only, with no list of locked or coming titles', !('locked' in json('data/catalog.json')));
check('a video note must be a real YouTube address', videoId('https://youtu.be/abcdefghijk') === 'abcdefghijk' && videoId('https://www.youtube.com/watch?v=abcdefghijk') === 'abcdefghijk' && !videoId('coming_soon') && !videoId(''));
check('the pixel face is never asked for bold', /\.fractured :is\([^)]*\)\{font-weight:400\}/.test(css));
check('typed dialogue reserves its space', /\.untyped\{visibility:hidden\}/.test(css) && read('js/dialogue.js').includes("'untyped'"));
const titles = [...new Set([...c.worlds.flatMap((w) => w.tracks.map((t) => t.title)), ...c.singles.map((r) => r.title)])];
const clash = titles.filter((t, i) => titles.some((u, j) => j < i && u !== t && pageKey(u) === pageKey(t) && u.replace(/\s+/g, ' ').toLowerCase() !== t.replace(/\s+/g, ' ').toLowerCase()));
check('no two different titles are matched as one song', clash.length === 0, clash.join(', '));
check('one page per distinct title', made.list.length === new Set(titles.map(pageKey)).size && made.list.every((s) => !s.twin || pageKey(s.twin) !== pageKey(s.title)));
const keyHomes = [...readdirSync('js').map((f) => 'js/' + f), ...readdirSync('scripts').map((f) => 'scripts/' + f)].filter((f) => f !== 'scripts/check.mjs' && read(f).includes("replace(/\\u221e/g, 'infinity')"));
check('titles are matched by one function, in js/shared.js', keyHomes.join() === 'js/shared.js', keyHomes.join(', '));
check('fractured song pages preload the pixel face', pagesHtml.filter(([, t]) => t.includes('class="fractured"')).every(([, t]) => t.includes('rel="preload" href="/fonts/jersey-25')));
check('scrolled and focused rows clear the player bar', /scroll-padding-bottom:calc\(var\(--hud-h\)/.test(css));
check('long track rows wrap instead of widening the page', /\.rows li\{[^}]*flex-wrap:wrap/.test(css));
check('sitemap lists every song page', made.list.every((s) => read('sitemap.xml').includes('/' + s.slug + '</loc>')));
check('no sign-in: the site script never calls the login service', !/auth\/v1|signInWith|signUp\(/.test(allJs));
// The only things a script may ask the database for: add a sign-up, add a visit, add a play, read the counts.
check('the scripts use the database for the sign-up list and three counters and nothing else', allJs.split('/rest/v1/').length === 2 && [...allJs.matchAll(/HOST \+ '([^']*)'/g)].map((m) => m[1]).sort().join() === 'realitybends_email_list,rpc/realitybends_visit' && allJs.split('HOST +').length === 4
  && [...read('js/plays.js').matchAll(/post\('([^']*)'/g)].map((m) => m[1]).sort().join() === 'rpc/realitybends_counts,rpc/realitybends_play' && read('js/plays.js').split('HOST +').length === 2);
check('the game asks the database for three things, and only once it has the tables for them', [...read('js/game-count.js').matchAll(/post\('([^']*)'/g), ...read('js/game-board.js').matchAll(/post\('([^']*)'/g)].map((m) => m[1]).sort().join() === 'rpc/realitybends_board,rpc/realitybends_game_tick,rpc/realitybends_score'
  && read('js/game-count.js').includes('isReal() && await knowsGame()') && read('js/game-board.js').includes('isReal() && await knowsGame()') && read('js/game-board.js').includes('if (!await knowsGame()) return;') && allJs.split("post('").length === 6);
check('the schema file holds every table and function the scripts call', ['realitybends_email_list', 'realitybends_signal', 'realitybends_plays', 'function public.realitybends_visit', 'function public.realitybends_play(', 'function public.realitybends_counts'].every((x) => read('supabase/schema.sql').includes(x)));
check('a play is thirty seconds heard, counted once a sitting, with nothing sent but the song', /LISTENED = 30/.test(read('js/plays.js')) && /JSON\.stringify\(body\)/.test(read('js/plays.js')) && /\{ song: slug \}/.test(read('js/plays.js')) && read('js/plays.js').includes("'rb-played'"));
check('every song page and every row has a place for its play count', pagesHtml.every(([f, t]) => t.includes('data-plays="' + f.slice(2, -5) + '"')) && js.includes("plays.dataset.plays = slug"));
check('every video on the home page plays on the screen in the page', (html.match(/<a [^>]*data-yt="[\w-]{11}"/g) || []).length === Object.values(vids.songs).filter((id, i, a) => a.indexOf(id) === i).length + vids.more.length && html.includes('id="tv" hidden') && !html.includes('opens on YouTube') && js.includes("youtube-nocookie.com/embed/' + a.dataset.yt"));
// The entrance: every answer leads somewhere real, every path ends at a door, and the way out is always there.
const ent = json('data/entrance.json');
const ends = new Set(), lost = [];
const walkEntrance = (name, seen) => {
  const q = ent.questions[name];
  if (!q || seen.includes(name) || !q.answers.length) { lost.push(name); return; }
  q.answers.forEach((a) => { if (a.next) walkEntrance(a.next, [...seen, name]); else if (c.worlds.some((w) => w.id === a.world)) ends.add(a.world); else lost.push(a.say); });
};
walkEntrance(ent.first, []);
check('every entrance answer ends at a real world, with no loops', lost.length === 0, lost.join(', '));
check('the entrance has at least two different doors', ends.size >= 2);
check('Skip to music is on the first screen and in the entrance', /<button[^>]*id="music"[^>]*>Skip to music</.test(html) && /<dialog[\s\S]*id="gate-skip"[^>]*>Skip to music<[\s\S]*<\/dialog>/.test(html));
// Kairo's call, December 31st, 2026: Glitch comes straight after the player, then the lyrics. Nothing else goes between.
check('every Glitch button on a song page can change the sound in place', readdirSync(new URL('../s/', import.meta.url)).filter((f) => f.endsWith('.html')).every((f) => (read('s/' + f).match(/<a class="btn glitch-link"[^>]*>/g) || []).every((a) => /href="\/([\w-]+)" data-src="\/audio\/\1\.mp3"/.test(a))));
check('a song page goes player, Glitch, lyrics', readdirSync(new URL('../s/', import.meta.url)).filter((f) => f.endsWith('.html')).every((f) => { const p = read('s/' + f); return (!p.includes('glitch-link') || /<\/audio>\s*<p class="start-row glitch-row">/.test(p)) && (!p.includes('id="lyrics"') || /<\/audio>\s*(<p class="start-row glitch-row">(?:(?!<\/p>)[\s\S])*<\/p>\s*)?<h2 class="lyrics-h"/.test(p)); }));
check('the entrance gives the visitor a player number', /\{n\}/.test(ent.player) && read('js/entrance.js').includes("'rb-player'"));
// Search and versions
const known = new Set(made.list.map((s) => pageKey(s.title)));
check('every alias belongs to a song and is not itself a song', Object.entries(c.aliases || {}).every(([t, list]) => known.has(pageKey(t)) && list.every((a) => !known.has(pageKey(a)))));
const other = c.worlds.flatMap((w) => w.tracks).filter((t) => t.versionOf);
check('every extra version names a real song and is marked fractured', other.every((t) => known.has(pageKey(t.versionOf)) && t.fractured), other.map((t) => t.title).join(', '));
check('a song with several versions lists all the others', plist.filter((s) => s.versions).every((s) => s.versions.length > 1 && s.versions.every((t) => { const o = plist.find((x) => x.title === t); return o && o.versions.includes(s.title); })));
check('The Observer and The Observed open each other', plist.some((s) => s.title === 'The Observer' && s.twin === 'The Observed') && plist.some((s) => s.title === 'The Observed' && s.twin === 'The Observer'));
check('every video description belongs to a video on the site, carries no link, emoji or hashtag, and sits under that video', (() => { const notes = json('data/video-notes.json'), ids = [...Object.values(vids.songs), ...vids.more.map((v) => v.id)]; return Object.entries(notes).every(([id, t]) => ids.includes(id) && t.trim().length > 100 && !/https?:|#\w|\p{Extended_Pictographic}/u.test(t)) && pagesHtml.every(([, t]) => { const id = (t.match(/data-yt="([\w-]{11})"/) || [])[1]; return t.includes('class="video-words"') === Boolean(id && notes[id]); }) && html.includes('id="tv-words"') && read('js/site.js').includes("fetch('/data/video-notes.json')"); })());
check('a song page has a video box only when it has a video', pagesHtml.every(([, t]) => t.includes('id="video-h"') === /data-yt="[\w-]{11}"/.test(t)));
for (const f of ['find', 'entrance']) check('js/' + f + '.js loads and has a setup', await import('../js/' + f + '.js').then((m) => typeof m.setup === 'function', () => false));
const joint = [...made.list.map((s) => s.credit), ...vids.more.map((x) => x.credit)].filter(Boolean);
check('joint work is credited Reality Bends & Maki, exactly', joint.length >= 5 && joint.every((x) => x === 'Reality Bends & Maki') && ![html, ...pagesHtml.map(([, t]) => t)].some((t) => /Reality Bends and ((King|Queen) )?Maki/.test(t)));
const shop = [...html.matchAll(/href="(https:\/\/[^"]*myshopify\.com[^"]*)"/g)].map((m) => m[1]);
const siteFile = JSON.parse(read('data/site.json'));
const door = siteFile.storeUrl + '/';
check('the store opens from the title screen, the inventory, the links row and the footer, at one address', shop.filter((u) => u === door).length === 4 && shop.every((u) => u.startsWith(door)));
const inStores = c.worlds.filter((w) => w.spotify);
check('every world in the stores has its own CD', inStores.every((w) => (w.cd || '').startsWith(door + 'products/') && w.cd.endsWith('-cd')) && new Set(inStores.map((w) => w.cd)).size === inStores.length);
const artifacts = html.match(/<li class="slot[\s\S]*?<\/li>/g) || [];
check('every artifact opens its own product', artifacts.length > 0 && artifacts.every((t) => t.includes('href="' + door + 'products/')) && shop.includes(door + 'collections/cds') && new Set(shop.filter((u) => u.includes('/products/'))).size === artifacts.length);
check('every world in the stores has a shelf in the store', inStores.every((w) => (w.shop || '').startsWith(door + 'collections/')));
const merch = JSON.parse(read('data/merch.json'));
check('every thing in data/merch.json belongs to a real song or world, once', merch.length > 0 && new Set(merch.map((m) => m.handle)).size === merch.length && merch.every((m) => /^[a-z0-9-]+$/.test(m.handle) && m.name && (m.songs ? m.songs.length > 0 && m.songs.every((x) => made.links[x]) && !m.world : c.worlds.some((w) => w.id === m.world))));
check('a song page shows exactly the merch that matches it, and every album song has its CD', made.list.every((s) => {
  const at = [...read('s/' + s.slug + '.html').matchAll(/<li class="slot"><b><a href="([^"]+)"/g)].map((m) => m[1]);
  return at.join() === s.merch.map((m) => m.href).join() && at.every((u) => u.startsWith(door + 'products/')) && s.on.every((o) => !o.world.cd || at.includes(o.world.cd) !== !!s.part);
}));
check('robots.txt allows crawling and names the sitemap', /Allow: \//.test(read('robots.txt')) && /Sitemap: https:/.test(read('robots.txt')));
check('sitemap lists the canonical address', read('sitemap.xml').includes(html.match(/rel="canonical" href="([^"]+)"/)[1]));

// The signal log. One file holds the numbers; the page and its script hold none, so they cannot disagree.
const stats = json('data/stats.json');
const statsPageText = read('stats.html');
const sum = (rows) => rows.reduce((n, r) => n + r.requests, 0);
const falling = (rows) => rows.every((r, i) => i === 0 || rows[i - 1].requests >= r.requests);
const shownText = (h) => h.replace(/<head>[\s\S]*<\/head>/, '').replace(/<[^>]+>/g, ' ');
// Page 17 is a name in the map on every page, not a count.
const statsWords = shownText(statsPageText).replaceAll('Page 17', '');
check('the stats page types no number of its own', !/\d/.test(statsWords) && STAT_NOTES.every((n) => !/\d/.test(n)), (statsWords.match(/\S*\d\S*/) || [''])[0]);
check('the stats script types no count of its own', !/\d{4,}/.test(read('js/stats.js').replace(/\b(200|206|304|307|308|404)\b/g, '')) && read('js/stats.js').includes("fetch('/data/stats.json')"));
check('the stats file says who counted, since when and when it was read', typeof stats.counter === 'string' && /^\d{4}-\d\d-\d\d$/.test(stats.since) && !Number.isNaN(Date.parse(stats.read)) && stats.days[0].day === stats.since && Date.parse(stats.read) >= Date.parse(stats.days[stats.days.length - 1].day));
check('every breakdown in the stats file adds up to the same total', [stats.days, stats.countries, stats.roads, stats.answers].every((rows) => sum(rows) === stats.total), [stats.days, stats.countries, stats.roads, stats.answers].map(sum).join(' / ') + ' against ' + stats.total);
check('the smaller stats lists stay inside their totals', stats.pages <= stats.total && sum(stats.top_pages) <= stats.pages && sum(stats.robots) <= stats.total && sum(stats.sites) === (stats.roads.find((r) => r.road === 'outside') || { requests: 0 }).requests);
check('the stats lists run biggest first, days oldest first, with no day or name twice', [stats.top_pages, stats.countries, stats.roads, stats.sites, stats.robots, stats.answers].every(falling)
  && stats.days.every((d, i) => i === 0 || stats.days[i - 1].day < d.day)
  && [stats.top_pages.map((r) => r.path), stats.countries.map((r) => r.code), stats.sites.map((r) => r.host), stats.robots.map((r) => r.name)].every((names) => new Set(names).size === names.length));
check('the stats file holds counts only, nothing about a visitor', stats.countries.every((r) => /^[A-Z]{2}$/.test(r.code)) && !/\b\d{1,3}(\.\d{1,3}){3}\b|"(ip|agent|visitor|user|email)[^"]*"\s*:/i.test(read('data/stats.json')) && stats.sites.every((r) => /^[a-z0-9.-]+$/.test(r.host)) && stats.top_pages.every((r) => /^\/[a-z0-9-]*$/.test(r.path)));
check('every counter is folded into one number at the top of the stats page', /reach\(s, live\)/.test(read('js/stats.js')) && statsPageText.includes('id="st-fold"') && (!stats.signal || (Number.isInteger(stats.signal.visits) && stats.signal.visits >= 0)) && (statsPageText.match(/<dl /g) || []).length === 2 && /id="st-game"[^>]*hidden/.test(statsPageText));
check('sign-ups are counted by day as numbers only', !stats.signups || (Number.isInteger(stats.signups.total) && stats.signups.days.reduce((n, d) => n + d.joined, 0) === stats.signups.total && stats.signups.days.every((d) => /^\d{4}-\d\d-\d\d$/.test(d.day) && Object.keys(d).sort().join() === 'day,joined')));
check('every page has the total at its foot, drawn by one script from the stats file and never typed', ['index.html', 'stats.html', 'pets.html', 'album/parallax.html', 's/parallax.html'].every((f) => /<p class="fine tally" id="tally" hidden><b id="tally-n"><\/b>/.test(read(f)) && read(f).includes('js/tally.js"></script>')) && read('js/tally.js').includes('reach(s, live)') && !/\d{4,}/.test(read('js/tally.js')));
check('no list of videos or joint songs shows more than five rows before a drawer', (() => { const open = html.split('<section id="videos"')[1].split('<details')[0]; const joint = html.split('<ul class="joint">')[1].split('</ul>')[0]; return (open.match(/<li>/g) || []).length === 5 && (joint.match(/<li>/g) || []).length <= 5; })());
check('a long dash written as an entity is only in the manifesto he approved', walk('.').filter((f) => /\.(html|json|js)$/.test(f)).every((f) => !/&(mdash|#8212|#x2014);/i.test(f.endsWith('index.html') ? html.replace(/<section id="manifesto"[\s\S]*?<\/section>/, '') : read(f))));
check('the README opens on desktop screenshots, none of them in a table, and every one exists', (() => { const r = read('README.md'), shots = [...r.matchAll(/docs\/screens\/[\w-]+\.webp/g)].map((m) => m[0]); return shots.length >= 2 && shots[0].includes('desktop') && r.indexOf(shots[0]) < r.indexOf('\n---') && !/^\|.*docs\/screens/m.test(r) && shots.every((f) => existsSync(f)); })());
check('no lyric line runs two lines together, starts with a stray colon or breaks a song title in half', readdirSync('data/songs').filter((f) => f.endsWith('.md')).every((f) => !/\ball[A-Z]|^II |^:|(Zero\nPoint|False\nDawn|Quantum\nHeart)/m.test(read('data/songs/' + f))));
check('the titles that were ruled on stay as ruled', ['The Parallax', 'Echos Of Tomorrow', 'Veil Of Echoes', 'Riddle Of The Dead', 'Unknown(Fractured Version)', 'Freakshow of Forgotten Souls', 'Rising Sun', 'I Found You in the Static'].every((t) => Object.values(JSON.parse(read('data/links.json'))).includes(t)));
check('every world card has a photograph of his behind it, and no two share one', (() => { const shots = JSON.parse(read('data/catalog.json')).worlds.map((w) => w.photo), behind = read('css/site.css'); return new Set(shots).size === shots.length && shots.every((p) => /^\/img\/photos\//.test(p || '') && existsSync(p.slice(1)) && !behind.includes(p.slice(1)) && !html.includes(p.slice(1))); })());
check('the ways out of an album are drawn icons with names', JSON.parse(read('data/catalog.json')).worlds.every((w) => { const t = read('album/' + w.id + '.html'); return [...(w.spotify ? ['Hear it on Spotify', 'Hear it on Apple Music', 'Get the CD', 'Shop this world'] : []), 'All worlds'].every((n) => new RegExp('<a class="chip" [^>]*aria-label="' + n + '" title="' + n + '"><svg').test(t)); }));
check('every song with a music video offers it from the player, the cover moves only when motion is on, and nothing asks YouTube for anything before a tap', Object.entries(JSON.parse(read('data/videos.json')).songs).every(([slug, id]) => html.includes('<a href="/' + slug + '#video-h" data-yt="' + id + '"')) && /id="watch" hidden/.test(html) && /prefers-reduced-motion:no-preference\)\{\.playing \.hud-art img\{animation/.test(read('css/site.css')) && !/<(iframe|link|img|script)[^>]*(youtube|ytimg)/.test(html));
{
  const themes = json('data/themes.json'), { worlds } = json('data/catalog.json'), house = read('mirrors.html'), ids = worlds.map((w) => w.id);
  const lights = [...house.matchAll(/class="light" data-world="([\w-]+)" data-slug="([\w-]+)"/g)], links = json('data/links.json');
  check('every theme names real worlds, every world has a theme, and every light is a song on that album that can play', themes.every((t) => t.name && t.worlds.length && t.worlds.every((w) => ids.includes(w))) && ids.every((id) => themes.some((t) => t.worlds.includes(id)))
    && lights.length > 0 && lights.every(([, w, slug]) => links[slug] && house.includes('data-slug="' + slug + '" data-album="' + worlds.find((x) => x.id === w).title)));
  check('the map has the same themes and songs behind it as a list, and the mirror works from the keyboard', themes.every((t) => house.includes('<li><b>' + t.name + ':</b>')) && (house.match(/class="admit-play"/g) || []).length === lights.length && /id="theme-map"[^>]*aria-hidden="true"/.test(house) && /<input type="range" id="mirror-at"[^>]*aria-label/.test(house));
  check('the figures take less than 30 KB of script and hold still with motion off', read('js/mirrors.js').length + read('js/album.js').length < 30000 && !/https?:/.test(read('js/mirrors.js')) && /prefers-reduced-motion:reduce\)\{\.theme-map \*\{transition:none/.test(read('css/site.css')));
  check('the house of mirrors is linked from the journal and is in the sitemap', html.includes('<a class="btn" href="/mirrors">') && read('sitemap.xml').includes('/mirrors</loc>'));
}
check('the wolf shows on the straight side, the dragon on the fractured one, and every picture of them is credited', /\.beast\{[^}]*wolf\.svg/.test(read('css/site.css')) && /\.fractured \.beast\{[^}]*dragon\.svg/.test(read('css/site.css')) && html.includes('class="beast" aria-hidden="true"') && ['wolf', 'dragon'].every((n) => existsSync('img/ui/' + n + '.svg') && read('docs/CREDITS.md').includes(n + '.svg')));
check('the issue sweep is one skill, and the rules point at it', existsSync('.claude/skills/issue-sweep/SKILL.md') && /six hours[^\n]*`issue-sweep` skill/.test(read('CLAUDE.md')) && read('README.md').includes('`.claude/skills/issue-sweep/`'));
check('a merge checks the live pages once and leaves the outside links to the weekly run', !existsSync('.github/workflows/smoke-test.yml') && /id: links\n +if: github\.event_name != 'push'/.test(read('.github/workflows/health.yml')) && /const everyFile = !process\.env\.PAGES_ONLY/.test(read('scripts/smoke.mjs')));
check('the stats sync skill names every part of the stats file', existsSync('.claude/skills/stats-sync/SKILL.md') && Object.keys(stats).every((k) => read('.claude/skills/stats-sync/SKILL.md').includes('`' + k) || read('.claude/skills/stats-sync/SKILL.md').includes(k + '`') || ['since', 'total'].includes(k)));
check('requests are never called visits or people on the stats page', !/\bvisits\b|\bvisitors\b|\blisteners\b|\bfans\b/i.test(shownText(statsPageText)) && statsPageText.includes('not people'));
check('the stats page has one list for each thing counted and a place for every list the script fills', [...read('js/stats.js').matchAll(/(?:bars|\$)\('(st-[a-z]+)'/g)].every((m) => statsPageText.split('id="' + m[1] + '"').length === 2) && new Set([...statsPageText.matchAll(/<h2 id="[^"]+">([^<]+)</g)].map((m) => m[1])).size === (statsPageText.match(/<h2 /g) || []).length);
check('the stats page loads nothing from another host and is in the sitemap and the home page', !/(src|href)="https?:\/\/(?!realitybends\.vercel\.app|maki-lisk\.vercel\.app)/.test(statsPageText.replace(/<ul class="maki-links">[\s\S]*?<\/ul>/, '').replace(/<section id="share" class="song-part[^"]*"[\s\S]*?<\/section>/, '')) && read('sitemap.xml').includes('/stats</loc>') && html.includes('href="/stats"'));

// Album pages: a world with a `bio` in the catalog has one.
const albums = json('data/catalog.json').worlds.filter((w) => w.bio);
check('every album with a bio has its own page, in the sitemap, and no page is left behind', albums.length > 0 && readdirSync('album').sort().join() === albums.map((w) => w.id + '.html').sort().join() && albums.every((w) => (!w.released || /^\d{4}-\d\d-\d\d$/.test(w.released)) && read('sitemap.xml').includes('/album/' + w.id + '</loc>')));
check('an album page plays every song on the album in order, and links to each one', albums.every((w) => {
  const p = read('album/' + w.id + '.html'), slugs = json('data/links.json'), rows = [...p.matchAll(/data-src="\/audio\/([\w-]+)\.mp3" data-slug="([\w-]+)"/g)];
  return rows.length === w.tracks.length && rows.every((m, i) => m[1] === m[2] && existsSync('audio/' + m[1] + '.mp3') && pageKey(slugs[m[2]]) === pageKey(w.tracks[i].title) && p.includes('<a href="/' + m[2] + '"'));
}));
check('every album has a page and a painting behind it', albums.length === json('data/catalog.json').worlds.length && albums.every((w) => css.includes('.album-' + w.id)));
const bios = albums.flatMap((w) => w.bio);
check('no album bio repeats another one or the home page', new Set(bios).size === bios.length && bios.every((t) => !html.includes(t)));

// Four bugs Gemini found on Thursday, December 31st, 2026, and the checks that keep them dead.
{
  const cat = json('data/catalog.json'), lk = json('data/links.json'), site = read('js/site.js'), huntJs = read('js/hunt.js'), songJs = read('js/song.js');
  const worldsOf = {};
  cat.worlds.forEach((w) => w.tracks.forEach((t) => { (worldsOf[pageKey(t.title)] ??= new Set()).add(w.id); }));
  check('every album track knows its world, so the sky follows the song', site.includes('w.tracks.forEach((t) => { worldByTitle[key(t.title)] = w; })') && Object.values(worldsOf).every((v) => v.size === 1) && cat.worlds.every((w) => !worldsOf[pageKey(w.title)] || worldsOf[pageKey(w.title)].has(w.id)));
  check('starting over empties the doors too, and loading the page opens none', huntJs.includes("localStorage.removeItem('rb-doors')") && !site.includes('rb-doors'));
  const pad = { left: 0, top: 0, width: 192, height: 192 }, go = steering(), took = [];
  go.press(1, 'up', 0); go.release(1); took.push(go.next(10), go.next(20)); // a tap shorter than a frame is one step
  go.press(1, 'left', 100); go.press(2, 'down', 150); go.release(1); took.push(go.next(160), go.next(300), go.next(400)); // the old thumb lifts, the new one keeps walking
  go.follow(['up', 'up']); go.release(2); took.push(go.next(500)); go.press(3, 'right', 510); go.release(3); took.push(go.next(520), go.next(530)); // an arrow takes over from a walk
  check('the game pad never loses a tap, follows the newest thumb, and has no dead gaps', took.join() === 'up,,down,,down,up,right,' && aim(20, 20, pad) && aim(96, 10, pad) === 'up' && aim(70, 90, pad) === 'left' && aim(130, 110, pad) === 'right' && aim(96, 96, pad) === '' && aim(150, 38, pad, 'up') === 'up' && aim(150, 42, pad, 'right') === 'right' && aim(185, 60, pad, 'up') === 'right', took.join());
  const beats = [[1, 0], [4, 6], [12, 0]];
  check('sing along lights the right line, lights nothing before the first or in a long silence, and lights a hair early', lineAt(beats, 0) === -1 && lineAt(beats, 0.8) === 0 && lineAt(beats, 4.5) === 1 && lineAt(beats, 7) === -1 && lineAt(beats, 12) === 2 && lineAt([], 5) === -1);
  const clocks = json('data/times.json'), sheets = json('data/lines.json'), lengths = json('data/lengths.json');
  const offbeat = Object.keys(sheets).filter((s) => { const at = (clocks[s] || '').split(' ').map(parseFloat); return at.length !== sheets[s].split('\n').length || at.some((t, i) => !(t >= 0 && t <= lengths[s] + 1) || t < at[i - 1]); });
  check('every line of every song knows when it is sung, in order and inside the song (scripts/sing.py)', offbeat.length === 0, offbeat.join(', '));
  check('a song page asks for the catalog once and keeps one set of listeners through a flip', /if \(known\) return known;/.test(huntJs) && songJs.includes('if (wired) wired.abort()') && songJs.includes('{ signal: wired.signal }') && songJs.includes("setAttribute('aria-busy', 'true')"));
  // Gemini's second pass, Thursday, December 31st, 2026.
  const entJs = read('js/entrance.js');
  check('every single is found under Singles, even one that is also on an album', cat.singles.every((x) => json('data/find.json').some((e) => e.kind === 'song' && e.title === x.title && e.worlds.includes('singles'))));
  check('a song that ended still starts its other side, and Back flips in place', songJs.includes('!song.paused || song.ended') && /addEventListener\('popstate'[\s\S]*flipTo\(way\.pathname, way\.dataset\.src, null, false\)/.test(songJs) && songJs.includes('if (push) history.pushState'));
  check('one dropped connection does not end the hunt, and every extra version counts as the other side', /\.catch\(\(e\) => \{ known = null; throw e; \}\)/.test(huntJs) && huntJs.includes('t.twin || t.versionOf'));
  check('opening an album counts as its door, found eggs stop blinking, and the loop count survives a song page', /doors\.add\(audio\.dataset\.id\)/.test(read('js/album.js')) && cat.worlds.every((w) => read('album/' + w.id + '.html').includes('data-id="' + w.id + '"')) && huntJs.includes("n.classList.toggle('egg', on)") && huntJs.includes("'rb-loops'"));
  check('a door looked at gives the color back, the boot shows with motion off, and the heartbeat survives a phone', entJs.includes('eraBefore') && entJs.includes("choices([['Continue', transmission]])") && entJs.includes("ctx.state === 'suspended'") && entJs.includes('if (!Audio)') && site.includes('else restEra();') && read('js/dialogue.js').includes('threshold: 0 }'));
  const slugOf = Object.fromEntries(Object.entries(lk).map(([sl, t]) => [pageKey(t), sl]));
  const sides = cat.pairs.flatMap((p) => [p.a, p.b]);
  check('no song reaches the player without an address, and every pair plays the full song when there is one', site.includes('if (!track.src)') && sides.every((x) => x.src && (!existsSync('audio/' + slugOf[pageKey(x.title)] + '.mp3') || x.src === '/audio/' + slugOf[pageKey(x.title)] + '.mp3')), sides.filter((x) => !x.src || !x.src.startsWith('/audio/')).map((x) => x.title).join(', '));
}

// The house rules that keep the documents and the pull requests honest.
// The review's list and the commit rule's list are one list now, kept in scripts/filth.mjs.
const FILTHY_TITLE = new RegExp(read('scripts/filth.mjs').match(/export const STRONG = \/(.+)\/i;/)[1], 'i');
const gate = ({ merged, body }) => verdict([{ number: 1, merged_at: merged ? '2026-12-31T00:00:00Z' : null, base: { ref: 'main' }, body, user: { login: 'someone' } }]);
const gateNone = verdict([]);
const gateBot = verdict([], 'dependabot[bot]');
const storyNumbers = [...read('docs/USER-STORIES.md').matchAll(/^### (\d+)\. /gm)].map((m) => Number(m[1])).sort((a, b) => a - b);
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const spell = (n) => (n < 20 ? WORDS[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + WORDS[n % 10] : ''));
check('the user stories are numbered once each with no gap', storyNumbers.length > 0 && storyNumbers.every((n, i) => n === i + 1), storyNumbers.join(' '));
check('the README counts the user stories right', read('README.md').toLowerCase().includes('all ' + spell(storyNumbers.length) + ' stories'), 'there are ' + storyNumbers.length);
const { STORIES, ELSEWHERE } = await import('./stories.mjs');
const walked = [...STORIES.flatMap((s) => s.numbers), ...Object.keys(ELSEWHERE).map(Number)];
check('every user story has a browser test, or says what proves it instead, and no test walks a story that is not written', storyNumbers.every((n) => walked.includes(n)) && walked.every((n) => storyNumbers.includes(n)));
check('the browser tests run on every pull request and never reach the real database', read('.github/workflows/ci.yml').includes('npm run test:stories') && /u\.origin !== base/.test(read('scripts/stories.mjs')));
check('every user story says who it serves, when it is done and where it stands', read('docs/USER-STORIES.md').split(/^### \d+\. /m).slice(1).every((s) => ['- Served by:', '- Done when:', '- Status:'].every((k) => s.includes(k))));
check('main is gated: CI and the release both refuse a change that skipped the pull request', /name: Came through a pull request[\s\S]*node scripts\/gate\.mjs/.test(read('.github/workflows/ci.yml')) && read('.github/workflows/release.yml').indexOf('node scripts/gate.mjs') > 0 && read('.github/workflows/release.yml').indexOf('node scripts/gate.mjs') < read('.github/workflows/release.yml').indexOf('gh release create'));
check('the gate lets a merged pull request with an issue through and stops everything else', gate({ merged: true, body: 'Closes #1' }) === '' && gate({ merged: true, body: 'tidy' }).includes('closes no issue') && gate({ merged: false, body: 'Closes #1' }).includes('merged pull request') && gateNone.includes('merged pull request') && gateBot === '');
// Maki's order, Thursday, December 31st, 2026: the counts up top, and a way to share from every page to every platform.
const SHARE_TO = ['X', 'Facebook', 'Threads', 'Bluesky', 'Reddit', 'LinkedIn', 'Pinterest', 'Tumblr', 'WhatsApp', 'Telegram', 'Email', 'Text message'];
const everyPage = [html, ...written.map((f) => read(f))];
check('every page but the wrong-door page has one share button that opens a menu: the copy button and every platform by name, as plain links', everyPage.filter((t) => !t.includes('<title>Wrong Door')).every((t) => t.split('id="share-menu"').length === 2 && /<summary class="chip" aria-label="Share" title="Share"><svg class="ico"/.test(t) && SHARE_TO.every((n) => t.includes('aria-label="Share: ' + n + '"><svg class="ico"') && t.includes('</svg><span>' + n + '</span></a>')) && /id="copy"[^>]*>[\s\S]*?<span>Copy link<\/span>/.test(t) && (t.match(/class="chip" aria-label="Share: /g) || []).length === 0), written.filter((f) => f !== '404.html' && read(f).split('id="share-menu"').length !== 2).slice(0, 3).join(', '));
check('the share row loads nothing: every entry is a plain link', everyPage.every((t) => !/<(script|img|iframe)[^>]+(twitter|facebook|threads|bsky|reddit|linkedin|pinterest|tumblr|wa\.me|t\.me)/.test(t)));
check('visits, plays and total reach lead the home page, and stay hidden until they are read', html.indexOf('id="counts"') > 0 && html.indexOf('id="counts"') < html.indexOf('id="worlds"') && /<section id="counts"[^>]*hidden/.test(html) && ['c-visits', 'c-plays', 'c-reach'].every((id) => html.includes('id="' + id + '"></b>')) && js.includes("$('counts').hidden = false"));
// Every script a browser or the robots run has to parse. A typo in one of them must not reach the live site.
const parses = (f) => { try { execSync((f.endsWith('.py') ? 'python3 -c "import ast, sys; ast.parse(open(sys.argv[1]).read())" ' : 'node --check ') + f, { stdio: 'pipe' }); return true; } catch { return false; } };
const everyScript = [...readdirSync('js').map((f) => 'js/' + f), ...readdirSync('scripts').map((f) => 'scripts/' + f)];
check('every script parses', everyScript.every(parses), everyScript.filter((f) => !parses(f)).join(', '));
check('CI checks every script, the review reads every page, and a long thread does not break it', read('.github/workflows/ci.yml').includes('for f in js/*.js scripts/*.mjs; do node --check') && read('scripts/review.mjs').includes("'*.html' s css js data vercel.json") && read('scripts/review.mjs').includes('--paginate --slurp`)).flat()'));
check('the example title in the guide passes its own rule', FILTHY_TITLE.test((read('CLAUDE.md').match(/"Stop the player[^"]+"/) || [''])[0]));
check('the smoke test opens the signal log and its numbers', read('scripts/smoke.mjs').includes("'/data/stats.json'") && read('scripts/smoke.mjs').includes("get('/stats')"));
{
  const { boring } = await import('./filth.mjs');
  const dull = ['Fix player', 'Update the stats page and the docs', 'Pitch the damn tent: The Fractured Carnival gets its own page, fourteen tickets, no refunds', 'Fix the fucking player'];
  check('a boring commit message fails: no real curse, too short, or a bare changelog line', dull.every((m) => boring(m) !== ''), dull.filter((m) => boring(m) === '').join(' / '));
  const { stale } = await import('./filth.mjs');
  const past = ['Stop the fucking player screaming at people, you walnut, admit one at the door', 'Teach the fucking tent to move with a sheen and some stars, loop twelve twenty one'];
  check('entertaining passes without a curse word: an emoji or nonsense is enough, a dry line still fails', boring('The play button finally does a thing when you poke it, no cap, fr fr, skibidi') === '' && boring('The play button finally does a thing when you poke it and that is all') !== '');
  check('a rerun fails: the same curse as the last five commits, or the same opening words', stale('Make the fucking dock quieter than a mime in a library, ticket seventeen', past) !== '' && stale('Teach the fucking tent a brand new shitty trick with the curtains, door nine', past) !== '' && stale('Bolt the Glitch switch open like a pissed off raccoon in a vending machine', past) === '');
  check('the example title in the guide is filthy enough to ship', boring((read('CLAUDE.md').match(/"Stop the player[^"]+"/) || [''])[0]) === '');
  check('the review fails a boring title and every boring commit on the branch', /boring\(PR_TITLE\)/.test(read('scripts/review.mjs')) && /git log --no-merges --format=%s/.test(read('scripts/review.mjs')));
}
check('a clean pull request title still fails the review', read('scripts/review.mjs').includes('FILTHY.test(PR_TITLE)') && read('.github/workflows/ci.yml').includes('PR_TITLE: ${{ github.event.pull_request.title }}') && read('CLAUDE.md').includes('A clean commit message is a bug') && ['Fix player', 'Update the README'].every((t) => !FILTHY_TITLE.test(t)) && ['Stop the goddamn player lying', 'Unfuck the sky'].every((t) => FILTHY_TITLE.test(t)));
check('the guide and the README both say the issues are worked first, with no debt, asking Kairo for what only he has', read('CLAUDE.md').includes('## Every session starts with the issues') && read('CLAUDE.md').includes('Leave no debt') && read('CLAUDE.md').includes('Ask Kairo for what only he has') && /open issues are the to-do list/.test(read('README.md')) && read('README.md').includes('asks him'));
check('every row on the wish list that names an issue names it by number', read('docs/WISHLIST.md').split('\n').filter((l) => l.startsWith('|') && /\(issues? /.test(l)).every((l) => /#\d+/.test(l)));
check('a pull request still has to close an issue', read('.github/pull_request_template.md').includes('Closes #') && /closes\|fixes\|resolves/.test(read('scripts/review.mjs')) && read('scripts/review.mjs').includes('blockers.push') && /Closes #N/.test(read('CLAUDE.md')) && read('CLAUDE.md').includes('No issue, no pull request'));

// Touch, keyboard and high contrast (issues #252 and #279).
const sheet = read('css/site.css'), siteJs = read('js/site.js'), huntJs = read('js/hunt.js');
check('no control in the stylesheet is under 48 pixels tall', [...sheet.matchAll(/min-height:([\d.]+)px/g)].every((m) => Number(m[1]) >= 48) && ['.top nav a', '.hud-out', '.jump a', '.t-page', '.t-play', 'input[type=range]'].every((s) => sheet.split('}').some((rule) => rule.includes(s) && /height:48px/.test(rule))));
const frames = [...sheet.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]);
check('no two animations share a name, because the second would quietly cancel the first', new Set(frames).size === frames.length);
check('both bars show in high contrast', /\.xp-fill,\.bar::after\{forced-color-adjust:none/.test(sheet));
check('a picture stops being a button once its secret is found', huntJs.includes("n.removeAttribute('role'); n.removeAttribute('tabindex')") && huntJs.includes('const tapped = () => { find(x); hide(x, false); };'));
check('leaving the worlds by keyboard puts the sky back', siteJs.includes("grid.addEventListener('focusout'"));
// An album stays on the side the listener chose (issue #281).
check('the next song follows a flip', siteJs.includes('const line = queue.map(') && siteJs.includes('autoplay: audio.ended, queue: line'));
check('no lock line has a quote that never closes', Object.values(locks).every((l) => (l.line.match(/"/g) || []).length % 2 === 0), Object.keys(locks).filter((s) => (locks[s].line.match(/"/g) || []).length % 2).join(', '));
// Gemini Frank's third read (issue #289): one sum for both pages, no name written through the counter, found videos play here.
check('the home page and the stats page add reach with the same function', /reach\(log, live\)/.test(read('js/site.js')) && /reach\(s, live\)/.test(read('js/stats.js')) && !/live\.plays\.reduce/.test(read('js/site.js') + read('js/stats.js')));
check('the counts strip falls back to the last reading when the database is quiet', read('js/site.js').includes('if (!live && !log) return;'));
check('a play is only shown for a song with a short link', read('js/plays.js').includes('Object.hasOwn(links, p.slug)'));
{
  const sql = read('supabase/schema.sql');
  const unseeded = Object.keys(json('data/links.json')).filter((k) => !sql.includes("('" + k + "')"));
  check('the database lists every song, and a play can only add to a listed one', unseeded.length === 0 && /update public\.realitybends_plays set plays = plays \+ 1 where slug = song/.test(sql) && !/insert into public\.realitybends_plays \(slug, plays\)/.test(sql), unseeded.join(', '));
}
check('a found video plays on the site, not on YouTube', !/opens on YouTube/.test(read('js/find.js')) && !/youtu\.be/.test(read('js/find.js')));
// Gemini Frank's third read, the three that needed no ruling (issue #290).
check('a flip takes the head with it, so a share sends the song that is showing', /link\[rel=\\?"canonical\\?"\]/.test(read('js/song.js')) && read('js/song.js').includes("meta[property^=") && read('js/song.js').includes('application/ld+json'));
{
  const rows = [...html.split('<section id="co-op"')[1].split('</section>')[0].matchAll(/data-play="([^"]+)"/g)].map((m) => m[1]);
  const missing = made.list.filter((s) => s.credit && !rows.includes(s.title)).map((s) => s.title);
  check('every joint song is a row in Co-op that plays it', missing.length === 0, missing.join(', '));
}
{
  const pages = ['index.html', ...written], find = json('data/find.json'), sheet = json('data/lines.json');
  const { prepare, search, readLines, lineWith, words } = await import('../js/find.js');
  const way = (html.match(/<!-- way:start[^>]*-->\n([\s\S]*?)\n<!-- way:end -->/) || [])[1];
  check('the magnifying glass and its dialog are on every page, the same everywhere, and Find in the menu opens it', !!way && /<dialog class="way" id="way" aria-labelledby="find-h">/.test(way) && pages.every((f) => { const t = read(f); return t.split('id="way"').length === 2 && t.includes(way) && /<nav aria-label="Menu">[\s\S]*?data-way>Find</.test(t); }));
  const places = [...read('sitemap.xml').matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]).filter((p) => !existsSync('s' + p + '.html'));
  check('the map leads to every page that is not a song, and to the sign-up', places.length > 15 && [...places, '/#party'].every((p) => way.includes('href="' + p + '"')), places.filter((p) => !way.includes('href="' + p + '"')).join(', '));
  check('every home page section the map points at is there', [...way.matchAll(/href="\/#([a-z-]+)"/g)].every((m) => html.includes('id="' + m[1] + '"')));
  check('the search is over a photograph of his', [...read('css/site.css').matchAll(/--way-shot:url\("\.\.\/(img\/photos\/[a-z-]+\.webp)"\)/g)].filter((m) => existsSync(m[1])).length === 2);
  const starts = (q, w) => w.startsWith(q) || (q.length > 3 && w.includes(q)), first = (q) => search(words(q), prepare(find), starts).map((e) => e.title);
  check('the search finds a song by half a title, by its old spelling and by its number, and finds the photo pages', first('player 1').length >= 5 && first('echoes of tomorrow').includes('Echos Of Tomorrow') && first('riddle').includes('Riddle Of The Dead') && first('pets').includes('The Rest of the Party'));
  check('the search finds a song by a line of its words', lineWith(words('this controller shines so bright'), readLines(sheet.destiny)) === 'This controller shines so bright' && lineWith(words('holding tight this controller'), readLines(sheet.destiny)) !== null && lineWith(words('not in any song of his'), readLines(sheet.destiny)) === null);
  check('nothing typed into the search leaves the browser', !/fetch|sendBeacon|XMLHttp/.test(read('js/find.js')) && (read('js/way.js').match(/fetch\('[^']+'\)/g) || []).join() === "fetch('/data/find.json'),fetch('/data/lines.json')");
}
// The bug batch of December 31st: early prizes, the entrance over a video, and sign-ups by day.
check('a lock opened before the lists land still earns its prize', /know\(\)\.then\(catchUp\)/.test(read('js/hunt.js')));
check('the entrance keeps its heartbeat out when a video is on the screen', siteJs.includes("!audio.paused || !$('tv').hidden"));
check('sign-ups by day have one shape and are drawn in the one time section', read('js/plays.js').includes('joined: d.joined ?? d.n') && /joinedOn\[r\.day\]/.test(read('js/stats.js')) && read('.claude/skills/stats-sync/SKILL.md').includes('as joined') && !/st-joined/.test(read('scripts/pages.mjs')));
// The documents agree with the database and the page (issue #256).
{
  const sql = read('supabase/schema.sql'), backend = read('docs/BACKEND.md');
  const things = [...sql.matchAll(/create table (?:if not exists )?public\.(\w+)/g), ...sql.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]);
  const unsaid = [...new Set(things)].filter((t) => !backend.includes(t));
  check('the backend page names every table and function in the schema', things.length > 0 && unsaid.length === 0, unsaid.join(', '));
  const docs = ['README.md', 'CLAUDE.md', ...readdirSync('docs').filter((f) => f.endsWith('.md')).map((f) => 'docs/' + f)];
  const stale = docs.filter((f) => /three-file|It is three files|one sign-up table|is two tables|There is no store link|needs a rebase|key in `js\/site\.js`/i.test(read(f)));
  check('no document repeats a line the site outgrew', stale.length === 0, stale.join(', '));
  check('no story counts the paintings by hand', !/\b(seventeen|eighteen|\d+) paintings\b/i.test(read('docs/USER-STORIES.md')));
}
// The heading face (issue #304): one name in the stylesheet, the kit, the credits and the preload, and its file is in the repository.
{
  const face = (read('css/site.css').match(/--display:"([^"]+)"/) || [])[1] || '', file = (html.match(/rel="preload" href="fonts\/([^"]+)"/) || [])[1] || '';
  check('the heading face is one name everywhere and its file exists', face === 'Poiret One' && read('BRAND-KIT.md').includes('**' + face + '**') && read('docs/CREDITS.md').includes('**' + face + '**') && read('fonts/README.md').includes(face) && existsSync('fonts/' + file) && read('css/site.css').includes(file) && !/Cinzel Decorative|cinzel-decorative/.test(read('css/site.css') + html + read('scripts/pages.mjs')));
  check('headings are not set bold in a face with one weight', /h1,h2,h3\{font-family:var\(--display\);font-weight:400;/.test(read('css/site.css')) && !/font:[5-9]00 [^;]*var\(--display\)/.test(read('css/site.css')));
}
// Purple curtains, a nebula sky and a menu pointer (Maki's order, December 31st, 2026).
{
  const css = read('css/site.css'), hex = (name) => (css.match(new RegExp('--' + name + ':(#[0-9A-Fa-f]{6})')) || [])[1] || '#000000';
  const purple = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return b > r && r > g; };
  check('the curtains are purple, and the kit says the same colors', ['velvet', 'blood', 'wine'].every((n) => purple(hex(n)) && read('BRAND-KIT.md').toLowerCase().includes(hex(n).toLowerCase())) && !/red velvet|velvet red/i.test(read('BRAND-KIT.md') + read('docs/SPEC.md') + read('docs/HANDOFF.md')));
  check('the curtains are drawn drapes under a swagged valance, and the files are here', ['drape', 'valance', 'star'].every((n) => existsSync('img/ui/' + n + '.svg') && css.includes('img/ui/' + n + '.svg')) && /5A1FA8/.test(read('img/ui/drape.svg')));
  check('frames are rounded, not cut', /--notch:inset\(0 round/.test(css) && /--ticket:inset\(0 round/.test(css) && !/--(notch|ticket):polygon/.test(css));
  check('the pages in his own voice are in a hand, and the file is here', /--hand:"Caveat"/.test(css) && existsSync('fonts/caveat-small-500-normal.woff2') && /:is\(#manifesto,#journal\)[^{]*\{font-family:var\(--hand\)/.test(css) && read('BRAND-KIT.md').includes('**Caveat**') && read('docs/CREDITS.md').includes('**Caveat**'));
  // Kairo's call on December 28th and again on December 31st, 2026: bottom left, on every page, while you scroll.
  check('the level meter is fixed in the bottom left corner, above the player bar', /\.xp\{position:fixed;[^}]*left:max\(4px[^}]*bottom:calc\(var\(--hud-h\)/.test(css) && !/\.xp\{position:absolute/.test(css));
  check('the logo glitches by itself only when motion is allowed', /prefers-reduced-motion:no-preference\)\{\.logo::before\{animation:blip-a/.test(css));
  check('the sky is a nebula of at least five clouds behind the page', (css.match(/body::after\{[\s\S]*?\}/) || [''])[0].split('radial-gradient(').length > 14 && /The nebula:/.test(css));
  check('the stage buttons and status tiles get a menu pointer that holds still when motion is off', /:is\(\.stage \.btn,\.big-counts a\):is\(:hover,:focus-visible\)::before/.test(css) && /prefers-reduced-motion:reduce\)\{:is\(\.stage \.btn,\.big-counts a\)::before\{animation:none\}/.test(css));
}
// Scenery and jewel tones (issue #263).
{
  const css = read('css/site.css'), shots = [...css.matchAll(/#([a-z-]+)\.scene\{--shot:url\("\.\.\/([^"]+)"\);--tint:var\(--([a-z]+)\)\}/g)].map((m) => ({ id: m[1], src: m[2], tint: m[3] }));
  const his = galleries.flatMap((g) => g.photos.map((f) => f.src));
  check('every picture behind a section exists and is one of his photographs', shots.length >= 6 && shots.every((x) => existsSync(x.src) && his.includes(x.src)), shots.filter((x) => !his.includes(x.src)).map((x) => x.src).join(', '));
  check('every section with scenery is on the page, and every tint is a jewel in the kit', shots.every((x) => new RegExp('<section id="' + x.id + '" class="[^"]*\\bscene\\b').test(html) && css.includes('--' + x.tint + ':#') && read('BRAND-KIT.md').includes('`--' + x.tint + '`')));
  check('the scenery stays still with motion off and steps aside in forced colors', /@supports \(animation-timeline:view\(\)\)\{@media \(prefers-reduced-motion:no-preference\)\{\.scene::before/.test(css) && /forced-colors:active\)\{\.scene::before\{display:none\}/.test(css));
}
// Visits are never a bare zero while the host's log has pages in it (issue: the tile said 0 beside a reach of 51,674).
{
  const sig = read('js/signal.js'), fold = sig.match(/export const visits = (\(log, live\) => [^\n]+);/);
  const visits = fold ? new Function('return ' + fold[1])() : () => NaN;
  const log = JSON.parse(read('data/stats.json'));
  check('the visits number folds the host log with the page counter', visits(log, { visits: ((log.signal && log.signal.visits) || 0) + 7 }) === log.pages + 7 && visits(log, { visits: 0 }) === log.pages && visits(log, null) === log.pages && visits(null, { visits: 7 }) === 7 && visits(null, null) === 0);
  check('the host log has pages, so the visits tile cannot read zero', log.pages > 0 && visits(log, { visits: 0 }) > 0);
  check('every page that prints visits uses the one fold', /c-visits'\)\.textContent = n\(visits\(log, live\)\)/.test(read('js/site.js')) && /pair\('Visits', visits\(s, live\)\)/.test(read('js/stats.js')) && /const seen = visits\(log, live\)/.test(sig) && /draw\(out, parts\(log, live\)\)/.test(sig) && !/live\.visits/.test(read('js/site.js')));
  check('every update the public can reach names its rows, or Supabase refuses it and the counter sits at zero', (read('supabase/schema.sql').match(/^\s*update public\.\w+ set [^;]+;/gm) || []).every((u) => /\swhere\s/.test(u)) && /update public\.realitybends_signal set [^;]+;/.test(read('supabase/schema.sql')));
}

// The numbers always pass a sanity check, whatever the database or the daily reading says (Maki, Thursday, December 31st, 2026).
{
  const sig = read('js/signal.js'), pl = read('js/plays.js'), log = JSON.parse(read('data/stats.json'));
  const visits = new Function('return ' + sig.match(/export const visits = (\(log, live\) => [^\n]+);/)[1])();
  const here = new Function('return ' + pl.match(/export const here = (\(live\) => [^\n]+);/)[1])();
  const played = new Function('here', 'return ' + pl.match(/export const played = (\(log, live\) => [^\n]+);/)[1])(here);
  const reach = new Function('visits', 'played', 'return ' + pl.match(/export const reach = (\(log, live\) => [^\n]+);/)[1])(visits, played);
  const whole = (x) => Number.isInteger(x) && x >= 0;
  const lives = [null, { visits: 0, plays: [] }, { visits: 7, plays: [{ slug: 'a', plays: 3 }, { slug: 'b', plays: 2 }] }, { visits: 1e6, plays: [{ slug: 'a', plays: 1e5 }] }];
  check('every folded number is a whole number that is never negative', [log, null].every((l) => lives.every((v) => [visits(l, v), played(l, v), reach(l, v)].every(whole))));
  check('total reach is never smaller than visits plus songs played', lives.every((v) => reach(log, v) >= visits(log, v) + played(log, v) && reach(log, v) >= log.total));
  check('one more visit or one more play moves the totals by exactly one', reach(log, { visits: 1e6 + 8, plays: [] }) - reach(log, { visits: 1e6 + 7, plays: [] }) === 1 && visits(log, { visits: 1e6 + 8 }) - visits(log, { visits: 1e6 + 7 }) === 1 && played(log, { plays: [{ plays: 4 }] }) - played(log, { plays: [{ plays: 3 }] }) === 1);
  const out = log.plays_elsewhere || [], names = out.map((r) => r.service);
  check('songs played adds every service that was read to the plays on this site, once each', out.length > 0 && new Set(names).size === names.length && out.every((r) => r.service && whole(r.plays) && !Number.isNaN(Date.parse(r.read))) && played(log, lives[2]) === out.reduce((n, r) => n + r.plays, 0) + 5 && played(log, null) === out.reduce((n, r) => n + r.plays, 0));
  check('the home tile and the stats page both use that one sum', read('js/site.js').split('played(log, live)').length === 3 && /pair\('Songs played', played\(s, live\)\)/.test(read('js/stats.js')));
  const add = (rows) => rows.reduce((n, r) => n + r.requests, 0);
  check('the daily reading agrees with itself: pages inside the total, days, countries and answers each add up to it or less', whole(log.total) && whole(log.pages) && log.pages <= log.total && add(log.days) === log.total && add(log.answers) === log.total && add(log.countries) <= log.total && add(log.top_pages) <= log.pages && !Number.isNaN(Date.parse(log.read)) && Date.parse(log.read) >= Date.parse(log.since));
}

// What moves on the stage stands still for anyone who asked for less motion, and is hidden from screen readers.
check('the stage effects respect reduced motion and say nothing to a screen reader', /<div class="sparks" aria-hidden="true">/.test(html) && /<div class="eq" aria-hidden="true">/.test(html) && !/^\.(sparks|eq) i\{[^}]*animation:/m.test(read('css/site.css')) && /prefers-reduced-motion: reduce\)'\)\.matches\) return;/.test(read('js/site.js')) && !/class="diamonds"[^>]*>[^<]/.test(html));

check('two of his skies hang behind the title, one for each side of the Glitch, and both are his own files', /\.stage-copy::before\{background-image:url\("\.\.\/img\/kairo\/river-dusk\.webp"\)/.test(read('css/site.css')) && /\.stage-copy::after\{background-image:url\("\.\.\/img\/kairo\/violet-sky\.webp"\)/.test(read('css/site.css')) && /\.fractured \.stage-copy::before\{opacity:0/.test(read('css/site.css')) && existsSync('img/kairo/river-dusk.webp') && existsSync('img/kairo/violet-sky.webp'));
check('the fractured side is the warm half of the wheel, with drapes of its own', /:root\.fractured\{--velvet:#7A1020;--blood:#C23A1E/.test(read('css/site.css')) && existsSync('img/ui/drape-ember.svg') && existsSync('img/ui/valance-ember.svg') && !/#(5A1FA8|3B0F6E|4A1689)/i.test(read('img/ui/drape-ember.svg') + read('img/ui/valance-ember.svg')));
check('the two skies hang in the gallery too, and every gallery photograph opens its own full file', ['river-dusk', 'violet-sky'].every((n) => html.includes('<a class="full" href="img/kairo/' + n + '.webp"><img src="img/kairo/' + n + '.webp"')) && (() => { const lis = [...html.matchAll(/<ul class="shots[\s\S]*?<\/ul>/g)].flatMap((u) => [...u[0].matchAll(/<li(?: data-side="(?:dark|light)")?>([\s\S]*?)<\/li>/g)].map((l) => l[1])).filter((l) => /<img /.test(l)); return lis.length > 20 && lis.every((l) => { const m = l.match(/^<a class="full" href="([^"]+)"><img src="([^"]+)"/); return m && m[1] === m[2] && existsSync(m[1]); }); })());
check('the living portrait only adds light: four layers hidden from screen readers, still under reduced motion, sparks from a script of its own', ['ks-halo', 'ks-violet', 'ks-palm'].every((k) => html.includes('<span class="' + k + '" aria-hidden="true">')) && /<canvas class="ks-sparks" aria-hidden="true">/.test(html) && !/^\.ks-[a-z]+\{[^}]*animation:/m.test(read('css/site.css')) && /prefers-reduced-motion: reduce\)'\)\.matches/.test(read('js/portrait.js')) && /IntersectionObserver/.test(read('js/portrait.js')) && html.includes('src="js/portrait.js"') && /class="vn-more"><a href="#manifesto">Read the manifesto</.test(html));
check('play always answers: never locked, starts the first song, and the bar says the tap landed', !/id="play"[^>]*disabled/.test(html) && /play\.addEventListener\('click', \(\) => \(now \? toggle\(\) : playFirst\(\)\)\)/.test(read('js/site.js')) && !/play\.disabled/.test(read('js/site.js')) && /id="hud-hint" role="status"/.test(html) && /Check that your phone is not on silent/.test(read('js/site.js')));
{
  const css = read('css/site.css'), shots = [...css.matchAll(/^#([a-z-]+)\.scene\{--shot:url\("\.\.\/(img\/[a-z]+\/[a-z-]+\.webp)"\)/gm)].map((m) => [m[1], m[2]]);
  const last = Object.fromEntries(shots), files = Object.values(last);
  const sections = [...html.matchAll(/<section[^>]*>/g)].map((m) => m[0]).filter((t) => !/class="stage"/.test(t));
  check('every section of the home page has a photograph of his behind it, and no photograph is used twice', sections.every((t) => /\bscene\b/.test(t) && last[(t.match(/id="([^"]+)"/) || [])[1]]) && new Set(files).size === files.length && files.every((f) => existsSync(f) && !html.includes(f)), sections.filter((t) => !/\bscene\b/.test(t) || !last[(t.match(/id="([^"]+)"/) || [])[1]]).join(' '));
}
check('photographs, world cards and covers hang level', /\.shots li:nth-child\(odd\),\.shots li:nth-child\(even\),\.world:nth-child\(odd\),\.world:nth-child\(even\),\.song-cover\{transform:none\}/.test(read('css/site.css').split('Straight frames')[1] || ''));
check('Lyrics and the Spotify link show on a phone, the loop egg survives a reset, and an album page learns the catalog before it scores', !/\.hud-out\{[^}]*display:none/.test(read('css/site.css')) && /if \(loops >= 2\)/.test(read('js/hunt.js')) && /sessionStorage\.removeItem\('rb-loops'\)/.test(read('js/hunt.js')) && /export const ready = \(\) => know\(\)/.test(read('js/hunt.js')) && /m\.ready\(\)\.then\(\(\) => m\)/.test(read('js/album.js')));
check('every heading on the home page is the same pair: a small label, then the title under it, with no class of its own', (() => { const hs = [...html.matchAll(/<h2\b([^>]*)>/g)].filter((m) => !/gate-h/.test(m[1])); return hs.length > 9 && hs.every((m) => !/class=/.test(m[1]) && /<p class="hud-label">[^<]+<\/p>\s*$/.test(html.slice(0, m.index))); })());
check('the player is one row of icons with the same face at rest and playing, and prints no words but the song, who made it and the small name under the cube', (() => { const dock = (html.match(/<div class="hud" id="hud"[\s\S]*?(?=<audio)/) || [''])[0]; const seen = dock.replace(/<[^>]*class="[^"]*\bsr\b[^"]*"[^>]*>[\s\S]*?<\/(p|span)>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#9654;/g, '').replace(/\s+/g, ' ').trim(); return /if \(!now && firstPair\) \{ const side = [^;]+; load\(/.test(read('js/site.js')) && seen === 'The Parallax Reality Bends Glitch' && !/hud-tray|hud-more|hud-tip/.test(html) && /class="hud-disc">\s*<img class="hud-cover"[^>]*>\s*<button type="button" id="play"/.test(dock) && ['words', 'full', 'play-mid', 'hud-repeat', 'hud-shuffle'].every((id) => new RegExp('id="' + id + '"[^>]*aria-label="[^"]+"').test(dock)) && /--hud-h:96px/.test(read('css/site.css')) && /\.hud-chip\{min-width:48px\}/.test(read('css/site.css')) && /\.hud-chip\{[^}]*background:none/.test(read('css/site.css')); })());
const { afterEnd } = await (async () => { const src = read('js/site.js').match(/export const afterEnd = ([^\n]+);/); return { afterEnd: src ? eval(src[1]) : null }; })();
check('when a song ends: play through takes the next in line, repeat plays it again, play once stops, shuffle picks from the pool', !!afterEnd && afterEnd('through', false, ['b', 'c'], []) === 'b' && afterEnd('through', false, [], []) === null && afterEnd('one', true, ['b'], ['x']) === 'again' && afterEnd('once', true, ['b'], ['x']) === null && afterEnd('through', true, ['b'], ['x', 'y'], () => 0.6) === 'y' && afterEnd('through', true, ['b'], []) === 'b');
check('the signal dial is the same sum as Total reach, and its rings and legend are the parts of that sum, one per source', (() => { const src = read('js/signal.js'); const v = src.match(/export const visits = ([^\n]+);/), p = src.match(/export const parts = ([\s\S]*?\n\};)/), r = read('js/plays.js'); if (!v || !p) return false; const visits = eval(v[1]); const parts = eval('(' + p[1].replace(/;$/, '') + ')'); const log = { total: 100, pages: 40, signal: { visits: 9 }, plays_elsewhere: [{ service: 'YouTube', plays: 5 }, { service: 'Suno', plays: 2 }] }; const sum = (l) => l.reduce((n, [, x]) => n + x, 0); const a = parts(log, { visits: 12 }, 4), b = parts(log, null); return sum(a) === 100 + 3 + 7 + 4 && sum(b) === 100 + 7 && sum(parts(log, { visits: 9 }, 0)) === 100 + 7 && a.length === 5 && a[0][1] === 60 && a.every((r, i) => !i || a[i - 1][1] >= r[1]) && parts(null, null).length === 0 && /drawSignal\(reach\(log, live\), parts\(log, live, here\(live\)\)\)/.test(read('js/site.js')) && /id="signal-key"/.test(html) && /\.ring-5,\.key-5/.test(read('css/site.css')); })());
// Gemini Frank's batch one: build gates.
const { execFileSync: runNode } = await import('node:child_process');
const { readdirSync: ls } = await import('node:fs');
check('every browser script and build script parses', [...ls('js').filter((f) => f.endsWith('.js')).map((f) => 'js/' + f), ...ls('scripts').filter((f) => f.endsWith('.mjs')).map((f) => 'scripts/' + f)].every((f) => { try { runNode(process.execPath, ['--check', f], { stdio: 'pipe' }); return true; } catch { console.error('    does not parse: ' + f); return false; } }));
const allPages = [...ls('.').filter((f) => f.endsWith('.html')), ...ls('s').map((f) => 's/' + f), ...ls('album').map((f) => 'album/' + f)].filter((f) => f.endsWith('.html'));
check('the store has one address, kept in data/site.json, and no build script types it', /^https:\/\/[a-z0-9-]+\.myshopify\.com$/.test(siteFile.storeUrl) && [...allPages, 'data/catalog.json', 'data/merch.json'].every((f) => (read(f).match(/https:\/\/[a-z0-9-]+\.myshopify\.com/g) || []).every((u) => u === siteFile.storeUrl)) && ls('scripts').filter((f) => f !== 'check.mjs').every((f) => !/[a-z0-9]\.myshopify\.com/.test(read('scripts/' + f))) && ls('js').every((f) => !read('js/' + f).includes('myshopify.com')));
check('every page has the tab icon, and the icon is a file of ours', existsSync('img/ui/rb-tab.png') && allPages.every((f) => read(f).includes('<link rel="icon" href="/img/ui/rb-tab.png" type="image/png">')));
check('the world color goes through the shared stylesheet helper, never straight onto the root element', ['js/site.js', 'js/song.js', 'js/entrance.js'].every((f) => /setEraColor\(/.test(read(f)) && !/(root|documentElement)\.style\.(setProperty|removeProperty|getPropertyValue)\('--era'/.test(read(f))) && /':root:root:root'/.test(read('js/styles.js')));
check('gallery photographs are shown as they are: nothing blends, dims or filters them on the straight side', [...html.matchAll(/<ul class="shots[\s\S]*?<\/ul>/g)].every((u) => !/class="shot"/.test(u[0])) && !/\.shots[^{}]*img[^{}]*\{[^}]*(mix-blend-mode|opacity:\.|filter:)/.test(read('css/site.css').replace(/[^{}]*fractured[^{}]*\{[^}]*\}/g, '').replace(/[^{}]*:hover[^{}]*\{[^}]*\}/g, '')));
check('the fractured side hangs its own photograph behind every section, each one a file of his used nowhere else, and nothing is hue-shifted to fake it', (() => { const css = read('css/site.css'); const b = [...css.matchAll(/:root\.fractured #([a-z-]+)\.scene\{--shot:url\("\.\.\/(img\/photos\/[a-z0-9-]+\.webp)"\)\}/g)]; const a = [...css.matchAll(/^#([a-z-]+)\.scene\{--shot:url\("\.\.\/(img\/[a-z]+\/[a-z0-9-]+\.webp)"\)/gm)]; const files = b.map((m) => m[2]); return b.length >= 14 && new Set(files).size === files.length && files.every((f) => existsSync(f) && !a.some((m) => m[2] === f)) && a.every((m) => b.some((x) => x[1] === m[1])) && !/\.fractured \.scene::before\{filter:hue-rotate/.test(css) && !/\.fractured \.(hero-art|portrait)\{[^}]*hue-rotate/.test(css); })());
check('early taps are not lost and the dial has one painter: the hunt drains a queue, the home page draws the signal once, and a flip before the catalog arrives is kept', /window\.__rbQueue = \[\]/.test(read('js/site.js')) && /const early = window\.__rbQueue \|\| \[\]; window\.__rbQueue = null/.test(read('js/hunt.js')) && /!\$\('counts'\)\) draw\(out/.test(read('js/signal.js')) && /root\.classList\.contains\('fractured'\) \? firstPair\.b : firstPair\.a/.test(read('js/site.js')) && /kept\.onended = null/.test(read('js/hunt.js')));
check('play and pause are drawn, Player One speaks in his own type inside the Journal, and section photographs wait until they are near', /class="ico-play"/.test(html) && /class="ico-pause"/.test(html) && !/play-ico'\)\.textContent/.test(read('js/site.js')) && /:not\(\.hud-label,\.vn-name,\.vn-text,\.note,\.start-row,\.sheet\)/.test(read('css/site.css')) && !/vn-line/.test(read('css/site.css')) && /@media \(scripting:enabled\)\{\.scene:not\(\.near\)::before\{background-image:none\}\}/.test(read('css/site.css')) && /classList\.add\('near'\)/.test(read('js/site.js')));
check('the header wears his mirrored RB logo, and the resting cube wears its silver and electric blue', existsSync('img/ui/rb-logo.webp') && /\.top \.mark\{[^}]*img\/ui\/rb-logo\.webp/.test(css) && /\[aria-checked=false\] \.cube-rings\{stroke:#DCE4F5\}/.test(css) && /\[aria-checked=false\] \.cube-lines\{stroke:#5B93FF\}/.test(css));
check('the Glitch is Metatron\'s cube: in the player, thirteen circles and seventy-eight lines, no word and no box, and a star that shows on the other side', (() => { const m = html.match(/<button type="button" id="flip" class="glitch-switch" role="switch"[^>]*aria-label="[^"]+"><svg class="cube"[^>]*aria-hidden="true"[^>]*>([\s\S]*?)<\/svg><span class="glitch-tag" aria-hidden="true">Glitch<\/span><\/button>\s*<audio/); if (!m) return false; const lines = (m[1].match(/class="cube-lines" d="([^"]+)"/) || ['', ''])[1]; return (m[1].match(/<circle /g) || []).length === 13 && (lines.match(/M/g) || []).length === 78 && (m[1].match(/class="cube-star"/g) || []).length === 2 && !/glitch-label|class="knob"|glitch-float/.test(html + css) && /\.cube\{width:52px;height:52px/.test(css) && /\.glitch-tag\{font:700 \.56rem\/1 ui-monospace[^}]*text-transform:uppercase/.test(css) && /\.hud \.glitch-switch,\.hud \.glitch-switch\[aria-checked=true\]\{[^}]*min-width:48px;[^}]*min-height:48px;[^}]*border:0;[^}]*background:none/.test(css) && /\.glitch-switch\[aria-checked=true\] \.cube-star\{opacity:1\}/.test(css) && /prefers-reduced-motion:no-preference\)\{\.cube\{animation/.test(css); })());
check('a world card is a door to its own page, and that page has its songs, its shelf and its merch', /el\('a', 'world'\); b\.href = '\/album\/' \+ w\.id/.test(read('js/site.js')) && !/id="quest"/.test(html) && json('data/catalog.json').worlds.every((w) => { const p = read('album/' + w.id + '.html'); return (!w.shop || (p.includes('href="' + w.shop + '"') && p.includes('href="' + w.cd + '"'))) && (p.match(/class="admit-play"/g) || []).length === w.tracks.length; }));
check('the fractured side has its own words: every straight line in data/carnival.json is on the home page, every twin is different, and none has an em dash', (() => { const c = JSON.parse(read('data/carnival.json')); const text = html.replace(/&amp;/g, '&').replace(/&#8209;/g, '\u2011'); const keys = Object.keys(c); return keys.length >= 30 && keys.every((a) => text.includes('>' + a + '<') && c[a] && c[a] !== a && !/\u2014/.test(c[a])) && /speak\(frac\)/.test(read('js/site.js')); })());
check('the Glitch switch is never locked, in the page or in the script', !/id="flip"[^>]*disabled/.test(html) && !/flip\.disabled = !/.test(read('js/site.js')) && /if \(!alt\.length\) \{ const on = !root\.classList\.contains\('fractured'\); setSide\(on\)/.test(read('js/site.js')));

// One picture, one frame: the portrait in the dialogue box is not the painting hanging right above it.
check('one painting, one frame: the hero painting hangs once above the plaque and no second face sits under it', html.split('class="hero-art"').length === 2 && !/vn-face/.test(html + read('css/site.css').split('Gemini pass three')[1]) && !existsSync('img/art/speaker.webp') && html.indexOf('class="hero-art"') > html.indexOf('class="wrap talk"') && html.indexOf('class="hero-art"') < html.indexOf('class="vn-box"'));
check('the plaque names him, and the dock waits quietly', /class="vn-name"><span class="vn-who">Player One<\/span> <span aria-hidden="true">&middot;<\/span> Kairo Sol</.test(html) && /n\.querySelector\('\.vn-who'\) \|\| n/.test(read('js/site.js')) && /id="hud-title">The Parallax</.test(html) && existsSync('img/ui/wave.svg'));
// The documents count nothing by hand (issue #282).
{
  const readme = read('README.md');
  const typed = ['README.md', 'docs/QA.md', 'docs/HANDOFF.md'].filter((f) => /\b\d+[ _]checks\b|checks-\d/.test(read(f)));
  check('no document types a count of checks', typed.length === 0, typed.join(', '));
  const dataFiles = readdirSync('data').filter((f) => f.endsWith('.json')).map((f) => 'data/' + f);
  const unnamed = dataFiles.filter((f) => !readme.includes('`' + f + '`'));
  check('the README names every data file', unnamed.length === 0, unnamed.join(', '));
  const cells = (readme.match(/^\| `[^|]+\|/gm) || []).flatMap((c) => c.match(/`[^`]+`/g) || []);
  const twice = [...new Set(cells.filter((c, i) => cells.indexOf(c) !== i))];
  check('the README file table names nothing twice', twice.length === 0, twice.join(', '));
  check('the README counts no paintings or photos by hand', !/\b(thirteen|seventeen|eighteen|nineteen|\d+) (of his )?(paintings|photos)\b/i.test(readme));
  const stale = read('docs/USER-STORIES.md').split('\n').filter((l) => /^- Status:/.test(l) && /#(244|245|246|247|252)\b/.test(l));
  check('no story reports a closed finding as open', stale.length === 0, stale.join(' / '));
  check('the copy deck has no stray script fragment and lists the Lyrics link', !/^- <script/m.test(read('docs/COPY.md')) && /^- Lyrics$/m.test(read('docs/COPY.md')));
}

check('an album page counts plays like every other player', read('js/album.js').includes('m.listen(audio)') && written.filter((f) => f.startsWith('album/')).every((f) => read(f).includes('data-plays=')));

const sheets = readdirSync('data/songs').filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => [f, read('data/songs/' + f)]);
const torn = sheets.filter(([, t]) => /^[A-Z'\u2019 ]{6,} [A-Z][a-z]+(?: [A-Z]+)*!?$/m.test(t) || /^break\n(?:all|the) /im.test(t) || /\S {2,}\S/.test(t.split('---').pop())).map(([f]) => f);
check('no lyric sheet has a shout that drops to small letters for a word, a line torn after Break, or a double space', torn.length === 0, torn.join(', '));

// Ways out, wrong doors and store pictures (issues #266 and #280).
const waysOut = everyPage.flatMap((t) => t.match(/<a [^>]*href="https?:\/\/[^>]*>/g) || []);
check('every link off the site opens in a new tab and says so', waysOut.length > 500 && waysOut.every((a) => a.includes('target="_blank"') && /rel="noopener[" ]/.test(a) && a.includes('aria-describedby="nt"')) && everyPage.every((t) => t.split('id="nt"').length === 2) && !/https?:\/\//.test(read('js/find.js')));
check('a retired link says it moved for good', v.redirects.every((r) => r.permanent === true));
check('a wrong address has a page of its own that leads back to the music', read('404.html').includes('href="/#worlds"') && !read('sitemap.xml').includes('404'));
const forSale = everyPage.flatMap((t) => (t.match(/<li class="slot[\s\S]*?<\/li>/g) || []).map((li) => [(li.match(/products\/([\w-]+)"/) || [])[1], (li.match(/src="\/?img\/merch\/([\w-]+)\.webp" width="480" height="480" loading="lazy" alt="[^"]{15,}"/) || [])[1]]));
check('everything for sale shows its own picture', forSale.length > 100 && forSale.every(([a, b]) => a === b && existsSync('img/merch/' + a + '.webp')) && readdirSync('img/merch').every((f) => forSale.some(([a]) => a + '.webp' === f)));

check('there is one sign-up form, and it comes before the worlds and every photo section', html.split('id="join"').length === 2 && ['worlds', 'journal', 'pets', 'photography'].every((id) => html.indexOf('id="join"') < html.indexOf('id="' + id + '"')));

// The road so far. His years are his own words; the albums date themselves from the catalog.
{
  const own = json('data/timeline.json'), road = read('timeline.html'), dated = albums.filter((w) => w.released), pics = own.flatMap((s) => (s.photos || []).map((x) => x.src));
  check('every stop he gave has a time, a title and a line', own.length > 0 && own.every((s) => s.id && s.when && s.title && s.line));
  check('every picture on the timeline exists, is described, and none is left behind', pics.every((f) => existsSync(f)) && own.flatMap((s) => s.photos || []).every((x) => x.alt.length >= 8) && readdirSync('img/timeline').map((f) => 'img/timeline/' + f).sort().join() === [...pics].sort().join());
  const ids = [...road.matchAll(/<li id="([^"]+)"/g)].map((m) => m[1]);
  check('every stop on the spiral jumps to its own line, and every album with a release date is a stop', ids.length === own.length + dated.length && ids.every((id) => road.includes('<a href="#' + id + '" aria-label=')) && dated.every((w) => ids.includes('w-' + w.id)));
  check('the timeline is linked from the journal and is in the sitemap', html.includes('href="/timeline"') && read('sitemap.xml').includes('/timeline</loc>'));
}

console.log(ok.map((n) => '  pass  ' + n).join('\n'));
// Sprint A, second pass (issues #315, #11, #290).
check('a visit the host log already holds is never counted a second time', /Math\.max\(0, \(live \? live\.visits \|\| 0 : 0\) - \(\(log && log\.signal && log\.signal\.visits\) \|\| 0\)\)/.test(read('js/signal.js')) && /Math\.max\(0, \(live \? live\.visits \|\| 0 : 0\) - \(\(log && log\.signal && log\.signal\.visits\) \|\| 0\)\)/.test(read('js/plays.js')));
check('his own words have a second self: every dialogue line, Journal paragraph and personal caption has a twin, every twin has a line to replace, and none repeats the straight one', (() => { const m = JSON.parse(read('data/mirror.json')), plain = (t) => t.replace(/&#8209;/g, '\u2011').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim(); const lines = [...html.matchAll(/<p class="vn-text"[^>]*>([^<]*)<\/p>/g)].map((x) => plain(x[1])); const prose = [...(html.match(/<div class="prose">[\s\S]*?<\/div>/) || [''])[0].matchAll(/<p(?: class="signed")?>([^<]+)<\/p>/g)].map((x) => plain(x[1])); const caps = [...html.matchAll(/<li data-side="(?:dark|light)">[\s\S]*?<\/li>/g)].map((x) => plain((x[0].match(/<span>([^<]+)<\/span>/) || ['', ''])[1])); const all = Object.entries({ ...m.lines, ...m.journal, ...m.captions }); return lines.length >= 14 && lines.every((t) => m.lines[t]) && prose.length >= 6 && prose.every((t) => m.journal[t]) && caps.length >= 40 && caps.every((t) => m.captions[t]) && Object.keys(m.lines).every((k) => lines.includes(k)) && Object.keys(m.journal).every((k) => prose.includes(k)) && Object.keys(m.captions).every((k) => html.includes('<span>' + k.replace(/&/g, '&amp;') + '</span>')) && all.every(([a, b]) => b && b !== a && !/[\u2014\u2013]/.test(b)) && all.every(([, b]) => !/Maki(?! at)|Franken|Satan/.test(b.replace(/Queen Maki/g, ''))) && /const SPEAKER = \['Player One', '\?\?\?'\]/.test(read('js/site.js')) && /export const say = /.test(read('js/dialogue.js')); })());
check('each side has its own photographs, every list has some on both sides, and nothing colors a photograph or a product', (() => { const lists = [...html.matchAll(/<ul class="(?:shots|posters)[^"]*">[\s\S]*?<\/ul>/g)].map((u) => [(u[0].match(/data-side="dark"/g) || []).length, (u[0].match(/data-side="light"/g) || []).length]).filter(([d, l]) => d + l > 0); const sheetNow = read('css/site.css'); return lists.length >= 8 && lists.every(([d, l]) => d > 0 && l > 0) && /:root:not\(\.fractured\) li\[data-side=dark\],:root\.fractured li\[data-side=light\]\{display:none\}/.test(sheetNow) && !/(^|[},])\.shot(?![\w-])[^{]*\{[^}]*(mix-blend-mode|color-mix)/m.test(sheetNow) && !/\.shot img\{[^}]*(filter|blend)/.test(sheetNow) && existsSync('img/ui/blood.svg') && /\.fractured :is\(\.shot,\.shots a\.full\)::after[^{]*\{[^}]*background:radial-gradient\(ellipse at center,transparent/.test(sheetNow) && /\.fractured \.shot::after\{background:url\("\.\.\/img\/ui\/blood\.svg"\)/.test(sheetNow) && (sheetNow.match(/blood\.svg/g) || []).length === 1; })());
check('the shadow has a creed of its own, one paragraph for each of his, with his own lyrics hidden in it, and his creed is still on the page word for word', (() => { const m = JSON.parse(read('data/mirror.json')), ps = ((html.match(/<div class="manifesto">[\s\S]*?<\/div>/) || [''])[0].match(/<p>/g) || []).length; return ps === 12 && m.manifesto.length === ps && m.manifesto.every((t) => t && !/[\u2014\u2013]/.test(t)) && Object.entries(m.manifesto_lyrics).length >= 6 && Object.entries(m.manifesto_lyrics).every(([line, slug]) => m.manifesto.some((t) => t.toLowerCase().includes(line.toLowerCase())) && read('data/songs/' + slug + '.md').toLowerCase().includes(line.toLowerCase())) && /Approved by Kairo word for word/.test(html) && /straight\.set\(e, \[\.\.\.e\.childNodes\]\)/.test(read('js/site.js')) && /e\.replaceChildren\(\.\.\.straight\.get\(e\)\)/.test(read('js/site.js')); })());
check('the route the signal has travelled is told in the shadow\'s words on the fractured side, for every place, with the same facts', (() => { const m = JSON.parse(read('data/mirror.json')).route, src = read('js/signal.js'); const places = [...src.matchAll(/\[[\d.]+, '([^']+)', '([^']+)'\]/g)].map((x) => [x[1], x[2]]); return places.length === 9 && places.every(([name, what]) => m.places[name] && m.places[name].startsWith(what) && m.places[name] !== what) && m.reached && m.next && m.dark && /export const shade = /.test(src) && /shade\(frac \? mirror\.route : null\)/.test(read('js/site.js')); })());
check('the Find me row is seven drawn icons for where Kairo is and one share button at the end, the share button opens the phone sheet or a menu, and no icon is stuck to an edge', (() => { const nav = (html.match(/<nav class="wrap share-host" aria-label="Reality Bends elsewhere">[\s\S]*?<\/nav>/) || [''])[0], mine = [...nav.matchAll(/<a href="[^"]+"[^>]*class="chip" aria-label="Reality Bends on ([^"]+)" title="[^"]+"><svg class="ico"[\s\S]*?<\/svg><\/a>/g)], sheetNow = read('css/site.css'), js = read('js/share.js'); return mine.length === 7 && /<p class="hud-label">Find me<\/p>/.test(nav) && /<li class="share-li"><details class="share-menu" id="share-menu"/.test(nav) && nav.lastIndexOf('class="share-li"') > nav.lastIndexOf('aria-label="Reality Bends on ') && !/id="share"/.test(html) && /if \(!navigator\.share\) return;\s*e\.preventDefault\(\);/.test(js) && /e\.key === 'Escape' && menu\.open/.test(js) && Object.keys(JSON.parse(read('data/icons.json'))).length >= 20 && /\.links\.mine \.chip\{[^}]*border-radius:50%/.test(sheetNow) && /\.chip\{[^}]*width:52px;height:52px/.test(sheetNow) && /\.share-to :is\(a,button\)\{[^}]*min-height:48px/.test(sheetNow) && /\.share-menu>summary\.chip,\.links\.mine \.share-menu>summary\.chip\{[^}]*border-radius:50%/.test(sheetNow) && /nav\.share-host \.links\.mine\{justify-content:center/.test(sheetNow) && /\.song-part\.share-host>\.share-menu>summary\{position:absolute;right:0/.test(sheetNow); })());
check('the host runs these checks before it publishes, so a failed check keeps the last good site up', JSON.parse(read('vercel.json')).buildCommand === 'node scripts/check.mjs' && JSON.parse(read('vercel.json')).outputDirectory === '.' && !/"dependencies"\s*:\s*\{\s*"/.test(read('package.json')));
check('a play button sits in the middle of the icon row, the row is centered, and it is the same button as the one on the cover', /id="full"[\s\S]*?<\/a>\s*<button type="button" class="hud-chip hud-mid-play" id="play-mid" aria-label="Play"><svg class="ico-play"[\s\S]*?<svg class="ico-pause"[\s\S]*?<\/button>\s*<button type="button" class="hud-chip" id="hud-repeat"/.test(html) && /\$\('play-mid'\)\.addEventListener\('click', \(\) => play\.click\(\)\)/.test(read('js/site.js')) && /\.hud-acts\{justify-content:center\}/.test(read('css/site.css')) && (read('js/site.js').match(/\$\('play-mid'\)\.setAttribute\('aria-label'/g) || []).length === 2);
check('the dial rings are whole, soft glows with a bead each, not bright half arcs', /\.ring\{fill:none;stroke-width:1;stroke-opacity:\.26\}/.test(read('css/site.css')) && /--g:color-mix\(in srgb,var\(--c\) 38%,#BDEFE6\)/.test(read('css/site.css')) && /'bead ring-' \+ \(i % 10\)/.test(read('js/signal.js')) && !/stroke-dasharray/.test(read('js/signal.js')));
check('the dial has ten ring colors, so no two sources share one', (() => { const sheetNow = read('css/site.css'), src = read('js/signal.js'); const colors = [...Array(10).keys()].map((i) => (sheetNow.match(new RegExp('\\.ring-' + i + ',\\.key-' + i + '\\{--c:var\\(--([a-z]+)\\)\\}')) || [])[1]); return colors.every(Boolean) && new Set(colors).size === 10 && /ring-' \+ \(i % 10\)/.test(src) && /key-' \+ \(i % 10\)/.test(src) && JSON.parse(read('data/stats.json')).plays_elsewhere.length + 3 <= 10; })());
check('every carnival twin has a plain line on the page to swap, and every label on the page has a twin', (() => { const twins = JSON.parse(read('data/carnival.json')), plain = (t) => t.replace(/&#8209;/g, '\u2011').replace(/&amp;/g, '&').trim(); const leaf = [...html.matchAll(/<(p|h2|span|a|button|summary)([^>]*class="[^"]*\b(hud-label|sub|lede)\b[^"]*"[^>]*|[^>]*id="start"[^>]*)>([^<]*)<\/\1>/g)].map((m) => plain(m[4])); const heads = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => plain(m[1])); const all = new Set([...leaf, ...heads]); const labels = [...html.matchAll(/<p class="hud-label"[^>]*>([^<]*)<\/p>/g)].map((m) => plain(m[1])).filter((t) => t && t !== 'Reality Bends & Maki' && t !== 'Player 1'); return Object.keys(twins).every((k) => all.has(k)) && labels.every((t) => t in twins) && Object.values(twins).every((t) => !/\u2014|\u2013/.test(t)); })());
check('the old icon addresses phones ask for by habit are answered, and the lines I wrote say earned and opened', (() => { const v = JSON.parse(read('vercel.json')).rewrites; return ['/favicon.ico', '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png'].every((s) => v.some((r) => r.source === s && existsSync(r.destination.slice(1)))) && !/unlocked\.'|'Unlocked: /.test(read('js/hunt.js')); })());
check('captions in a world color are lifted to read, the bar rows do not overlap, and handwriting stays on his prose', (() => { const sheetNow = read('css/site.css'); return /\.world i\{color:color-mix\(in srgb,var\(--c\) 68%,#fff\)\}/.test(sheetNow) && /\.slot i\{color:color-mix\(in srgb,var\(--r\) 72%,#fff\)\}/.test(sheetNow) && /\.hud-acts\{gap:\.35rem;margin-block:-4px 0\}/.test(sheetNow) && /:not\(\.hud-label,\.vn-name,\.vn-text,\.note,\.start-row,\.sheet\):not\(\.shots li,\.posters li\)/.test(sheetNow); })());
check('every page names one touch icon for a phone home screen, once, and it is a file of ours', allPages.every((f) => { const m = read(f).match(/<link rel="apple-touch-icon" href="\/([^"]+)">/g) || []; return m.length === 1 && existsSync(m[0].match(/href="\/([^"]+)"/)[1]); }));
check('the heartbeat line and the play button each have their own animation, and the cover shows on small phones', (() => { const sheetNow = read('css/site.css'); return (sheetNow.match(/@keyframes beat\{/g) || []).length === 1 && /@keyframes hud-beat\{/.test(sheetNow) && !/\.hud-cover\{display:none\}/.test(sheetNow); })());
check('a tap secret that sits on a gallery photograph is on the link, so it is found before the picture opens, and none sits on plain text', JSON.parse(read('data/secrets.json')).filter((x) => x.on === 'tap').every((x) => !/^img\[|^\.lede$/.test(x.at)) && ['log-puppy', 'sunset-mirror', 'violet-sky', 'campfire'].every((n) => JSON.parse(read('data/secrets.json')).some((x) => x.at === "a[href$='" + n + ".webp']") && html.includes('href="img/kairo/' + n + '.webp"')));
check('a wrong address is not listed by search engines and offers nothing to share', /<meta name="robots" content="noindex, follow">/.test(read('404.html')) && !/id="share"/.test(read('404.html')));
check('every jewel has an opposite on the fractured side, named as a token and not run through a hue filter', (() => { const sheetNow = read('css/site.css'), base = (sheetNow.match(/Jewel tones[^\n]*\n([^\n]*\n[^\n]*)/) || ['', ''])[1], other = (sheetNow.match(/:root\.fractured\{--velvet[^}]*\}/) || [''])[0]; const jewels = ['sapphire', 'amethyst', 'orchid', 'ruby', 'garnet', 'topaz', 'lagoon', 'violet', 'magenta']; const hex = (block, n) => (block.match(new RegExp('--' + n + ':(#[0-9A-Fa-f]{6})')) || [])[1]; return jewels.every((n) => hex(base, n) && hex(other, n) && hex(base, n).toLowerCase() !== hex(other, n).toLowerCase()) && jewels.every((n) => read('BRAND-KIT.md').includes('`--' + n + '`')) && !/\.fractured[^{]*\{[^}]*hue-rotate/.test(sheetNow); })());
check('a Glitch on a song page finds the same secret as the switch, and the lock screen is told which song is on', (() => { const songJs = read('js/song.js'), huntNow = read('js/hunt.js'), secrets = JSON.parse(read('data/secrets.json')); return secrets.some((x) => x.on === 'glitch') && /export const flipped = \(\) => did\('glitch'\);/.test(huntNow) && /const did = \(on\) => know\(\)\.then\(\(\) => book\.filter\(\(x\) => x\.on === on\)/.test(huntNow) && /book = secrets;/.test(huntNow) && /if \(push\) hunt\.then\(\(m\) => m\.flipped\(\)\)/.test(songJs) && /navigator\.mediaSession\.metadata = new MediaMetadata\(\{ title: text\('\.song-title'\)/.test(songJs) && /navigator\.mediaSession\.metadata = new MediaMetadata\(\{ title: track\.title/.test(read('js/site.js')); })());
check('an icon sits in the middle of its button in both link sets, and a cover that will not load steps aside for the play button', /\.links a\.chip\{display:inline-grid;place-items:center;justify-content:center\}/.test(read('css/site.css')) && /c\.onerror = \(\) => \{ c\.hidden = true; \};/.test(read('js/site.js')));
check('an album with no preview of its own plays its first track, and Destiny Player 1 is found under either spelling', /\(!r\.preview && r\.tracks && r\.tracks\[0\] && full\[key\(r\.tracks\[0\]\.title\)\]\)/.test(read('js/site.js')) && (c.aliases['Destiny Player 1'] || []).includes('Destiny Player One'));

// The game at /game, played by the rules with no screen. The dice are fixed, so it plays the same way every time.
{
  const game = json('data/game.json'), ids = c.worlds.map((w) => w.id).sort();
  const dice = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const levels = [...game.worlds, ...game.unders];
  const isThing = (ch) => ch !== '.' && ch !== '*' && !SOLID.has(ch);
  const reach = (map) => [...new Set(map.join('').replace(/[.*#~]/g, ''))].every((ch) => route(map, find(map, 'P'), find(map, ch), isThing));
  check('the game has a door, a map, three memories, two selves and a boss for every album', game.worlds.map((w) => w.id).sort().join() === ids.join() && game.worlds.every((w, i) => w.clues.length === 3 && w.foes.length === 2 && w.boss.gift && game.hub.map.join('').includes(String(i + 1))));
  check('everything in every reality of the game can be walked to', [game.hub.map, ...levels.map((w) => w.map)].every(reach) && levels.every((w) => ['P', 'a', 'b', 'B', 's', 'h', ...w.clues.map((l, i) => String(i + 1))].every((ch) => find(w.map, ch)) && w.map.every((r) => r.length === w.map[0].length)));
  check('every memory in the game is a real line from that song', levels.every((w) => w.clues.every((l) => read('data/songs/' + l.song + '.md').split('\n').includes(l.line))));
  const art = [...levels.flatMap((w) => ['tiles-' + w.id, w.boss.art, ...w.foes.map((f) => f.art)]), game.last.art, game.coder.art, 'people', 'wear', 'tiles-hub', 'folk', 'items', 'stub', 'coat-check', 'fishing', 'bench'];
  check('every picture in the game is there, and every song it plays', art.every((f) => existsSync('img/game/' + f + '.webp')) && [game.hub, game.last, game.coder, ...levels].every((w) => existsSync('audio/' + w.song + '.mp3')) && levels.every((w) => existsSync('audio/' + w.bossSong + '.mp3')));
  check('each frequency beats one, loses to one and ties itself, and a fractured boss turns that around', FREQS.every((a) => [false, true].every((flip) => FREQS.map((b) => match(a, b, flip)).sort().join() === '0.5,1,2')) && match('signal', 'static', false) === 2 && match('signal', 'static', true) === 0.5);
  // skill is how often the right answer is picked. 1 reads every clue, 0 picks at random.
  const fightOut = (save, kind, skill, roll) => {
    let f = startFight({ ...save, hp: maxHp(save) }, makeFoe(kind, save), roll), over;
    for (let i = 0; i < 200 && !over; i += 1) {
      const best = FREQS.find((q) => match(q, f.next, f.flipped) === 2);
      const r = turn(f, kind === 'last' ? 'listen' : f.hp < f.max * 0.35 && f.hearts ? 'heart' : roll() < skill ? best : FREQS[Math.floor(roll() * 3)], roll);
      f = r.fight; over = r.over;
    }
    return { over, xp: f.foe.xp };
  };
  // One trip around all nine. Gives back how many fights were lost, or -1 when somebody cannot be beaten at all.
  const around = (save, skill, roll) => {
    let losses = 0;
    for (const id of ids) for (const kind of ['echo', 'echo', 'boss']) {
      for (let tries = 0; tries < 50; tries += 1) { const r = fightOut(save, kind, skill, roll); if (r.over === 'won') { save.xp += r.xp; break; } losses += 1; if (tries === 49) return -1; const w = fightOut(save, 'wild', skill, roll); if (w.over === 'won') save.xp += w.xp; }
      if (kind === 'boss') save.cores = [...save.cores, id];
    }
    return fightOut(save, 'last', skill, roll).over === 'won' ? losses : -1;
  };
  const playAll = (seed, skill) => {
    const roll = dice(seed), first = { ...START }, losses = around(first, skill, roll), again = loopOn(first);
    // The other ending waits at the last door of the second loop. Reading him wins it. Mashing mostly does not, and that is the point of him.
    if (losses < 0 || around(again, skill, roll) < 0) return null;
    let asked = 0;
    while (asked < 20 && fightOut(again, 'coder', skill, roll).over !== 'won') asked += 1;
    return { losses, asked };
  };
  const sharp = Array.from({ length: 20 }, (_, i) => playAll(i * 7919 + 1, 1)), blind = Array.from({ length: 20 }, (_, i) => playAll(i * 7919 + 1, 0));
  const sum = (list) => list.reduce((n, r) => n + r.losses, 0);
  check('the game can be finished, reading it pays and guessing costs', [...sharp, ...blind].every(Boolean) && sum(sharp) <= 10 && sum(blind) > sum(sharp) * 3, sharp.every(Boolean) && blind.every(Boolean) ? sum(sharp) + ' and ' + sum(blind) + ' losses in 20 games' : 'a game never ended');
  const asked = (list) => list.reduce((n, r) => n + (r ? r.asked : 0), 0);
  check('the Programmer can be beaten by somebody who keeps up with him, and not by mashing', asked(sharp) <= 20 && asked(blind) > asked(sharp) * 3 + 20, asked(sharp) + ' and ' + asked(blind) + ' losses in 20 games');
  const done = { ...START, xp: 500, cores: ids, extra: ['page-17'], clues: ['page-17:1', 'unknown:1'], beaten: ['unknown:a', 'page-17:b'] };
  check('a new loop keeps Page 17 and clears the nine', loopOn(done).run === 1 && !loopOn(done).cores.length && loopOn(done).clues.join() === 'page-17:1' && loopOn(done).beaten.join() === 'page-17:b' && loopOn(done).extra.length === 1);
  check('every way down leads to one level under its own album, and back out', game.worlds.filter((w) => find(w.map, 'T')).map((w) => w.id).sort().join() === game.unders.map((u) => u.of).sort().join() && game.unders.every((u) => u.hatch && u.enter && u.quiet && !find(u.map, 'T')) && game.unders[0].id === 'page-17' && game.unders[0].clues.length === 7);
  // Only sagas that are already on the site. A saga's name is the one in the catalog, or the album's own, and every level under an album is part of that album's saga.
  check('the sagas in the game are the ones on the site, by name, and each one can be closed', game.sagas.every((s) => s.end && s.need.every((id) => levels.some((l) => l.id === id) && (() => { const w = c.worlds.find((a) => a.id === ((game.unders.find((u) => u.id === id) || {}).of || id)); return [w.saga, w.title].includes(s.name); })())) && c.worlds.filter((w) => w.saga).every((w) => game.sagas.some((s) => s.name === w.saga && s.need.includes(w.id))) && game.unders.every((u) => game.sagas.some((s) => s.need.includes(u.id) && s.need.includes(u.of))));
  check('every song a level under an album uses is on that album, so nothing unreleased gets in', game.unders.filter((u) => u.id !== 'page-17').every((u) => { const on = c.worlds.find((w) => w.id === u.of).tracks.map((t) => t.title), links = json('data/links.json'); return [u.song, u.bossSong, ...u.clues.map((l) => l.song)].every((s) => on.includes(links[s])); }));
  // The same fights with each pet along. Played by somebody who guesses, so there is room for help to show.
  const lost = (power) => { const roll = dice(99), save = { ...START, xp: 300 }; let n = 0; for (let i = 0; i < 400; i += 1) { let f = startFight({ ...save, hp: maxHp(save) }, makeFoe('boss', save), roll, power), over; while (!over) { const r = turn(f, power === 'tell' && f.isTold ? FREQS.find((q) => match(q, f.next, f.flipped) === 2) : FREQS[Math.floor(roll() * 3)], roll); f = { ...r.fight, isTold: r.said.some((e) => e.what === 'pet-tell') }; over = r.over; } n += over === 'lost' ? 1 : 0; } return n; };
  const alone = lost(''), helped = game.pets.map((p) => lost(p.power));
  check('every pet says what it does, does it, and it helps', game.pets.every((p) => p.does && p.power) && new Set(game.pets.map((p) => p.power)).size === 5 && helped.every((n) => n < alone), alone + ' losses alone, ' + helped.join(', ') + ' with a pet');
  check('every shirt in the mirror is real merch with somebody to earn it from', game.closet.wear.length === 7 && game.closet.wear.every((w) => merch.some((m) => m.handle === w.handle) && ['two', ...levels.map((l) => l.id)].includes(w.need)) && Boolean(find(game.hub.map, 'W')));
  check('the site counts the same nine realities the game has', REALMS.slice().sort().join() === ids.join() && levels.every((w) => slugs.includes(w.bossSong)) && slugs.includes(game.coder.song));
  const things = json('data/game-items.json'), item = (id) => things.items.find((i) => i.id === id), fresh = (more) => ({ ...structuredClone(START), ...more });
  check('everything Stub and the Coat Check have does something the game knows', things.items.length === new Set(things.items.map((i) => i.id)).size && things.items.every((i) => i.text && i.n > 0 && (i.kind === 'use' ? ['heal', 'hit', 'shield', 'flip', 'home'] : ['hit', 'strong', 'guard', 'hearts', 'luck', 'bait']).includes(i.does)) && things.coat.gifts.every((g, n, all) => item(g.id) && (!n || g.need >= all[n - 1].need)) && ['S', 'C'].every((ch) => find(game.hub.map, ch)));
  {
    const s = fresh({ tickets: 300, worn: ['a', 'b', 'c', 'd', 'e'] });
    const isSold = buy(s, item('mask')) && s.tickets === 190 && !stock(things.items, s).some((i) => i.id === 'mask') && !buy(s, { ...item('fuse'), price: 999 });
    while (give(s, 'soda')) { /* until the pockets are full */ }
    const isFull = carried(s) === ROOM && !buy(s, item('soda')) && s.tickets === 190;
    wear(s, item('mask')); hang(s, 'soda');
    const isWorn = s.on.face === 'mask' && !s.bag.mask && gearOf(s, things.items).guard === 0.15 && s.coats.soda === 1 && unhang(s, 'soda') && !s.coats.soda;
    give(s, 'paint'); const isOff = takeOff(s, 'face'); sell(s, item('soda'));
    check('a shop takes tickets and never more than there are, pockets hold ten, and one of each thing to wear is sold', isSold && isFull && isWorn && !isOff && s.tickets === 196);
    check('the Coat Check gives back what other selves left, once each, as more of them come home', nextGift(things.coat.gifts, START) === 'soda' && nextGift(things.coat.gifts, { ...START, gifts: 1 }) === '' && nextGift(things.coat.gifts, { ...START, gifts: 1, worn: ['a'] }) === 'axe' && nextGift(things.coat.gifts, { ...START, gifts: 5, worn: Array(12) }) === '');
    check('fights pay tickets, more on a later loop, and an older game is paid for what it did', payFor(START, 'boss') === 40 && payFor({ ...START, run: 2 }, 'boss') === 80 && payFor(START, 'echo', 0.5) === 15 && payFor(START, 'last') === 0 && ticketsOwed({ ...START, worn: ['a'], beaten: ['a:a'] }) === 50);
    const gear = { hit: 0.5, strong: 0.5, guard: 0.5, hearts: 1 }, foe = { kind: 'echo', hp: 500, max: 500, atk: 20, xp: 1 }, even = () => 0.5;
    const plain = startFight(START, foe, even), worn = startFight(START, foe, even, '', gear), down = (f, m) => f.foe.hp - turn(f, m, even).fight.foe.hp, hurt = (f) => f.hp - turn(f, 'signal', even).fight.hp;
    check('what is worn hits harder, takes less and holds one more heartbeat', down(worn, 'echo') > down(plain, 'echo') && hurt(worn) < hurt(plain) && worn.hearts === plain.hearts + 1);
    const used = (does, n, f = plain) => turn(f, { use: 'It', does, n }, even), last = startFight(START, makeFoe('last', START), even);
    check('things out of a pocket do what they say, and only a heal works on the last one', used('hit', 3).fight.foe.hp < 500 && used('shield', 1).fight.hp === plain.hp && used('flip', 1).fight.flipped && used('heal', 1, { ...plain, hp: 5 }).said[0].n > 5 && used('hit', 3, last).fight === last && used('heal', 1, { ...last, hp: 5 }).fight !== last);
    const wet = things.items.filter((i) => i.from === 'water'), made = things.items.filter((i) => i.from === 'bench'), places = [['hub', game.hub.map], ...levels.map((l) => [l.id, l.map])].filter(([, map]) => find(map, 'f')).map(([id]) => id);
    check('there are seventeen things in the water, every one of them bites somewhere, and every place to fish has one of its own', wet.length === 17 && wet.every((i) => i.where === 'any' || places.includes(i.where)) && places.length === 12 && places.every((id) => wet.some((i) => i.where === id)) && Boolean(find(game.hub.map, 'K')));
    const angler = (n) => fresh({ skill: { fishing: 12 * (n - 1) ** 2 } });
    check('better fish take practice, and bait brings them one level sooner', biting(wet, angler(1), 'hub').length === 4 && biting(wet, angler(10), 'hub').some((i) => i.id === 'legend') && !biting(wet, angler(9), 'hub').some((i) => i.id === 'legend') && biting(wet, angler(9), 'hub', 1).some((i) => i.id === 'legend'));
    const right = { runs: 'let', rests: 'reel', shakes: 'hold' }, land = (good, n) => { let on = cast(wet, angler(n), 'hub', 0, even), over = '', k = 0; while (!over) { const r = pull(on, good ? right[on.does] : right[on.does] === 'let' ? 'reel' : 'let', even); on = r.line; over = r.over; k += 1; } return [over, k]; };
    check('the right hands land a fish, the wrong ones lose it, and practice lets you be wrong more often', land(true, 1)[0] === 'caught' && land(false, 1).join() === 'snapped,3' && land(false, 10).join() === 'snapped,5');
    const s2 = fresh({ bag: { axe: 1, soda: ROOM - 1 }, skill: { tuning: 12 * 25 } }), tuned = item('tuned-axe');
    const isShort = !make(s2, tuned); ['signal', 'static', 'echo'].forEach((f) => addShards(s2, f, 9));
    check('the bench takes its parts and only when it has all of them', isShort && canMake(s2, tuned) && make(s2, tuned) && !s2.bag.axe && s2.bag['tuned-axe'] === 1 && carried(s2) === ROOM && s2.shards.echo === 1 && !make(s2, item('patch')) === (carried(s2) >= ROOM) && s2.shards.echo === 1 && made.every((i) => i.need <= TOP && (!i.takes || item(i.takes))));
    const k = fresh(), isUp = train(k, 'signal', 11), isUp2 = train(k, 'signal', 1), pro = practiced(k, gearOf(k, things.items)), ask = startFight(k, foe, even, '', pro);
    check('a skill goes up by being used, stops at seventeen, and makes its own move stronger', !isUp && isUp2 && skillAt(k, 'signal') === 2 && toNext(k, 'signal') === 0 && skillAt(fresh({ skill: { echo: 1e6 } }), 'echo') === TOP && turn(ask, 'signal', even).said[0].n >= turn(plain, 'signal', even).said[0].n && pro.signal === 0.03 && lesson({ what: 'strong', mine: 'echo' }).join() === 'echo,3' && wiser(fresh({ skill: { memory: 1200 } }), 100) === 130);
    const rolls = (list) => () => list.shift();
    check('something rare falls out of a fight once in a while, never off Stub\'s shelf, and he never sells fish', rareDrop(things.items, 'boss', rolls([0.1, 0])).from === 'rare' && rareDrop(things.items, 'boss', rolls([0.9])) === null && rareDrop(things.items, 'last', rolls([0])) === null && stock(things.items, fresh({ worn: Array(12) })).every((i) => !i.from));
    const know = { levels, pets: game.pets.map((p) => p.ch), shirts: game.closet.wear.map((w) => w.id), items: things.items, skills: things.skills.map((k) => k.id) }, nine = game.worlds[0].id;
    const kept = fresh({ xp: 400, cores: [nine], worn: [nine], clues: [nine + ':1'], beaten: [nine + ':a'], tickets: 77, bag: { soda: 2 }, on: { hand: 'axe', face: '', charm: '' }, pet: 'M', two: true, skill: { fishing: 90 }, shards: { echo: 3 } });
    const back = unpacked(packed(kept), START, know), bad = unpacked('RB1-' + btoa(JSON.stringify({ cores: ['nowhere', 7], xp: 1e99, bag: { soda: 900, gold: 5 }, on: { hand: 'mask' }, clues: ['x:1', nine + ':9'], pet: '<b>' })), START, know);
    check('a game carried to another phone arrives whole, and a broken or made-up one cannot break anything', JSON.stringify({ ...back, moved: [] }) === JSON.stringify(kept) && back.moved.join() === nine && unpacked('hello', START, know) === null && unpacked('', START, know) === null && bad.cores.length === 0 && bad.clues.length === 0 && bad.bag.soda === ROOM && !bad.bag.gold && bad.on.hand === '' && bad.pet === '');
  }
  const save = { ...START, score: 1000 };
  check('a score goes up for what is finished, more on a later loop, and down for a loss, but never under zero', scoreAfter(save, 'clue') === 1100 && scoreAfter(save, 'boss', 1) === 3000 && scoreAfter(save, 'boss', 0.5) === 2500 && scoreAfter({ ...save, run: 2 }, 'clue') === 1200 && scoreAfter(save, 'lost') === 500 && scoreAfter(START, 'lost') === 0 && owed({ ...START, clues: ['a'], cores: ['b'] }) === 1100);
  const board = json('data/board.json'), pic = board.faces[0].pic, blue = new Uint8ClampedArray(SIDE * SIDE * 4).map((v, n) => [74, 144, 255, 255][n % 4]);
  check('the scoreboard has sixteen colors and faces drawn in them, and any picture becomes one', board.colors.length === 16 && board.faces.length === 12 && board.faces.every((f) => f.name && isFace(f.pic)) && toFace(blue, board.colors) === '4'.repeat(SIDE * SIDE) && !isFace('<b>'));
  check('a name on the scoreboard is at most 24 characters and can never be a link or a tag', nameOf('  Player   One ') === 'Player One' && [...nameOf('x'.repeat(90))].length === LONGEST && !/[:/.<>"]/.test(nameOf('https://a.com <b>"hi"</b>')) && nameOf('😀') === '');
  const up = (id, name, face = pic) => ({ id, name, pic: face, score: 10 });
  const shown = await fit([up(1, 'Nice Name'), up(2, 'Gone'), up(3, 'so Mean'), up(4, 'me-an'), up(5, 'Bent', 'zz')], { hidden: [2], words: await prints('mean') });
  check('the board for everybody leaves out a hidden run, an ugly name and a broken face', shown.map((r) => r.id).join() === '1' && board.words.length > 15 && board.words.every((w) => /^[0-9a-f]{16}$/.test(w)) && Array.isArray(board.hidden));
  const day = { players: 2, plays: 4, minutes: 30, losses: 1, endings: 1 }, both = gameTotals([day, day]);
  check('the days of the game add up, and the time each play takes is minutes over plays', both.players === 4 && both.plays === 8 && both.minutes === 60 && both.each === 8 && gameTotals([]).each === 0);
  check('the scoreboard keeps the best run of each person, best first', ranked([{ name: 'A', pic, score: 5 }, { name: 'B', pic, score: 9 }, { name: 'a', pic, score: 7 }]).map((r) => r.score).join() === '9,7');
  const last = (move) => turn(startFight(START, makeFoe('last', START), dice(5)), move, dice(5));
  check('in the last fight a hit lands on you and listening does not', last('signal').fight.hp < START.hp && last('signal').fight.foe.hp === 3 && last('listen').fight.hp === START.hp && last('listen').fight.foe.hp === 2 && at(['#'], 9, 9) === '#');
}

if (fails.length) {
  console.error('\n' + fails.map((n) => '  FAIL  ' + n).join('\n'));
  console.error('\n' + fails.length + ' failed, ' + ok.length + ' passed');
  process.exit(1);
}
console.log('\n' + ok.length + ' passed');
