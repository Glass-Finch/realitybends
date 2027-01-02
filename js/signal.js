/* How far the signal got. Every visit pushes it one light-year further out.
   The database keeps one number and nothing about who came. If it does not answer, the page says nothing about it. */
import { $, el } from './shared.js';

export const HOST = 'https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U';
export const HEADERS = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };

// Real places, by how many light-years away they are from here.
export const PLACES = [
  [4.2, 'Proxima Centauri', 'the closest star to our sun'],
  [8.6, 'Sirius', 'the brightest star in the night sky'],
  [25, 'Vega', 'one of the first stars ever photographed'],
  [41, 'TRAPPIST-1', 'seven rocky planets around one small red star'],
  [444, 'The Pleiades', 'the Seven Sisters'],
  [1344, 'The Orion Nebula', 'where new stars are being born'],
  [6500, 'The Pillars of Creation', 'towers of gas and dust in the Eagle Nebula'],
  [26000, 'The center of the Milky Way', 'a black hole four million times heavier than our sun'],
  [2500000, 'The Andromeda Galaxy', 'the next big galaxy over']
];

const count = (n) => n.toLocaleString('en-US');

// One number for visits, everywhere: the pages my host's log counted at its last reading, plus what the counter on the page has counted since that reading.
// The counter's number at the reading is in the log as signal.visits. Those visits are already inside the host's pages, so only the ones after it are added.
// log is data/stats.json, live is what the database answered. Either may be missing; the other still stands.
export const visits = (log, live) => ((log && log.pages) || 0) + Math.max(0, (live ? live.visits || 0 : 0) - ((log && log.signal && log.signal.visits) || 0));
const reading = () => fetch('/data/stats.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);

// Only the real address counts anything. A preview copy of the site adds nothing.
export const isReal = () => { const home = document.querySelector('link[rel="canonical"]'); return Boolean(home) && home.href.startsWith(location.origin + '/'); };

// One visit is one sitting: moving between pages does not count again, and neither does a preview copy of the site.
function isNew() {
  if (!isReal()) return false;
  try {
    if (sessionStorage.getItem('rb-visit')) return false;
    sessionStorage.setItem('rb-visit', '1');
  } catch { return false; }
  return true;
}

// How far the signal got, by where it came from. The parts always add up to the number in the middle, which is Total reach.
export const parts = (log, live, plays = 0) => {
  const seen = visits(log, live), total = (log && log.total) || 0, pages = Math.min((log && log.pages) || 0, total);
  return [['Visits', seen], ['Everything else my host served', total - pages],
    ...((log && log.plays_elsewhere) || []).map((r) => ['Plays on ' + r.service, r.plays]), ['Plays on this site', plays]].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
};
export const far = (log, live, plays = 0) => parts(log, live, plays).reduce((n, [, x]) => n + x, 0);
const NS = 'http://www.w3.org/2000/svg';
// One whole ring for each source, biggest share on the outside, and a legend under it in the same colors with each subtotal.
function rings(list) {
  const dish = document.querySelector('.dish'), key = $('signal-key');
  if (!dish || !key) return;
  const sum = list.reduce((n, [, x]) => n + x, 0) || 1, svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('class', 'rings'); svg.setAttribute('aria-hidden', 'true');
  // A whole ring for each source, each in its own color, with a bead on it. The beads sit where a clock hand would be
  // after sweeping every share so far, so the bigger the share, the further the bead has travelled round.
  const step = Math.min(10, 52 / Math.max(1, list.length - 1));
  let turn = 0;
  list.forEach(([, n], i) => {
    const r = 96 - i * step, ring = document.createElementNS(NS, 'circle'), bead = document.createElementNS(NS, 'circle');
    turn += n / sum;
    const at = 2 * Math.PI * turn;
    ring.setAttribute('cx', '100'); ring.setAttribute('cy', '100'); ring.setAttribute('r', r.toFixed(1));
    ring.setAttribute('class', 'ring ring-' + (i % 10));
    bead.setAttribute('cx', (100 + r * Math.sin(at)).toFixed(1)); bead.setAttribute('cy', (100 - r * Math.cos(at)).toFixed(1)); bead.setAttribute('r', '3.4');
    bead.setAttribute('class', 'bead ring-' + (i % 10));
    svg.append(ring, bead);
  });
  dish.querySelectorAll('.rings').forEach((x) => x.remove());
  dish.prepend(svg); dish.classList.add('ringed');
  key.replaceChildren(...list.map(([name, n], i) => { const li = el('li', 'key-' + (i % 10)); li.append(el('span', '', name), el('b', '', count(n))); return li; }));
}
// The other side tells the same route in its own words. Null puts the plain words back.
let shadow = null, last = null;
export const shade = (words) => { shadow = words || null; if (last != null) draw(last); };
export function draw(seen, list) {
  last = seen;
  if (list) rings(list);
  const next = PLACES.findIndex(([far]) => far > seen);
  $('signal-visits').textContent = count(seen);
  $('signal-route').replaceChildren(...PLACES.map(([far, name, what], i) => {
    const row = el('li'), passed = next < 0 || i < next;
    row.className = passed ? 'passed' : i === next ? 'next' : 'dark';
    row.append(el('b', '', passed || i === next ? name : '???'));
    if (passed) row.append(el('span', '', (shadow ? shadow.reached : 'Reached. ') + count(far) + ' light-years out, ' + ((shadow && shadow.places[name]) || what) + '.'));
    else if (i === next) row.append(el('span', '', count(Math.ceil(far - seen)) + (shadow ? shadow.next : ' more light-years to go.')));
    else row.append(el('span', '', shadow ? shadow.dark : 'The signal has not made it this far.'));
    return row;
  }));
  $('signal').hidden = false;
}

export function arrive() {
  const section = $('signal'), fresh = isNew();
  if (!fresh && !section) return;
  fetch(HOST + 'rpc/realitybends_visit', { method: 'POST', headers: HEADERS, body: JSON.stringify({ arrive: fresh }) })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    // If the counter does not answer, the host's reading still lights the route.
    .then((n) => reading().then((log) => {
      const live = typeof n === 'number' ? { visits: n } : null, out = far(log, live);
      // On the home page the scoreboard draws the dial too, with plays on this site in it. Two painters would race, so this one stands down there.
      if (section && out > 0 && !$('counts')) draw(out, parts(log, live));
    }))
    .catch(() => {});
}
