/* The scoreboard of /game: a name, a small face and a score. The best runs of this browser stay in this browser.
   A picture somebody picks is turned into 24 by 24 dots in sixteen colors right here. The picture itself never goes anywhere. */
import { $, el } from './shared.js';

export const SIDE = 24, LONGEST = 24, KEPT = 10;
const MINE = 'rb-game-board';

const one = (n) => n.toLocaleString('en-US');
// Names are letters, numbers, spaces and a little punctuation, so a name can never be a link.
export const nameOf = (typed) => [...typed.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _!?'&*#+-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, LONGEST).join('').trim();
export const isFace = (pic) => typeof pic === 'string' && pic.length === SIDE * SIDE && /^[0-9a-f]+$/.test(pic);
// Best first. The same name with the same face is one person, and their best run is the one that counts.
export const ranked = (list) => {
  const best = new Map();
  for (const r of list) { const id = r.name.toLowerCase() + r.pic; if (!best.has(id) || best.get(id).score < r.score) best.set(id, r); }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, KEPT);
};

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// Every dot goes to the closest of the sixteen colors, and what it was off by is handed to its neighbors, the way the old machines did it.
export function toFace(pixels, colors) {
  const pal = colors.map(hex), a = Float32Array.from(pixels);
  let out = '';
  for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) {
    const i = (y * SIDE + x) * 4;
    let best = 0, off = Infinity;
    pal.forEach((c, k) => { const d = 3 * (c[0] - a[i]) ** 2 + 4 * (c[1] - a[i + 1]) ** 2 + 2 * (c[2] - a[i + 2]) ** 2; if (d < off) { off = d; best = k; } });
    out += best.toString(16);
    for (let k = 0; k < 3; k += 1) {
      const miss = (a[i + k] - pal[best][k]) * 0.7;
      [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]].forEach(([dx, dy, n]) => { if (x + dx >= 0 && x + dx < SIDE && y + dy < SIDE) a[i + k + (dy * SIDE + dx) * 4] += miss * n / 16; });
    }
  }
  return out;
}
export function face(pic, colors, label) {
  const c = el('canvas', 'gb-face'), g = c.getContext('2d');
  c.width = SIDE; c.height = SIDE;
  [...pic].forEach((d, i) => { g.fillStyle = colors[parseInt(d, 16)]; g.fillRect(i % SIDE, Math.floor(i / SIDE), 1, 1); });
  if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true');
  return c;
}
async function fromFile(file, colors) {
  const img = await createImageBitmap(file), m = Math.min(img.width, img.height), c = el('canvas'), g = c.getContext('2d');
  c.width = SIDE; c.height = SIDE; g.imageSmoothingQuality = 'high';
  g.fillStyle = colors[0]; g.fillRect(0, 0, SIDE, SIDE);
  g.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, SIDE, SIDE);
  return toFace(g.getImageData(0, 0, SIDE, SIDE).data, colors);
}

const mine = () => { try { return JSON.parse(localStorage.getItem(MINE)).filter((r) => typeof r.name === 'string' && isFace(r.pic) && r.score > 0); } catch { return []; } };

// `scoreNow` says what the run is worth at this moment.
export async function board(scoreNow) {
  const { colors, faces } = await fetch('/data/board.json').then((r) => r.json());
  const form = $('gb-sign'), list = $('gb-top'), name = $('gb-name'), said = $('gb-said'), picked = $('gb-picked');
  let pic = faces[0].pic, own = '';
  const draw = () => {
    const rows = ranked(mine());
    $('gb-empty').hidden = rows.length > 0;
    list.replaceChildren(...rows.map((r) => { const li = el('li'); li.append(face(r.pic, colors), el('b', '', r.name), el('span', '', one(r.score))); return li; }));
  };
  const choose = (next) => { pic = next; picked.replaceChildren(face(pic, colors, 'The face you picked')); };
  $('gb-faces').replaceChildren(...faces.map((f, i) => {
    const label = el('label'), radio = el('input');
    radio.type = 'radio'; radio.name = 'face'; radio.checked = i === 0; radio.onchange = () => choose(f.pic);
    label.append(radio, face(f.pic, colors), el('span', 'sr', f.name)); return label;
  }));
  $('gb-file').addEventListener('change', async (e) => {
    const [file] = e.target.files;
    if (!file) return;
    try { own = await fromFile(file, colors); choose(own); form.querySelectorAll('[name=face]').forEach((r) => { r.checked = false; }); said.textContent = 'That is you in sixteen colors. The picture stayed on your device.'; }
    catch { said.textContent = 'That picture would not open. Try a different one, or pick a face.'; }
  });
  const open = () => {
    $('gb-board').open = true; form.hidden = false; said.textContent = '';
    $('gb-worth').textContent = one(scoreNow());
    const last = mine().at(-1);
    if (last && !name.value) { name.value = last.name; choose(last.pic); form.querySelectorAll('[name=face]').forEach((r, i) => { r.checked = faces[i].pic === last.pic; }); }
    form.scrollIntoView({ block: 'center' }); name.focus({ preventScroll: true });
  };
  $('gb-sign-go').addEventListener('click', open);
  $('gb-not-now').addEventListener('click', () => { form.hidden = true; $('gb-sign-go').focus(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const who = nameOf(name.value), score = scoreNow();
    if (!who) { said.textContent = 'Type a name first. Letters, numbers and a little punctuation.'; name.focus(); return; }
    if (!score) { said.textContent = 'Nothing to put up yet. Go pick up a memory.'; return; }
    try { localStorage.setItem(MINE, JSON.stringify([...mine(), { name: who, pic, score }].slice(-50))); } catch { /* a private window shows it until the page closes */ }
    draw(); form.hidden = true;
    const at = ranked(mine()).findIndex((r) => r.name.toLowerCase() === who.toLowerCase() && r.pic === pic);
    $('gb-rank').textContent = at < 0 ? 'Saved. It did not make your top ' + KEPT + ' this time.' : who + ' is number ' + (at + 1) + ' with ' + one(ranked(mine())[at].score) + '.';
    $('gb-sign-go').focus();
  });
  choose(pic); draw();
  return { open, best: () => Math.max(0, ...mine().map((r) => r.score)) };
}
