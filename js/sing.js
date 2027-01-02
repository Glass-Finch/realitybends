/* Sing along: the line being sung lights up, and the sheet follows it. Song pages carry the words and the second each line starts (scripts/pages.mjs writes both), so every other player borrows its sheet from there. */

// The eye needs a moment to find the line, so it lights a little before the voice.
const LEAD = 0.25;
// After a visitor scrolls the words themselves, the sheet stays where they put it for a while.
const HANDS_OFF = 4000;

// Which line is being sung: its place in the list, or -1 in the gaps. Each line is [start, end], and only a line with a long silence after it has an end.
export const lineAt = (times, now) => {
  let i = -1;
  while (i + 1 < times.length && times[i + 1][0] <= now + LEAD) i += 1;
  return i >= 0 && times[i][1] && now > times[i][1] ? -1 : i;
};

const sheets = new Map();
const sheetOf = (slug) => {
  if (!sheets.has(slug)) sheets.set(slug, fetch('/' + slug).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then((t) => new DOMParser().parseFromString(t, 'text/html').getElementById('lyrics')));
  return sheets.get(slug);
};

// Light the words in `box` as `audio` plays. onLine hears the line that is lit and the one after it.
export function follow(audio, box, { signal, onLine = () => {} } = {}) {
  let lines = [], times = [], at = -1, touched = 0, wanted = '';
  const paint = () => {
    const i = lineAt(times, audio.currentTime);
    if (i === at) return;
    if (lines[at]) lines[at].classList.remove('now');
    at = i;
    const line = lines[i];
    onLine(line ? line.textContent : '', line && lines[i + 1] ? lines[i + 1].textContent : '');
    if (!line) return;
    line.classList.add('now');
    if (Date.now() - touched < HANDS_OFF) return;
    // Only the sheet moves. The page stays where the visitor left it.
    const top = line.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 3;
    box.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const read = () => {
    lines = [...box.querySelectorAll('[data-t]')];
    times = lines.map((l) => [Number(l.dataset.t), Number(l.dataset.end) || 0]);
    at = -1;
    onLine('', '');
    paint();
  };
  ['timeupdate', 'seeked', 'play'].forEach((e) => audio.addEventListener(e, paint, { signal }));
  ['wheel', 'touchmove', 'keydown'].forEach((e) => box.addEventListener(e, () => { touched = Date.now(); }, { signal, passive: true }));
  read();
  // Put another song on the stand. Says whether it has words.
  const put = async (slug) => {
    wanted = slug;
    let words = null;
    box.replaceChildren();
    read();
    try { words = await sheetOf(slug); } catch { sheets.delete(slug); }
    // A newer song may have been asked for while this one was on its way.
    if (wanted !== slug) return null;
    box.replaceChildren(...(words ? words.cloneNode(true).childNodes : []));
    box.scrollTop = 0;
    touched = 0;
    read();
    return !!words;
  };
  // A sheet that was hidden has no height to scroll in, so it finds its place again when it is opened.
  return Object.assign(put, { find: read });
}
