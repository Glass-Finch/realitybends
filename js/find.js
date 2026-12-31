/* Find a song: search over the same catalog the worlds are drawn from. Loaded by site.js once the catalog is in. */
import { $, el, key, away } from './shared.js';

const NUMBERS = new Map(['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((w, n) => [String(n), w]));

export function setup({ c, links, videos, songRow, isFrac, creditOf, play, openWorld }) {
  // "player 1", "Player1" and "Player One" are the same search. So are "whos" and "Who's".
  const words = (s) => key(String(s || '').replace(/['\u2018\u2019]/g, '').replace(/([a-z])(\d)/gi, '$1 $2'))
    .split(' ').filter(Boolean).map((w) => NUMBERS.get(w) || w);

  /* ---------- What can be found ---------- */
  const songs = new Map();
  const add = (title, on) => {
    const k = key(title);
    if (!songs.has(k)) songs.set(k, { title, on: [], twin: null, frac: isFrac({ title }), video: videos.songs[links[k]] });
    if (on) songs.get(k).on.push(on);
    return songs.get(k);
  };
  c.worlds.forEach((w) => w.tracks.forEach((t) => { add(t.title, { w, n: t.n }).twin = t.twin || t.versionOf; }));
  c.singles.forEach((s) => { add(s.title).single = true; });
  const aliases = Object.fromEntries(Object.entries(c.aliases || {}).map(([title, list]) => [key(title), list]));

  const entries = [
    ...c.worlds.map((w) => ({ kind: 'world', w, title: w.title, name: words(w.title), also: words(w.saga), worlds: [w.id] })),
    ...[...songs.values()].map((s) => ({
      kind: 'song', s, title: s.title, frac: s.frac, video: !!s.video,
      name: words(s.title), also: (aliases[key(s.title)] || []).flatMap(words),
      near: [s.twin, creditOf(s.title) && creditOf(s.title) + ' king', ...s.on.flatMap((o) => [o.w.title, o.w.saga]), s.single && 'single'].flatMap(words),
      worlds: [...s.on.map((o) => o.w.id), ...(s.single || !s.on.length ? ['singles'] : [])]
    })),
    ...videos.more.map((v) => ({ kind: 'video', v, title: v.title, frac: isFrac({ title: v.title }), video: true, name: words(v.title), also: words(v.credit), near: ['video', ...(v.credit ? ['king'] : [])], worlds: [] }))
  ];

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
    if (all([...e.name, ...e.also])) return 2;
    return all([...e.name, ...e.also, ...(e.near || [])]) ? 3 : null;
  };
  const search = (q, pool, same) => pool.map((e) => ({ e, r: q.length ? rank(e, q, same) : 1 }))
    .filter((x) => x.r !== null).sort((a, b) => a.r - b.r).map((x) => x.e);

  /* ---------- The page ---------- */
  const form = $('find-form'), list = $('find-list'), note = $('find-note'), clear = $('find-clear');
  const box = $('find-q'), world = $('find-world'), side = $('find-side');
  c.worlds.forEach((w) => world.append(new Option(w.title, w.id)));
  world.append(new Option('Singles', 'singles'));

  const line = (e) => {
    if (e.kind === 'world') {
      const li = el('li'), b = el('button', 't t-play', e.title); b.type = 'button';
      b.setAttribute('aria-label', 'Open ' + e.title);
      b.addEventListener('click', () => openWorld(e.w));
      li.append(b, el('span', 'where', e.w.type + ', ' + e.w.tracks.length + ' tracks'));
      return li;
    }
    if (e.kind === 'video') {
      // A found video plays on the screen in the Transmission Room, the same as a tap there.
      const li = el('li'), a = el('a', 't', e.title); a.href = '#videos';
      a.addEventListener('click', () => { const tile = document.querySelector('#videos a[data-yt="' + e.v.id + '"]'); if (tile) tile.click(); });
      li.append(a, el('span', 'where', 'Video only' + (e.v.credit ? ', ' + e.v.credit : '') + ', plays in the Transmission Room'));
      return li;
    }
    const at = e.s.on.find((o) => o.w.id === world.value) || e.s.on[0];
    // The track number only leads the row when the rows are one album in order.
    const li = songRow({ title: e.title, n: world.value && at && at.n }, play(e.title));
    li.append(el('span', 'where', at ? at.w.title + ', track ' + at.n : 'Single'));
    if (e.video) { const v = el('a', 't-page', 'video'); v.href = '/' + links[key(e.title)] + '#video-h'; v.setAttribute('aria-label', e.title + ': the video'); li.append(v); }
    return li;
  };

  const run = () => {
    const q = words(box.value);
    const idle = !q.length && !world.value && !side.value;
    const pool = entries.filter((e) => (!world.value || (e.kind !== 'world' && e.worlds.includes(world.value)))
      && (!side.value || (e.kind !== 'world' && (side.value === 'video' ? e.video : e.kind === 'song' && e.frac === (side.value === 'b')))));
    let hits = idle ? [] : search(q, pool, starts), guess = false;
    if (!idle && !hits.length && q.length) { hits = search(q, pool, close); guess = hits.length > 0; }
    list.textContent = '';
    hits.forEach((e) => list.append(line(e)));
    list.hidden = !hits.length;
    clear.hidden = idle;
    note.textContent = idle ? '' : !hits.length ? 'Nothing by that name in this timeline. Clear the search, or try one word of it.'
      : guess ? 'Nothing spelled quite like that. Closest signals: ' + hits.length + '.' : hits.length + (hits.length === 1 ? ' match.' : ' matches.');
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  form.addEventListener('input', run);
  clear.addEventListener('click', () => { form.reset(); run(); box.focus(); });
  form.hidden = false;
  // The browser may have kept what was typed when you come back from a song page.
  run();
  addEventListener('pageshow', run);
}
