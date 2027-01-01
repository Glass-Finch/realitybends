/* The House of Mirrors, at /mirrors: the drag mirror, the map of themes and the visitor's own sheet. js/album.js plays the songs. */
import { $, count, el } from './shared.js';
import { sheet, mirrored } from './hunt.js';

// The mirror. The slider is the whole picture, so a finger, a mouse and the arrow keys all move the same edge.
const glass = $('mirror-at');
const tilt = () => {
  const at = Number(glass.value);
  glass.parentElement.style.setProperty('--at', at / 100);
  glass.setAttribute('aria-valuetext', at > 95 ? 'All Kairo' : at < 5 ? 'All Player One' : at + ' percent Kairo');
};
glass.addEventListener('input', () => { tilt(); if (Number(glass.value) < 5) mirrored(); });
tilt();

// The map. A theme lights its worlds, and the list under the map keeps only their songs.
const map = $('theme-map'), said = $('theme-said'), themes = [...document.querySelectorAll('.themes button')];
const lights = [...map.querySelectorAll('.light')], rows = [...document.querySelectorAll('.admit')];
const rowOf = (slug) => document.querySelector('.admit-play[data-slug="' + slug + '"]');
const atRest = said.textContent;
themes.forEach((b) => b.addEventListener('click', () => {
  const isOn = b.getAttribute('aria-pressed') !== 'true', on = isOn ? b.dataset.worlds.split(' ') : [];
  themes.forEach((x) => x.setAttribute('aria-pressed', String(x === b && isOn)));
  map.classList.toggle('picked', isOn);
  map.querySelectorAll('[data-world]').forEach((n) => n.classList.toggle('lit', on.includes(n.dataset.world)));
  rows.forEach((li) => { li.hidden = isOn && !on.includes(li.dataset.world); });
  said.textContent = isOn ? b.textContent + ': ' + rows.filter((li) => !li.hidden).length + ' songs lit.' : atRest;
}));
// A light is small and a thumb is not, so a tap plays the closest song that is lit.
map.addEventListener('click', (e) => {
  const spot = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
  const far = (c) => Math.hypot(c.cx.baseVal.value - spot.x, c.cy.baseVal.value - spot.y);
  const near = lights.filter((c) => !map.classList.contains('picked') || c.classList.contains('lit')).sort((a, b) => far(a) - far(b))[0];
  if (far(near) < 24) rowOf(near.dataset.slug).click();
});
// The song that is playing burns brighter.
['play', 'pause', 'ended'].forEach((type) => $('album-audio').addEventListener(type, () => lights.forEach((c) => c.classList.toggle('on', rowOf(c.dataset.slug).getAttribute('aria-pressed') === 'true'))));

// The visitor's side of the sheet, from the same save as the meter.
sheet().then((mine) => $('sheet-you').replaceChildren(...mine.map(([name, n, of]) => {
  const li = el('li'), bar = el('span', 'st-bar');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.setProperty('--w', (Math.min(1, n / of) * 100).toFixed(2) + '%');
  li.append(el('span', 'st-name', name), el('b', 'st-n', count.format(n) + ' / ' + count.format(of)), bar);
  return li;
}))).catch(() => { $('sheet-you').replaceChildren(el('li', 'st-none', 'Your save did not load. Refresh the page to try again.')); });
