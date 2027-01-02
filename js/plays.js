/* Play counts. A song counts as played here once somebody has listened to thirty seconds of the full file.
   The database keeps one number per song and nothing about who pressed play. If it does not answer, the page says nothing. */
import { HOST, HEADERS, isReal, visits } from './signal.js';
export { visits };

const LISTENED = 30;
export const post = (name, body) => fetch(HOST + name, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))).then((t) => (t ? JSON.parse(t) : null));

// Every count the site keeps, asked for once per page. A failed read is forgotten so the next ask can try again.
// Only songs with a short link of their own are counted or shown, so nobody can write a name onto the page through the counter.
let asked = null;
const songs = () => fetch('/data/links.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
export const counts = () => asked || (asked = Promise.all([post('rpc/realitybends_counts', {}), songs()])
  // The database says { day, n }; the daily file says { day, joined }. One shape from here on.
  .then(([c, links]) => ({ ...c, signup_days: (c.signup_days || []).map((d) => ({ day: d.day, joined: d.joined ?? d.n })), plays: c.plays.filter((p) => p.plays > 0 && Object.hasOwn(links, p.slug)) }))
  .catch(() => { asked = null; return null; }));
// True once the database knows about the game. Until then the game asks it for nothing.
export const knowsGame = () => counts().then((c) => Boolean(c && Array.isArray(c.game)));
// One sum, used by the home page and the stats page, so the two can never disagree.
// here is plays on this site, counted live. elsewhere is what every other service said the last time it was read.
export const here = (live) => (live ? live.plays.reduce((n, p) => n + p.plays, 0) : 0);
export const played = (log, live) => ((log && log.plays_elsewhere) || []).reduce((n, r) => n + r.plays, 0) + here(live);
export const reach = (log, live) => (log ? log.total : 0) + Math.max(0, (live ? live.visits || 0 : 0) - ((log && log.signal && log.signal.visits) || 0)) + played(log, live);

const slugOf = (audio) => (decodeURIComponent(audio.currentSrc || audio.src || '').match(/\/audio\/([a-z0-9-]+)\.mp3$/) || [])[1];
const said = (n) => (n === 1 ? 'Played once on this site.' : 'Played ' + n.toLocaleString('en-US') + ' times on this site.');

// A preview copy of the site adds nothing, and one sitting counts a song once.
function fresh(slug) {
  if (!isReal()) return false;
  try {
    const done = (sessionStorage.getItem('rb-played') || '').split(',');
    if (done.includes(slug)) return false;
    sessionStorage.setItem('rb-played', [...done.filter(Boolean), slug].join(','));
  } catch { return false; }
  return true;
}

const put = (spot, n) => {
  // A row in a list gets the short form. A song's own page gets the sentence.
  spot.textContent = !n ? '' : spot.classList.contains('t-plays') ? n.toLocaleString('en-US') + (n === 1 ? ' play' : ' plays') : said(n);
  spot.hidden = !n;
};

// Fill in one place that is waiting for a song's number.
export const fill = (spot) => counts().then((c) => { if (c) put(spot, (c.plays.find((p) => p.slug === spot.dataset.plays) || {}).plays || 0); });

// Fill in every such place on the page.
export const show = (root = document) => root.querySelectorAll('[data-plays]').forEach(fill);

export function listen(audio) {
  let slug, last = null, heard = 0;
  audio.addEventListener('timeupdate', () => {
    const now = slugOf(audio), t = audio.currentTime;
    if (now !== slug) { slug = now; last = null; heard = 0; }
    // Only time that passed while playing counts. A jump along the bar does not.
    if (last != null && t > last && t - last < 1.5) heard += t - last;
    last = t;
    if (!slug || heard < LISTENED) return;
    heard = -Infinity;
    if (!fresh(slug)) return;
    post('rpc/realitybends_play', { song: slug }).then((n) => {
      document.querySelectorAll('[data-plays="' + slug + '"]').forEach((spot) => put(spot, n));
    }).catch(() => {});
  });
}
