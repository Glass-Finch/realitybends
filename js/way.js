/* The magnifying glass on every page. It opens one dialog: the search on top, and the map of the whole multiverse under it. */
import { $ } from './shared.js';

const box = $('way'), glass = $('way-open');
let ready = null, home = {};
// The home page has a player, so its rows can play. Every other page links to the song.
export const atHome = (options) => { home = options; };

// On a page with sections, the one in the middle of the screen. On any other page, its title.
const here = () => {
  const seen = [...document.querySelectorAll('main > section[aria-labelledby]')].filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
  return ((seen && $(seen.getAttribute('aria-labelledby'))) || document.querySelector('main h1')).textContent.trim();
};

const load = () => Promise.all([import('./find.js'), fetch('/data/find.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })])
  .then(([m, entries]) => m.setup({ entries, lyrics: () => fetch('/data/lines.json').then((r) => (r.ok ? r.json() : {})), ...home }));

export const open = () => {
  if (box.open) return;
  $('way-here').textContent = here();
  box.querySelectorAll('.way-to a').forEach((a) => (a.getAttribute('href') === location.pathname ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  box.showModal();
  ready ??= load().catch(() => { ready = null; $('find-note').textContent = 'Search did not load. The whole list still works.'; });
};

document.querySelectorAll('[data-way]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); open();
}));
$('way-close').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => {
  // A tap on the dark around the panel, or on a link to somewhere on this same page, puts it away.
  const a = e.target.closest('a');
  if (e.target === box || (a && a.hash && a.pathname === location.pathname)) box.close();
});
glass.hidden = false;
if (location.hash === '#find') open();
