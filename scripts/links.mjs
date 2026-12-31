// Checks that every Spotify link, cover and preview in the catalog still answers, that the store is open,
// and that nobody can read the sign-up list with the public key.
// Runs in the weekly health check, where the network is open. `npm run test:links`.
import { readFileSync } from 'node:fs';

const c = JSON.parse(readFileSync('data/catalog.json', 'utf8'));
const rel = [...c.worlds, ...c.singles];
// Releases that are not on Spotify keep their cover in img/covers and have no preview.
const targets = rel.flatMap((r) => [
  ...(r.spotify ? [{ what: 'cover', title: r.title, url: r.cover },
    { what: 'preview', title: r.title, url: r.preview },
    { what: 'spotify', title: r.title, url: r.spotify }] : []),
  ...(r.apple ? [{ what: 'apple', title: r.title, url: r.apple }] : [])
]);

const shelves = [...(readFileSync('index.html', 'utf8').match(/https:\/\/[^"]*myshopify\.com\/[^"]*/g) || []), ...c.worlds.flatMap((w) => [w.shop, w.cd]),
  ...JSON.parse(readFileSync('data/merch.json', 'utf8')).map((m) => 'https://n8iw-i8fccq-75.myshopify.com/products/' + m.handle)];
new Set(shelves).forEach((url) => targets.push({ what: 'store', title: 'the merch store', url }));

const probe = async ({ url, what }) => {
  try {
    const r = await fetch(url, { method: ['spotify', 'apple', 'store'].includes(what) ? 'GET' : 'HEAD', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 realitybends-health' } });
    // A store that is not open yet sends everyone to its password page.
    if (what === 'store') console.log('store: ' + r.status + ' ' + r.url);
    if (what === 'store' && new URL(r.url).pathname.startsWith('/password')) return 'locked behind a password';
    return r.status;
  } catch (e) {
    return 'no answer (' + e.message + ')';
  }
};

const fails = [];
let ok = 0;
for (let i = 0; i < targets.length; i += 6) {
  const batch = targets.slice(i, i + 6);
  const got = await Promise.all(batch.map(probe));
  got.forEach((status, j) => {
    // Spotify answers some automated page requests with 403 or 429; that is not a dead link.
    const t = batch[j];
    const alive = status === 200 || (['spotify', 'apple'].includes(t.what) && [403, 429].includes(status));
    if (alive) ok += 1; else fails.push(`  FAIL  ${t.what} for "${t.title}": ${status}  ${t.url}`);
  });
}

// Asks for one row the way a stranger could. A refusal or an empty answer is right. What comes back is never printed.
const [api, pub] = ['API', 'KEY'].map((n) => readFileSync('js/site.js', 'utf8').match(new RegExp('const ' + n + " = '([^']+)'"))[1]);
try {
  const r = await fetch(api + '?select=source&limit=1', { headers: { apikey: pub, Authorization: 'Bearer ' + pub } });
  const hidden = [401, 403].includes(r.status) || (r.status === 200 && (await r.json()).length === 0);
  console.log('sign-up list: ' + r.status + (hidden ? ', closed to the public' : ''));
  if (!hidden) fails.push('  FAIL  the sign-up list answered ' + r.status + ' to the public key. ' + (r.ok ? 'Strangers may be able to read it. Tell Maki now.' : 'The form may be down.'));
} catch (e) { fails.push('  FAIL  the sign-up list did not answer (' + e.message + ')'); }

console.log(ok + ' of ' + targets.length + ' catalog addresses answered');
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
