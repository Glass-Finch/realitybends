/* The site's total at the foot of every page: the same number as the top of /stats, from the same file and the same sum. */
import { $, count, day } from './shared.js';
import { counts, reach } from './plays.js';

const spot = $('tally');
Promise.all([fetch('/data/stats.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))), counts()]).then(([s, live]) => {
  const read = [s.read, ...(s.plays_elsewhere || []).map((r) => r.read)].filter(Boolean).sort().pop();
  const joined = live ? live.signups : (s.signups && s.signups.total) || 0;
  $('tally-n').textContent = count.format(reach(s, live));
  $('tally-more').textContent = [s.countries.length + ' countries', joined ? count.format(joined) + ' joined the party' : '', 'read ' + day(new Date(read))].filter(Boolean).join(' / ');
  spot.hidden = false;
}).catch(() => { /* The line stays hidden, and the link to the signal log is still there. */ });
