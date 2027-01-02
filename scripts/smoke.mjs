// Post-deploy smoke test against the live site. No dependencies: `npm run test:smoke`.
// Set SITE to test a preview address instead of production.
// Set PAGES_ONLY to skip the photo and song files, which is what a merge does. The weekly run opens every one.
const SITE = (process.env.SITE || 'https://realitybends.vercel.app').replace(/\/$/, '');
const everyFile = !process.env.PAGES_ONLY;
const fails = [];
const ok = [];
const check = (name, pass, detail = '') => (pass ? ok : fails).push(name + (pass || !detail ? '' : ': ' + detail));

const get = async (path) => {
  const r = await fetch(SITE + path, { redirect: 'follow' });
  return { r, body: await r.text() };
};

const paths = ['/', '/css/site.css', '/js/site.js', '/data/catalog.json', '/robots.txt', '/sitemap.xml', '/img/og.jpg',
  '/fonts/poiret-one-small-400-normal.woff2', '/fonts/figtree-latin-wght-normal.woff2', '/img/kairo/paint-selfie.webp', '/data/links.json', '/js/song.js', '/js/signal.js', '/js/stats.js', '/data/stats.json'];
for (const p of paths) {
  const r = await fetch(SITE + p);
  check('200 ' + p, r.status === 200, String(r.status));
}

// Every short link in data/links.json must open its own song page.
const linkMap = await (await fetch(SITE + '/data/links.json')).json();
for (const [slug, title] of Object.entries(linkMap)) {
  const { r, body } = await get('/' + slug);
  check('short link /' + slug, r.status === 200 && body.includes('<h1 class="song-title">'), String(r.status) + ' ' + title);
}

// The photo pages, and every picture on them.
const galleries = await (await fetch(SITE + '/data/galleries.json')).json();
for (const g of galleries) {
  const { r, body } = await get('/' + g.slug);
  check('photo page /' + g.slug, r.status === 200 && body.includes('class="gallery"'), String(r.status));
}
for (const w of (await (await fetch(SITE + '/data/catalog.json')).json()).worlds.filter((w) => w.bio)) {
  const { r, body } = await get('/album/' + w.id);
  check('album page /album/' + w.id, r.status === 200 && body.split('class="admit-play"').length === w.tracks.length + 1, String(r.status));
}
const lost = await get('/no-such-door-1221');
check('a wrong address answers 404 with a page of ours', lost.r.status === 404 && lost.body.includes('Reality Bends'), String(lost.r.status));
const log = await get('/stats');
check('the signal log opens', log.r.status === 200 && log.body.includes('id="st-totals"'), String(log.r.status));
const feats = await get('/achievements');
check('the achievements page opens', feats.r.status === 200 && feats.body.includes('id="badges"'), String(feats.r.status));
for (const src of everyFile ? new Set(galleries.flatMap((g) => g.photos.map((f) => f.src))) : []) {
  const r = await fetch(SITE + '/' + src);
  await r.arrayBuffer();
  check('photo ' + src, r.status === 200 && /image\/webp/.test(r.headers.get('content-type') || ''), String(r.status));
}

const moved = await fetch(SITE + '/observer-fractured');
check('a link that moved still opens a song', moved.status === 200 && (await moved.text()).includes('<h1 class="song-title">The Observed</h1>'), String(moved.status));
const merged = await fetch(SITE + '/feels-home-og');
check('the old OG link opens the 0 page', merged.status === 200 && new URL(merged.url).pathname === '/feels-home-0', merged.status + ' ' + merged.url);
const destiny = await fetch(SITE + '/destiny-player-1');
check('the old Destiny Player 1 link opens the kept page', destiny.status === 200 && new URL(destiny.url).pathname === '/destiny-player', destiny.status + ' ' + destiny.url);

// Every full song must answer as audio, and let the player jump around inside it.
const songs = await (await fetch(SITE + '/data/audio.json')).json();
check('the player has a list of full songs', songs.length > 0);
for (const s of everyFile ? songs : songs.slice(0, 1)) {
  const r = await fetch(SITE + s.src, { headers: { range: 'bytes=0-99' } });
  await r.arrayBuffer();
  check('song file ' + s.src, r.status === 206 && /audio\/mpeg/.test(r.headers.get('content-type') || ''), r.status + ' ' + r.headers.get('content-type'));
}

const { r: home, body: html } = await get('/');
const csp = home.headers.get('content-security-policy') || '';
check('CSP header is served', /default-src 'self'/.test(csp));
check('CSP is still strict', !/unsafe-inline|unsafe-eval/.test(csp));
check('nosniff header is served', home.headers.get('x-content-type-options') === 'nosniff');
check('home page is indexable', !/noindex/i.test(html) && !/noindex/i.test(home.headers.get('x-robots-tag') || ''));
check('home page names Kairo Sol', html.includes('Kairo Sol') && html.includes('Reality Bends'));
check('all nine photos are on the home page', (html.match(/img\/kairo\/[\w-]+\.webp/g) || []).length >= 9);

const { body: cat } = await get('/data/catalog.json');
let c = null;
try { c = JSON.parse(cat); } catch { /* reported below */ }
check('live catalog parses with worlds, singles and pairs', !!c && c.worlds.length >= 1 && c.singles.length >= 1 && Array.isArray(c.pairs));

const { r: gone } = await get('/this-page-does-not-exist');
check('a missing page is a 404', gone.status === 404, String(gone.status));

console.log(ok.map((n) => '  pass  ' + n).join('\n'));
if (fails.length) {
  console.error('\n' + fails.map((n) => '  FAIL  ' + n).join('\n'));
  process.exit(1);
}
console.log('\n' + ok.length + ' passed against ' + SITE);
