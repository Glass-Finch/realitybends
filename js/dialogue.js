/* The dialogue box types Player One's lines out as they scroll into view. The words are already in the page; site.js calls this unless motion is off. */
import { el } from './shared.js';

// Each line is split into what has been typed and what has not. The untyped part is invisible but still
// takes up its space, so the box is its final height from the first frame and nothing jumps under a thumb.
// Screen readers get the whole line at once. A tap on the box finishes the line, as in a visual novel.
export function typeLines() {
  const state = new WeakMap();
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
