/* How many times his music got played somewhere else, read from pages anyone can open. No sign-in, no key.
   npm run plays: writes `plays_elsewhere` in data/stats.json. A service that does not answer keeps its last number and its own date.
   Spotify, Apple Music and the rest need Kairo to sign in, so those rows are typed from his own dashboards and never touched here. */
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'data/stats.json';
const get = async (url) => { const r = await fetch(url, { headers: { 'accept-language': 'en-US' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('answered ' + r.status); return r; };

const READERS = {
  YouTube: async () => {
    const page = await (await get('https://www.youtube.com/@realitybends1221/about')).text();
    return Number((page.match(/"viewCountText":"([\d,]+) views"/) || [])[1]?.replace(/,/g, ''));
  },
  Mureka: async () => {
    const { data } = await (await get('https://www.mureka.ai/api/pgc/user/published/songs?user_id=115700870152193&profile_entity_type=artist&size=500&last_id=0')).json();
    if (data.feeds.length !== data.total) throw new Error('gave ' + data.feeds.length + ' of ' + data.total + ' songs');
    return data.feeds.reduce((n, f) => n + f.play_count, 0);
  },
  Suno: async () => (await (await get('https://studio-api.prod.suno.com/api/profiles/realitybends?playlists_sort_by=upvote_count&clips_sort_by=created_at')).json()).stats.play_count__sum
};

const stats = JSON.parse(readFileSync(FILE, 'utf8'));
const rows = new Map((stats.plays_elsewhere || []).map((r) => [r.service, r]));
await Promise.all(Object.entries(READERS).map(async ([service, read]) => {
  try {
    const plays = await read();
    if (!Number.isInteger(plays) || plays < 0) throw new Error('gave no number');
    rows.set(service, { service, plays, read: new Date().toISOString().slice(0, 19) + 'Z' });
    console.log(service + ': ' + plays);
  } catch (e) { console.error(service + ' ' + e.message + '. Its last number stands.'); process.exitCode = 1; }
}));
stats.plays_elsewhere = [...rows.values()].sort((a, b) => b.plays - a.plays);
// One row of a list per line, the way the file is kept, so a change reads as the change it is.
writeFileSync(FILE, JSON.stringify(stats, null, 2).replace(/\{\n\s+([^{}[\]]+?)\n\s+\}/g, (_, inside) => '{ ' + inside.replace(/\n\s+/g, ' ') + ' }') + '\n');
