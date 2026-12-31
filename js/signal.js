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

// One number for visits, everywhere: the pages my host's log counted at its last reading, plus what the counter on the page has counted.
// log is data/stats.json, live is what the database answered. Either may be missing; the other still stands.
export const visits = (log, live) => ((log && log.pages) || 0) + (live ? live.visits || 0 : (log && log.signal && log.signal.visits) || 0);
const reading = () => fetch('/data/stats.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);

// One visit is one sitting: moving between pages does not count again, and neither does a preview copy of the site.
function isNew() {
  const home = document.querySelector('link[rel="canonical"]');
  if (!home || !home.href.startsWith(location.origin + '/')) return false;
  try {
    if (sessionStorage.getItem('rb-visit')) return false;
    sessionStorage.setItem('rb-visit', '1');
  } catch { return false; }
  return true;
}

function draw(seen) {
  const next = PLACES.findIndex(([far]) => far > seen);
  $('signal-visits').textContent = count(seen);
  $('signal-route').replaceChildren(...PLACES.map(([far, name, what], i) => {
    const row = el('li'), passed = next < 0 || i < next;
    row.className = passed ? 'passed' : i === next ? 'next' : 'dark';
    row.append(el('b', '', passed || i === next ? name : '???'));
    if (passed) row.append(el('span', '', 'Reached. ' + count(far) + ' light-years out, ' + what + '.'));
    else if (i === next) row.append(el('span', '', count(Math.ceil(far - seen)) + ' more light-years to go.'));
    else row.append(el('span', '', 'The signal has not made it this far.'));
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
      const far = visits(log, typeof n === 'number' ? { visits: n } : null);
      if (section && far > 0) draw(far);
    }))
    .catch(() => {});
}
