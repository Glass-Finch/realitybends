/* The search inside the magnifying glass. way.js loads it the first time the glass is opened.
   data/find.json says what can be found and data/lines.json holds the lyrics; `npm run pages` writes both. Nothing typed leaves the browser. */
import { $, el, key } from './shared.js';

const NUMBERS = new Map(['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((w, n) => [String(n), w]));
const MOST_LINES = 12;

// "player 1", "Player1" and "Player One" are the same search. So are "whos" and "Who's".
export const words = (s) => key(String(s || '').replace(/['\u2018\u2019]/g, '').replace(/([a-z])(\d)/gi, '$1 $2'))
  .split(' ').filter(Boolean).map((w) => NUMBERS.get(w) || w);

/* ---------- Matching ---------- */
const starts = (q, w) => w.startsWith(q) || (q.length > 3 && w.includes(q));
// How many letters apart two words are, giving up past two.
const apart = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
const close = (q, w) => starts(q, w) || apart(q, w) <= (q.length > 6 ? 2 : q.length > 3 ? 1 : 0);
// 0 is the whole title, 1 is in the title, 2 is another name for it, 3 is its world or its twin.
const rank = (e, q, same) => {
  const all = (list) => q.every((x) => list.some((w) => same(x, w)));
  if (e.name.join(' ') === q.join(' ')) return 0;
  if (all(e.name)) return 1;
  if (all([...e.name, ...e.other])) return 2;
  return all([...e.name, ...e.other, ...e.around]) ? 3 : null;
};
export const search = (q, pool, same) => pool.map((e) => ({ e, r: q.length ? rank(e, q, same) : 1 }))
  .filter((x) => x.r !== null).sort((a, b) => a.r - b.r).map((x) => x.e);

// The line of a song that holds these words in this order, even when they run over into the next line.
export const lineWith = (q, song) => {
  const want = ' ' + q.join(' '), at = song.text.indexOf(want);
  if (q.join('').length < 4 || at < 0) return null;
  return song.lines.findLast((l) => l.at <= at).line;
};
export const readLines = (text) => {
  let sheet = '';
  const lines = text.split('\n').map((line) => { const at = sheet.length, w = words(line); if (w.length) sheet += ' ' + w.join(' '); return { line, at, w }; }).filter((l) => l.w.length);
  return { text: sheet, lines };
};
export const prepare = (entries) => entries.map((e) => ({ ...e, name: words(e.title), other: (e.also || []).flatMap(words), around: (e.near || []).flatMap(words) }));

/* ---------- The form ---------- */
export function setup({ entries, lyrics, row, play }) {
  const all = prepare(entries);
  const list = $('find-list'), note = $('find-note'), clear = $('find-clear'), form = $('find-form');
  const box = $('find-q'), world = $('find-world'), side = $('find-side');
  let sheets = null, asked = false;
  all.filter((e) => e.kind === 'world').forEach((e) => world.append(new Option(e.title, e.worlds[0])));
  world.append(new Option('Singles', 'singles'));

  const link = (e, where) => {
    const li = el('li'), a = el('a', 't', e.title); a.href = e.url;
    li.append(a, el('span', 'where', where));
    return li;
  };
  const line = ({ e, quote }) => {
    if (e.kind !== 'song') {
      const li = link(e, e.where);
      // On the home page a found video plays on the screen in the Transmission Room, the same as a tap there.
      if (e.kind === 'video') li.firstChild.addEventListener('click', () => { const tile = document.querySelector('#videos a[data-yt="' + e.yt + '"]'); if (tile) tile.click(); });
      return li;
    }
    const at = (e.on || []).find((o) => o.id === world.value) || (e.on || [])[0], where = at ? at.title + ', track ' + at.n : 'Single';
    // The track number only leads the row when the rows are one album in order.
    const li = row ? row({ title: e.title, n: world.value && at && at.n, where }, play(e.title)) : link(e, where + (e.frac ? ' / Fractured' : ''));
    if (quote) li.append(el('q', 'where', quote));
    if (e.video) { const v = el('a', 't-page', 'video'); v.href = e.url + '#video-h'; v.setAttribute('aria-label', e.title + ': the video'); li.append(v); }
    return li;
  };

  const run = () => {
    const q = words(box.value), idle = !q.length && !world.value && !side.value;
    const pool = all.filter((e) => (!world.value || (e.kind !== 'world' && e.worlds.includes(world.value)))
      && (!side.value || (side.value === 'video' ? e.video : e.kind === 'song' && !!e.frac === (side.value === 'b'))));
    // The lyrics are only sent for once somebody types.
    if (q.length && !asked) {
      asked = true;
      lyrics().then((got) => { sheets = new Map(Object.entries(got).map(([slug, text]) => ['/' + slug, readLines(text)])); run(); }).catch(() => { asked = false; });
    }
    const byName = idle ? [] : search(q, pool, starts), named = new Set(byName);
    const byLine = !q.length || !sheets ? [] : pool.filter((e) => !named.has(e) && sheets.has(e.url)).map((e) => ({ e, quote: lineWith(q, sheets.get(e.url)) })).filter((x) => x.quote).slice(0, MOST_LINES);
    let hits = [...byName.map((e) => ({ e })), ...byLine], guess = false;
    if (!hits.length && q.length) { hits = search(q, pool, close).map((e) => ({ e })); guess = hits.length > 0; }
    list.textContent = '';
    hits.forEach((x) => list.append(line(x)));
    list.hidden = !hits.length;
    clear.hidden = idle;
    $('way-map').hidden = !idle;
    note.textContent = idle ? '' : !hits.length ? 'Nothing by that name in this timeline. Clear the search, or try one word of it.'
      : guess ? 'Nothing spelled quite like that. Closest signals: ' + hits.length + '.' : hits.length + (hits.length === 1 ? ' match.' : ' matches.');
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  form.addEventListener('input', run);
  clear.addEventListener('click', () => { form.reset(); run(); box.focus(); });
  form.hidden = false;
  // On a phone this would throw the keyboard over the map.
  if (matchMedia('(pointer: fine)').matches) box.focus();
  // The browser may have kept what was typed when you come back from a song page.
  run();
  addEventListener('pageshow', run);
}
