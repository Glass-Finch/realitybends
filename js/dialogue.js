/* The dialogue box types Player One's lines out as they scroll into view. The words are already in the page; site.js calls this unless motion is off. */
import { el } from './shared.js';

// Each line is split into what has been typed and what has not. The untyped part is invisible but still
// takes up its space, so the box is its final height from the first frame and nothing jumps under a thumb.
// Screen readers get the whole line at once. A tap on the box finishes the line, as in a visual novel.
// Lines that have been taken apart for typing, so the other side of the page can change what one says.
const state = new WeakMap();
// Give a line new words. A line that has been typed shows them at once; one still waiting types the new words when its turn comes.
// Answers false for a line this script never took apart, so the caller can set its text plainly.
export const say = (p, text) => {
  const st = state.get(p);
  if (!st) return false;
  st.full = text;
  p.querySelector('.sr').textContent = text;
  if (st.done) st.shown.textContent = text; else { st.shown.textContent = ''; st.rest.textContent = text; }
  return true;
};

export function typeLines() {
  const prep = (p) => {
    const full = p.textContent;
    const heard = el('span', 'sr', full), shown = el('span'), rest = el('span', 'untyped', full);
    shown.setAttribute('aria-hidden', 'true');
    rest.setAttribute('aria-hidden', 'true');
    p.textContent = '';
    p.append(heard, shown, rest);
    state.set(p, { full, shown, rest, done: false });
  };
  const finish = (p) => {
    const st = state.get(p);
    if (st.done) return;
    st.done = true;
    st.shown.textContent = st.full;
    st.rest.textContent = '';
    st.shown.classList.remove('typing');
  };
  const typeOut = (p, next) => {
    const st = state.get(p);
    if (st.done) { next(); return; }
    st.shown.classList.add('typing');
    let i = 0;
    const step = () => {
      if (st.done) { next(); return; }
      // The words can change under a line while it types. It carries on with the new ones.
      i = Math.min(st.full.length, i + 2);
      st.shown.textContent = st.full.slice(0, i);
      st.rest.textContent = st.full.slice(i);
      if (i < st.full.length) setTimeout(step, 18);
      else { finish(p); next(); }
    };
    step();
  };
  document.querySelectorAll('.vn-box').forEach((box) => {
    const lines = [...box.querySelectorAll('.vn-text[data-type]')];
    if (!lines.length) return;
    lines.forEach(prep);
    box.addEventListener('click', (e) => { if (!e.target.closest('a,button')) lines.forEach(finish); });
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      seen.disconnect();
      const run = (n) => { if (n < lines.length) typeOut(lines[n], () => run(n + 1)); };
      run(0);
    // Any part in view starts it. A tall box on a short screen never shows a quarter of itself.
    }, { threshold: 0 });
    seen.observe(box);
  });
}
