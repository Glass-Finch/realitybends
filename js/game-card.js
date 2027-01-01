/* The card at the end of /game: a picture made in the visitor's own browser, to keep or to send. Nothing is uploaded by this page. */
import { el } from './shared.js';

const W = 1080, H = 1350, INK = '#f6efe0', GOLD = '#f6e0a6';

// `picture` is the painter. `s` is { words, level, run, saw, two, pet, wear }.
export async function card(picture, s) {
  await document.fonts.ready;
  const c = el('canvas', 'gb-card'), g = c.getContext('2d'), art = picture.scene(s.saw ? 'programmer' : 'player-one');
  c.width = W; c.height = H;
  await Promise.all([art, picture.people, picture.closet].map((i) => i.decode()));
  const pixel = getComputedStyle(document.documentElement).getPropertyValue('--pixel');
  g.imageSmoothingEnabled = false;
  // The painting, cut to the shape of the card: 128 of its 240 columns, all 160 rows.
  g.drawImage(art, s.saw ? 70 : 104, 0, 128, 160, 0, 0, W, H);
  const fade = g.createLinearGradient(0, 380, 0, H);
  fade.addColorStop(0, 'rgba(7,4,20,0)'); fade.addColorStop(0.45, 'rgba(7,4,20,.72)'); fade.addColorStop(1, 'rgba(7,4,20,.96)');
  g.fillStyle = fade; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8f7bd6'; g.lineWidth = 8; g.strokeRect(26, 26, W - 52, H - 52);
  g.strokeStyle = 'rgba(246,214,138,.6)'; g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
  // Everybody who walked with this visitor.
  const party = [s.wear >= 0 ? [picture.closet, 0, s.wear * 64] : [picture.people, 0, 0], ...(s.two ? [[picture.people, 0, 24]] : []), ...(s.pet ? [[picture.people, 'MBENA'.indexOf(s.pet) * 32, 48]] : [])];
  party.forEach(([sheet, x, y], i) => g.drawImage(sheet, x, y, 16, 24, W / 2 - party.length * 84 + i * 168 + 4, 640, 160, 240));
  g.textAlign = 'center';
  const line = (text, y, size, color) => { g.fillStyle = color; for (let n = size; n > 20; n -= 2) { g.font = '400 ' + n + 'px ' + pixel; if (g.measureText(text).width < W - 150) break; } g.fillText(text, W / 2, y); };
  line(s.saw ? s.words.both : s.words.title, 985, 82, GOLD);
  line('Level ' + s.level + '   Loops ' + s.run + '   Endings ' + (s.saw ? 2 : 1) + ' of 2', 1060, 50, INK);
  line(s.words.line, 1150, 44, INK);
  line('realitybends.vercel.app/game', 1245, 50, GOLD);
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', (s.saw ? s.words.both : s.words.title) + '. Level ' + s.level + ', loops ' + s.run + ', endings ' + (s.saw ? 2 : 1) + ' of 2. ' + s.words.line);
  const blob = await new Promise((done) => { c.toBlob(done, 'image/png'); });
  const file = new File([blob], 'every-version-of-me.png', { type: 'image/png' }), row = el('p', 'start-row');
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    const b = el('button', 'btn start', 'Send it'); b.type = 'button';
    b.onclick = () => navigator.share({ files: [file], text: s.words.line + ' https://realitybends.vercel.app/game' }).catch(() => { /* they changed their mind */ });
    row.append(b);
  }
  const a = el('a', 'btn', 'Save the picture'); a.href = URL.createObjectURL(blob); a.download = file.name;
  row.append(a);
  return [c, row];
}
