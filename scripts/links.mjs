// Checks that every Spotify link, cover and preview in the catalog still answers.
// Runs in the weekly health check, where the network is open. `npm run test:links`.
import { readFileSync } from 'node:fs';

const c = JSON.parse(readFileSync('data/catalog.json', 'utf8'));
const rel = [...c.worlds, ...c.singles];
const targets = rel.flatMap((r) => [
  { what: 'cover', title: r.title, url: r.cover },
  { what: 'preview', title: r.title, url: r.preview },
  { what: 'spotify', title: r.title, url: r.spotify }
]);

const probe = async ({ url, what }) => {
  try {
    const r = await fetch(url, { method: what === 'spotify' ? 'GET' : 'HEAD', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 realitybends-health' } });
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
    const alive = status === 200 || (t.what === 'spotify' && [403, 429].includes(status));
    if (alive) ok += 1; else fails.push(`  FAIL  ${t.what} for "${t.title}": ${status}  ${t.url}`);
  });
}

console.log(ok + ' of ' + targets.length + ' catalog addresses answered');
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
