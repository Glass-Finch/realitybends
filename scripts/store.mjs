/* The store's address lives in data/site.json and nowhere else. This writes it into every data file and hand-built page that links to the store,
   so a move to a new store address is one line and one run of `npm run pages`. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const site = JSON.parse(readFileSync('data/site.json', 'utf8'));
const HOST = /https:\/\/[a-z0-9-]+\.myshopify\.com/g;
let changed = 0;
for (const f of ['data/catalog.json', 'data/merch.json', ...readdirSync('.').filter((n) => n.endsWith('.html'))]) {
  let text; try { text = readFileSync(f, 'utf8'); } catch { continue; }
  const next = text.replace(HOST, site.storeUrl);
  if (next !== text) { writeFileSync(f, next); changed += 1; }
}
console.log('store address ' + site.storeUrl + ': ' + changed + ' file(s) rewritten');
