/* The picture on the screen of /game: 240 wide like a Game Boy Advance, and a little taller so a whole room fits. Paintings keep the old 160, and the page cuts the screen down to them. It is told where everybody is and draws them.
   It decides nothing. Where each drawing sits on a sheet is written next to where it is used. */
import { at, isWater, SOLID } from './game-rules.js';

const T = 16, WIDE = 240, TALL = 160, VIEW = 208, BAR = (VIEW - TALL) / 2;
const POSE = { down: 0, up: 3, right: 6, left: 9 };
// Goes up every time a picture in img/game changes, here and in css/site.css. Without it a phone draws today's room with yesterday's pictures.
const ART = 2;
const PETS = 'MBENA';
const load = (src) => { const i = new Image(); i.src = '/img/game/' + src + '.webp?' + ART; return i; };
const noise = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 3;
const isOn = (img) => img.complete && img.naturalWidth > 0;

export function painter(canvas, still) {
  const g = canvas.getContext('2d'), people = load('people'), closet = load('wear'), folk = load('folk'), sheets = {}, scenes = {};
  const sheet = (id) => sheets[id] || (sheets[id] = load('tiles-' + id));
  const scene = (art) => scenes[art] || (scenes[art] = load(art));
  const dark = document.createElement('canvas'); dark.width = WIDE; dark.height = VIEW;
  const shade = dark.getContext('2d');
  const calm = () => still.matches;
  const put = (img, sx, sy, w, h, x, y) => g.drawImage(img, sx, sy, w, h, Math.round(x), Math.round(y), w, h);

  /* What hangs in the air: each kind is one small shape and the way it moves. */
  const AIR = {
    stars: { n: 26, draw: (x, y, i, now) => { g.globalAlpha = 0.35 + 0.35 * Math.sin(now / 500 + i); g.fillStyle = '#e9ddff'; g.fillRect(x, y, 1, 1); }, go: [4, 2] },
    rain: { n: 46, draw: (x, y) => { g.globalAlpha = 0.5; g.fillStyle = '#9dfcff'; g.fillRect(x, y, 1, 5); }, go: [-14, 190] },
    ash: { n: 30, draw: (x, y, i) => { g.globalAlpha = 0.6; g.fillStyle = i % 3 ? '#b9b3c6' : '#ff8f9c'; g.fillRect(x, y, 1 + i % 2, 1); }, go: [8, 16] },
    embers: { n: 28, draw: (x, y, i) => { g.globalAlpha = 0.75; g.fillStyle = i % 2 ? '#ffc66e' : '#ff8a3c'; g.fillRect(x, y, 1, 1 + i % 2); }, go: [6, -22] },
    confetti: { n: 30, draw: (x, y, i, now) => { g.globalAlpha = 0.9; g.fillStyle = ['#ffcf6b', '#ff4d6a', '#7ab8ff', '#b07cff'][i % 4]; g.fillRect(x, y, 2, 1 + Math.floor(now / 200 + i) % 2); }, go: [5, 26] },
    ink: { n: 20, draw: (x, y, i) => { g.globalAlpha = 0.75; g.fillStyle = i % 4 ? '#12060c' : '#c2203a'; g.fillRect(x, y, 1, 3 + i % 3); }, go: [0, 34] }
  };
  const air = (kind, now, cx = 0, cy = 0) => {
    const a = AIR[kind], t = calm() ? 0 : now / 1000, wrap = (v, by) => ((v % by) + by) % by;
    for (let i = 0; i < a.n; i += 1) {
      const pace = 0.6 + (noise(i, 7) % 9) / 10;
      a.draw(Math.floor(wrap(noise(i, 3) % WIDE + a.go[0] * pace * t - cx, WIDE)), Math.floor(wrap(noise(i, 5) % VIEW + a.go[1] * pace * t - cy, VIEW)), i, calm() ? 0 : now);
    }
    g.globalAlpha = 1;
  };

  /* Ground. A wall shows its front where there is open floor below it, like looking down into a room. */
  function ground(s, img, x, y, sx, sy, beat) {
    const ch = at(s.map, x, y), isWall = (a, b) => at(s.map, a, b) === '#', n = noise(x, y) % 4;
    if (isWater(ch)) {
      put(img, 128 + beat % 4 * T, 16, T, T, sx, sy);
      if (!isWater(at(s.map, x, y - 1))) { g.fillStyle = 'rgba(4,2,12,.6)'; g.fillRect(sx, sy, T, 4); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(sx, sy + 4, T, 1); }
      return;
    }
    if (ch !== '#' || isProp(s, x, y)) {
      if (ch === '*') put(img, 128 + (beat + n) % 4 * T, 32, T, T, sx, sy);
      else put(img, (x % 4) * T, (y % 4) * T, T, T, sx, sy);
      if (isWall(x, y - 1) && !isProp(s, x, y - 1)) { g.fillStyle = 'rgba(4,2,12,.38)'; g.fillRect(sx, sy, T, 4); }
      return;
    }
    put(img, 64 + (x & 3) * T, (y & 3) * T, T, T, sx, sy);
    const isOpen = (a, b) => !isWall(a, b) || isProp(s, a, b);
    if (isOpen(x, y + 1)) { g.drawImage(img, 128 + n * T, 0, T, T, sx, sy + 4, T, 12); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(sx, sy + 3, T, 1); }
    if (isOpen(x, y - 1)) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(sx, sy, T, 1); }
    g.fillStyle = 'rgba(4,2,12,.7)';
    if (isOpen(x - 1, y)) g.fillRect(sx, sy, 1, T);
    if (isOpen(x + 1, y)) g.fillRect(sx + T - 1, sy, 1, T);
  }
  // A wall with nothing around it is not a wall. It is a thing standing there.
  const isProp = (s, x, y) => at(s.map, x, y) === '#' && x > 0 && y > 0 && x < s.map[0].length - 1 && y < s.map.length - 1
    && [[0, -1], [1, 0], [0, 1], [-1, 0]].every(([a, b]) => at(s.map, x + a, y + b) !== '#');

  const where = (p, now, pace) => {
    const t = p.from && !calm() ? Math.min(1, (now - p.at) / pace) : 1, from = p.from || p;
    return { x: (from.x + (p.x - from.x) * t) * T, y: (from.y + (p.y - from.y) * t) * T, step: t < 1 && t > 0.2 ? 1 + (p.x + p.y) % 2 : 0 };
  };
  // `who` is 0 for Player One, 1 for Queen Maki, or the letter of a pet. `wear` is which shirt is on, or -1 for the hoodie.
  const walker = (who, p, w, cx, cy, wear, beat) => {
    const x = w.x - cx, y = w.y - cy - 9, pose = (POSE[p.way] + w.step) * T;
    if (typeof who === 'string') put(people, (PETS.indexOf(who) * 2 + Math.floor(beat / 2) % 2) * T, 48, T, 24, x, y);
    else if (who === 0 && wear >= 0) put(closet, pose, wear * 64, T, 24, x, y);
    else put(people, pose, who * 24, T, 24, x, y);
  };

  function thingOn(s, img, ch, th, x, y, beat) {
    const bob = calm() ? 0 : Math.floor(beat / 2) % 2;
    const cell = (n) => put(img, n * T, 64, T, 24, x, y - 8);
    if (th.what === 'pet') return put(people, (PETS.indexOf(ch) * 2 + bob) * T, 48, T, 24, x, y - 9);
    if (th.what === 'maki') return put(people, 0, 24, T, 24, x, y - 9);
    // Rings on the water, and a fin every now and then.
    if (th.what === 'fish') { const k = calm() ? 1 : Math.floor(beat / 2) % 4; g.strokeStyle = '#dff4ff'; g.lineWidth = 1; g.globalAlpha = 1 - k * 0.2; g.beginPath(); g.ellipse(x + 8, y + 9, 2 + k * 1.5, 1 + k * 0.8, 0, 0, 7); g.stroke(); g.globalAlpha = 1; if (k < 2) { g.fillStyle = '#0b0715'; g.fillRect(x + 7, y + 6, 3, 3); g.fillStyle = '#9fdcff'; g.fillRect(x + 8, y + 5, 1, 3); } return; }
    if (th.what === 'bench') return put(folk, 64, 0, T, 24, x, y - 8);
    if (th.what === 'stub' || th.what === 'coat') return put(folk, ((th.what === 'coat' ? 2 : 0) + bob) * T, 0, T, 24, x, y - 9);
    if (th.what === 'last') return put(people, 224, 48, 32, 32, x - 8, y - 16);
    if (th.what === 'echo') return put(img, bob * 32, 88, 32, 32, x - 8, y - 18);
    if (th.what === 'boss') return put(img, 64 + bob * 32, 88, 32, 32, x - 8, y - 18);
    if (th.what === 'door') {
      const own = sheet(th.id);
      if (th.isDone) g.globalAlpha = 0.75;
      if (isOn(own)) put(own, (4 + beat % 4) * T, 64, T, 24, x, y - 8);
      g.globalAlpha = 1; return;
    }
    cell({ clue: beat % 4, out: 4 + beat % 4, sign: 8, heart: 9 + bob, trap: 13, mirror: 13 }[th.what]);
  }

  // Where the corner of the screen is in the room, so a tap can be turned into a tile and a tile into a place on the screen. Both go by shares of the screen.
  let seen = { cx: 0, cy: 0 };
  const tileAt = (sx, sy) => ({ x: Math.floor((sx * WIDE + seen.cx) / T), y: Math.floor((sy * VIEW + seen.cy) / T) });
  const shareOf = (x, y) => [((x + 0.5) * T - seen.cx) / WIDE, (y * T - seen.cy) / VIEW];

  function world(now, s) {
    const img = sheet(s.id), beat = calm() ? 0 : Math.floor(now / 180);
    g.imageSmoothingEnabled = false;
    if (!isOn(img) || !isOn(people)) { g.fillStyle = '#05030c'; g.fillRect(0, 0, WIDE, VIEW); return; }
    const me = where(s.me, now, s.pace), cols = s.map[0].length * T, rows = s.map.length * T;
    const see = (p, size, all) => (all <= size ? (all - size) / 2 : Math.max(0, Math.min(all - size, p - size / 2 + T / 2)));
    const cx = Math.round(see(me.x, WIDE, cols)), cy = Math.round(see(me.y, VIEW, rows));
    seen = { cx, cy };
    const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T), standing = [], lights = [[me.x, me.y, 62]];
    for (let y = y0; y <= y0 + VIEW / T + 1; y += 1) for (let x = x0; x <= x0 + WIDE / T; x += 1) {
      const sx = x * T - cx, sy = y * T - cy, ch = at(s.map, x, y), th = s.thing(ch);
      ground(s, img, x, y, sx, sy, beat);
      if (ch === '#' && isProp(s, x, y)) standing.push([y, () => put(img, (11 + noise(x, y) % 2) * T, 64, T, 24, sx, sy - 8)]);
      if (th && !SOLID.has(ch)) {
        standing.push([y, () => thingOn(s, img, ch, th, sx, sy, beat)]);
        if (th.what !== 'sign' && !th.isDone) lights.push([x * T, y * T, th.what === 'pet' ? 22 : 34]);
      }
    }
    // Two people on one tile are drawn as one, so nobody piles up in a doorway.
    const ahead = [s.me];
    s.line.forEach((p) => {
      if (!ahead.some((q) => q.x === p.x && q.y === p.y)) { const t = where(p, now, s.pace); standing.push([t.y / T + 0.1, () => walker(p.who, p, t, cx, cy, s.wear, beat)]); }
      ahead.push(p);
    });
    standing.push([me.y / T + 0.2, () => walker(s.me.who, s.me, me, cx, cy, s.wear, beat)]);
    standing.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
    // Night over everything, with a hole in it wherever something gives off light. Three steps, like the old screens did it.
    shade.globalCompositeOperation = 'source-over'; shade.clearRect(0, 0, WIDE, VIEW); shade.fillStyle = 'rgba(6,2,20,.3)'; shade.fillRect(0, 0, WIDE, VIEW);
    shade.globalCompositeOperation = 'destination-out'; shade.fillStyle = 'rgba(0,0,0,.42)';
    lights.forEach(([x, y, r]) => [1, 0.75, 0.5].forEach((k) => { shade.beginPath(); shade.arc(x - cx + 8, y - cy + 4, r * k + (calm() ? 0 : Math.sin(now / 400 + x) * 1.5), 0, 7); shade.fill(); }));
    g.drawImage(dark, 0, 0);
    air(s.air, now, cx, cy);
  }

  /* A painting as a place to fight: it breathes, it shakes when it is hit, and it comes apart in slices once it has fractured. */
  function painting(now, art, { isTorn = false, hit = 0 } = {}) {
    const img = scene(art), t = calm() ? 0 : now;
    g.fillStyle = '#05030c'; g.fillRect(0, 0, WIDE, TALL);
    if (!isOn(img)) return;
    const shake = hit ? Math.round(Math.sin(now / 16) * 4 * hit) : 0;
    for (let y = 0; y < TALL; y += 2) {
      const wave = calm() ? 0 : Math.round(Math.sin(t / 620 + y / 17)), k = Math.floor(y / 10), when = calm() ? 1 : Math.floor(now / 170);
      const slip = isTorn && noise(k, when) % 9 < 2 ? noise(when, k) % 19 - 9 : 0;
      g.drawImage(img, 0, y, WIDE, 2, shake + wave + slip, y, WIDE, 2);
    }
  }
  const strike = {
    signal: (k) => { g.strokeStyle = '#9fdcff'; for (let i = 0; i < 3; i += 1) { g.globalAlpha = 1 - k; g.lineWidth = 2; g.beginPath(); g.arc(78 + k * 84, 104 - k * 34, 6 + i * 8 + k * 16, 0, 7); g.stroke(); } },
    static: (k, now) => { for (let i = 0; i < 90; i += 1) { g.globalAlpha = 1 - k * 0.7; g.fillStyle = i % 3 ? '#f4f2ff' : '#55506a'; g.fillRect(104 + noise(i, Math.floor(now / 40)) % 108, 18 + noise(Math.floor(now / 40), i) % 100, 2 + i % 9, 1); } },
    echo: (k) => { for (let i = 0; i < 4; i += 1) { g.globalAlpha = (1 - k) * (1 - i * 0.2); g.strokeStyle = '#c79bff'; g.lineWidth = 3; g.beginPath(); g.arc(50, 128, 30 + k * 130 - i * 16, -1.1, -0.05); g.stroke(); } }
  };
  function fight(now, f) {
    const since = (now - f.hitAt) / 420, isLive = !calm() && since >= 0 && since < 1;
    g.imageSmoothingEnabled = false;
    painting(now, f.art, { isTorn: f.isWild || f.flipped, hit: isLive && f.landed ? 1 - since : 0 });
    if (isLive && f.landed && since < 0.16) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, WIDE, TALL); }
    if (isLive && strike[f.move]) { g.save(); strike[f.move](since, now); g.restore(); }
    const sway = calm() ? 0 : Math.round(Math.sin(now / 520)), flinch = isLive && f.hurt && since > 0.45 ? Math.round(Math.sin(now / 14) * 3) : 0;
    if (isOn(people)) {
      if (f.pet) g.drawImage(people, (PETS.indexOf(f.pet) * 2 + (calm() ? 0 : Math.floor(now / 360) % 2)) * T, 48, T, 24, 78, TALL - 46, 32, 48);
      if (f.lead === 0 && f.wear >= 0 && isOn(closet)) put(closet, 192, f.wear * 64, 64, 64, 14 + flinch, TALL - 62 + sway);
      else put(people, f.lead * 64, 84, 64, 64, 14 + flinch, TALL - 62 + sway);
    }
    if (isLive && f.hurt && since > 0.45 && since < 0.7) { g.fillStyle = 'rgba(255,40,70,.3)'; g.fillRect(0, 0, WIDE, TALL); }
  }
  const title = (now) => { g.imageSmoothingEnabled = false; painting(now, 'player-one'); g.fillStyle = 'rgba(6,2,20,.28)'; g.fillRect(0, 0, WIDE, TALL); air('embers', now); };
  // The bars that close on the room before a fight. `k` goes from 0 to 1.
  const wipe = (k) => { g.fillStyle = '#05030c'; for (let y = 0; y < VIEW; y += 16) { const w = Math.ceil(WIDE * Math.min(1, k)); g.fillRect(y / 16 % 2 ? WIDE - w : 0, y, w, 16); } };
  const fade = (k) => { g.fillStyle = 'rgba(5,3,12,' + (Math.round(k * 5) / 5) + ')'; g.fillRect(0, 0, WIDE, VIEW); };
  const framed = (draw) => (...a) => { g.fillStyle = '#05030c'; g.fillRect(0, 0, WIDE, VIEW); g.save(); g.beginPath(); g.rect(0, BAR, WIDE, TALL); g.clip(); g.translate(0, BAR); draw(...a); g.restore(); };
  return { world, tileAt, shareOf, fight: framed(fight), title: framed(title), painting: framed(painting), people, closet, wipe, fade, ready: (place) => sheet(place), scene };
}
