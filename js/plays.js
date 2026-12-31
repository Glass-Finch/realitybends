/* Play counts. A song counts as played here once somebody has listened to thirty seconds of the full file.
   The database keeps one number per song and nothing about who pressed play. If it does not answer, the page says nothing. */
import { HOST, HEADERS } from './signal.js';

const LISTENED = 30;
const post = (name, body) => fetch(HOST + name, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));

// Every count the site keeps, asked for once per page. A failed read is forgotten so the next ask can try again.
let asked = null;
export const counts = () => asked || (asked = post('rpc/realitybends_counts', {}).catch(() => { asked = null; return null; }));

const slugOf = (audio) => (decodeURIComponent(audio.currentSrc || audio.src || '').match(/\/audio\/([a-z0-9-]+)\.mp3$/) || [])[1];
const said = (n) => (n === 1 ? 'Played once on this site.' : 'Played ' + n.toLocaleString('en-US') + ' times on this site.');

// A preview copy of the site adds nothing, and one sitting counts a song once.
function fresh(slug) {
  const home = document.querySelector('link[rel="canonical"]');
  if (!home || !home.href.startsWith(location.origin + '/')) return false;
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
