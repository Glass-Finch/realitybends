/* Every Version of Me, at /game. The rules and the maps' logic are in js/game-rules.js, the realities and every word in data/game.json.
   This file draws it, plays his songs and listens for taps and keys. Nothing makes a sound before a tap. */
import { $, el } from './shared.js';
import { FREQS, START, levelOf, maxHp, makeFoe, startFight, turn, SOLID, find, at, route } from './game-rules.js';

const SAVE = 'rb-game', T = 16, WIDE = 160, TALL = 144;
const WAYS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const KEYS = { ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left' };
const POSE = { down: 0, up: 2, right: 4, left: 6 };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const box = $('gb'), canvas = $('gb-screen'), g = canvas.getContext('2d'), sound = $('gb-sound'), audio = $('gb-audio');
const wait = (ms) => new Promise((done) => { setTimeout(done, still.matches ? 0 : ms); });
const load = (src) => { const i = new Image(); i.src = '/img/game/' + src + '.webp'; return i; };

let game, titles, songs, save, place, map, me, busy = true, held = '', walking = null, fight = null, hitAt = 0, hearts = new Set();
const people = load('people'), sheets = {}, faces = {};
const face = (art) => faces[art] || (faces[art] = load(art));
const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { /* a private window keeps it until the page closes */ } };
const isHub = () => place === game.hub;
const spot = (ch) => place.id + ':' + ch;

/* ---------- Sound ---------- */
let beeper = null;
const play = (slug) => {
  if (!audio.src.endsWith('/' + slug + '.mp3')) audio.src = '/audio/' + slug + '.mp3';
  const a = $('gb-song'); a.textContent = songs[slug]; a.href = '/' + slug;
  if (sound.getAttribute('aria-pressed') === 'true') audio.play().catch(() => {});
};
const setSound = (on) => {
  sound.setAttribute('aria-pressed', String(on));
  if (!on) return audio.pause();
  beeper = beeper || new AudioContext();
  audio.volume = 0.6;
  if (audio.src) audio.play().catch(() => {});
};
const beep = (from, to, ms = 120, type = 'square') => {
  if (!beeper || sound.getAttribute('aria-pressed') !== 'true') return;
  const o = beeper.createOscillator(), v = beeper.createGain(), t = beeper.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  v.gain.setValueAtTime(0.08, t); v.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
  o.connect(v).connect(beeper.destination); o.start(); o.stop(t + ms / 1000);
};

/* ---------- The words under the screen ---------- */
const buttons = (list) => new Promise((done) => {
  $('gb-acts').replaceChildren(...list.map(({ text, value, isOff, note }) => {
    const b = el('button', 'btn', text);
    b.type = 'button'; b.disabled = Boolean(isOff);
    if (note) b.append(el('small', '', note));
    b.onclick = () => { $('gb-acts').replaceChildren(); done(value); };
    return b;
  }));
  const first = $('gb-acts').querySelector('button:enabled');
  if (first) first.focus({ preventScroll: true });
});
const say = (who, text) => { $('gb-who').textContent = who; $('gb-text').textContent = text; };
const talk = async (who, ...lines) => { for (const line of lines) { say(who, line); await buttons([{ text: 'Next' }]); } };

/* ---------- Where things are ---------- */
const petAt = (ch) => isHub() && game.pets.find((p) => p.ch === ch);
// What is standing on a tile right now. A memory that was picked up, or a self that came back, is gone.
const thing = (ch) => {
  if (ch === '.' || ch === '*' || SOLID.has(ch)) return null;
  if (isHub()) {
    if (ch === 'F') return { what: 'last', name: 'The last door' };
    if (petAt(ch)) return { what: 'pet', name: petAt(ch).name };
    const w = game.worlds[Number(ch) - 1];
    return w ? { what: 'door', name: titles[w.id] + (save.cores.includes(w.id) ? ', done' : '') } : null;
  }
  if (ch === 'P') return { what: 'out', name: 'The way back' };
  if (ch === 's') return { what: 'sign', name: 'A sign' };
  if (ch === 'h') return hearts.has(place.id) ? null : { what: 'heart', name: 'A heart' };
  if ('123'.includes(ch)) return save.clues.includes(spot(ch)) ? null : { what: 'clue', name: 'A memory' };
  if (ch === 'B') return save.cores.includes(place.id) ? null : { what: 'boss', name: place.boss.name };
  return save.beaten.includes(spot(ch)) ? null : { what: 'echo', name: place.foes['ab'.indexOf(ch)].name };
};
const blocked = (ch) => Boolean(thing(ch));

function board() {
  $('gb-place').textContent = isHub() ? game.hub.name : titles[place.id];
  $('gb-stats').textContent = 'Level ' + levelOf(save.xp) + ' / Life ' + save.hp + ' of ' + maxHp(save) + ' / Selves ' + save.cores.length + ' of 9';
  const go = [];
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const t = thing(ch); if (!t) return;
    const li = el('li'), b = el('button', 'gb-chip', t.name);
    b.type = 'button'; b.onclick = () => { if (!busy) { box.scrollIntoView({ block: 'start' }); canvas.focus({ preventScroll: true }); walking = route(map, me, { x, y }, blocked); } };
    li.append(b); go.push(li);
  }));
  $('gb-go').replaceChildren(...go);
  $('gb-memories').replaceChildren(...save.clues.map((id) => {
    const [world, n] = id.split(':'), c = game.worlds.find((w) => w.id === world).clues[n - 1], li = el('li', '', c.line + ' '), a = el('a', '', songs[c.song]);
    a.href = '/' + c.song; li.append(a); return li;
  }));
  $('gb-none').hidden = save.clues.length > 0;
}
function enter(where, from) {
  place = where; map = where.map;
  sheets[where.id || 'hub'] = sheets[where.id || 'hub'] || load('tiles-' + (where.id || 'hub'));
  me = { ...(from ? find(map, from) : find(map, 'P')), way: 'down', from: null, at: 0 };
  // Coming out of a door puts you on the open tile next to it.
  if (from) { const [dx, dy] = Object.values(WAYS).find(([x, y]) => { const c = at(map, me.x + x, me.y + y); return !SOLID.has(c) && !blocked(c); }); me.x += dx; me.y += dy; }
  hearts = new Set(); held = ''; walking = null;
  play(where.song); board(); keep();
}

/* ---------- Fights ---------- */
const NAMES = { signal: 'Signal', static: 'Static', echo: 'Echo' };
const bars = () => {
  $('gb-foe-hp').max = fight.foe.max; $('gb-foe-hp').value = fight.foe.hp;
  $('gb-my-hp').max = fight.max; $('gb-my-hp').value = fight.hp;
  $('gb-foe-n').textContent = fight.foe.hp + ' of ' + fight.foe.max; $('gb-my-n').textContent = fight.hp + ' of ' + fight.max;
};
const told = (e, foe, tries) => ({
  strong: () => NAMES[e.mine] + ' beats ' + NAMES[e.theirs] + '. Strong hit, ' + e.n + '.',
  even: () => NAMES[e.mine] + ' meets ' + NAMES[e.theirs] + '. Even hit, ' + e.n + '.',
  weak: () => NAMES[e.theirs] + ' swallows your ' + NAMES[e.mine] + '. Weak hit, ' + e.n + '.',
  heart: () => 'You breathe until your heart is louder than the room. ' + e.n + ' life back.',
  listen: () => 'You stop swinging and listen.',
  heard: () => game.last.heard[e.n - 1],
  mirror: () => game.last.hints[Math.min(tries, game.last.hints.length - 1)] + ' You lose ' + e.n + '.',
  'will-not': () => e.who + ' steps up, looks at his face, and will not do it.',
  'call-heal': () => e.who + '. All your life comes back.',
  'call-shield': () => e.who + '. It cannot touch you this turn.',
  'call-hit': () => e.who + '. That one is worth ' + e.n + '.',
  hurt: () => foe.name + ' hits back for ' + e.n + '.',
  flip: () => foe.flip + ' The circle runs backward now: what lost, wins.'
}[e.what] || (() => ''))();
const SOUNDS = { strong: [520, 130], even: [300, 120], weak: [150, 90], heart: [330, 660], hurt: [110, 50], flip: [900, 60], heard: [220, 440], won: [440, 880], lost: [200, 40] };

async function battle(foe, kind, song) {
  fight = { ...startFight(save, makeFoe(kind, save)), art: foe.art, isWild: kind === 'wild' };
  let tries = 0, over;
  box.classList.add('fighting'); $('gb-foe').textContent = foe.name; $('gb-bars').hidden = false; face(foe.art); bars();
  if (song) play(song);
  if (foe.say) await talk(foe.name, foe.say);
  let line = kind === 'last' ? 'He puts his hands up, exactly the way you do.' : foe.name + ' is in the way.', isNamed = false;
  while (!over) {
    const tell = kind === 'last' ? '' : isNamed ? ' You can hear it coming: ' + NAMES[fight.next] + '.' : ' ' + game.tells[fight.next][fight.turn % 2];
    say(foe.name, line + tell);
    $('gb-wheel').textContent = fight.flipped ? 'Backward: Static beats Signal. Echo beats Static. Signal beats Echo.' : 'Signal beats Static. Static beats Echo. Echo beats Signal.';
    const gifts = game.worlds.filter((w) => save.cores.includes(w.id) && !fight.called.includes(w.boss.gift));
    const move = await buttons([...FREQS.map((f) => ({ text: NAMES[f], value: f })),
      { text: 'Heartbeat', note: 'x' + fight.hearts, value: 'heart', isOff: !fight.hearts }, { text: 'Listen', value: 'listen' },
      ...gifts.map((w) => ({ text: w.boss.gift, note: { hit: 'hit', heal: 'heal', shield: 'shield' }[w.boss.kind], value: { call: w.boss.gift, kind: w.boss.kind } }))]);
    const was = fight, r = turn(fight, move);
    fight = { ...was, ...r.fight }; over = r.over;
    line = r.said.map((e) => told(e, foe, tries)).filter(Boolean).join(' ');
    isNamed = r.said.some((e) => e.what === 'listen');
    if (r.said.some((e) => e.what === 'mirror')) tries += 1;
    r.said.forEach((e) => { if (SOUNDS[e.what]) beep(...SOUNDS[e.what]); });
    hitAt = performance.now(); bars();
    await wait(350);
  }
  say(foe.name, line); await buttons([{ text: 'Next' }]);
  const won = over === 'won', spoils = fight.foe.xp, was = levelOf(save.xp);
  save.hp = Math.max(1, fight.hp);
  fight = null; box.classList.remove('fighting'); $('gb-bars').hidden = true; $('gb-wheel').textContent = '';
  if (won) {
    save.xp += spoils;
    if (kind !== 'last') await talk(foe.name, ...(foe.after ? [foe.after] : []), 'Plus ' + spoils + ' XP.' + (levelOf(save.xp) > was ? ' Level ' + levelOf(save.xp) + '. Your heart gets louder.' : ''));
    if (levelOf(save.xp) > was) save.hp = maxHp(save);
  } else {
    save.hp = maxHp(save);
    await talk('THUMP', 'Everything goes quiet. Then one beat. You wake up back in The Loop, and you still have everything you remembered.');
    enter(game.hub);
  }
  return won;
}

/* ---------- Touching something ---------- */
const meet = {
  pet: async (ch) => { const p = petAt(ch); if (p.heal) save.hp = maxHp(save); await talk(p.name, p.say); },
  door: async (ch) => { const w = game.worlds[Number(ch) - 1]; beep(200, 500, 250); enter(w); await talk(titles[w.id], save.cores.includes(w.id) ? 'It is quiet in here now. Whoever this was, he is walking with you.' : 'Three memories are lying around in here. Somebody at the far end does not want you reading them.'); },
  out: async () => { const n = String(game.worlds.indexOf(place) + 1); save.hp = maxHp(save); enter(game.hub, n); },
  sign: () => talk('A sign', place.sign),
  heart: async () => { hearts.add(place.id); save.hp = maxHp(save); beep(330, 660); await talk('A heart', 'Somebody left this for you. All your life comes back.'); },
  clue: async (ch) => {
    const c = place.clues[ch - 1]; save.clues.push(spot(ch)); beep(440, 880, 200);
    const left = '123'.split('').filter((n) => !save.clues.includes(spot(n))).length;
    await talk('A memory', '"' + c.line + '" It is in your handwriting. The page says ' + songs[c.song] + '.', left ? left + ' more in this reality.' : place.boss.name + ' heard that. He is waiting for you.');
  },
  echo: async (ch) => { const foe = place.foes['ab'.indexOf(ch)], id = spot(ch); if (await battle(foe, 'echo')) save.beaten.push(id); },
  boss: async () => {
    const { boss, song, bossSong, id } = place;
    if ('123'.split('').some((n) => !save.clues.includes(spot(n)))) return talk(boss.name, 'Not yet. You do not even know whose memories you are stepping on. Go read all three.');
    if (!await battle(boss, 'boss', bossSong)) return;
    save.cores.push(id); save.hp = maxHp(save); play(song);
    await talk('He is walking with you now', boss.name + ' was you. He gives you ' + boss.gift + ', once in every fight.', save.cores.length === 9 ? 'That is all nine. Back in The Loop, the last door is humming.' : 9 - save.cores.length + ' more of you are still out there.');
  },
  last: async () => {
    const { last } = game;
    if (save.cores.length < 9) return talk('The last door', 'It has your name on it and nine empty hooks. ' + (save.cores.length ? save.cores.length + ' of them have somebody\'s coat now.' : 'Nobody has come home yet.'));
    say('The last door', last.ask);
    if (await buttons(last.answers.map((text, value) => ({ text, value }))) !== last.right) return talk('The last door', last.wrong);
    if (!await battle(last, 'last', last.song)) return;
    await talk('Player One', ...last.end);
    save = { ...START, xp: save.xp, run: save.run + 1, cores: [], clues: [], beaten: [] }; save.hp = maxHp(save);
    await talk('The Loop', last.again);
    enter(game.hub);
  }
};
async function touch(x, y) {
  const ch = at(map, x, y), t = thing(ch);
  if (!t) return;
  busy = true; held = ''; walking = null;
  await meet[t.what](ch);
  settle();
}
function settle() {
  busy = false; held = ''; say(isHub() ? game.hub.name : titles[place.id], 'Walk into something to meet it.'); board(); keep();
  canvas.focus({ preventScroll: true });
}

/* ---------- Walking ---------- */
function step(way) {
  const [dx, dy] = WAYS[way], x = me.x + dx, y = me.y + dy, c = at(map, x, y);
  me.way = way;
  if (thing(c)) return touch(x, y);
  if (SOLID.has(c)) { walking = null; return; }
  me.from = { x: me.x, y: me.y }; me.at = performance.now(); me.x = x; me.y = y;
  if (c === '*' && Math.random() < 0.13) {
    busy = true; held = ''; walking = null;
    const foe = place.foes[Math.random() < 0.5 ? 0 : 1];
    wait(180).then(() => battle({ name: 'A shape in the static', art: foe.art }, 'wild')).then(settle);
  }
}
const PACE = 140;
function tick(now) {
  const isMoving = me.from && now - me.at < PACE;
  if (!busy && !isMoving) { const way = held || (walking && walking.shift()); if (way) step(way); }
  draw(now);
  requestAnimationFrame(tick);
}

/* ---------- Drawing ---------- */
const noise = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 3;
function draw(now) {
  const beat = still.matches ? 0 : Math.floor(now / 450) % 2, sheet = sheets[place.id || 'hub'];
  const tile = (n, x, y, img = sheet) => g.drawImage(img, n * T, 0, T, T, Math.round(x), Math.round(y), T, T);
  if (fight) return drawFight(now, sheet);
  const t = me.from && !still.matches ? Math.min(1, (now - me.at) / PACE) : 1, from = me.from || me;
  const px = (from.x + (me.x - from.x) * t) * T, py = (from.y + (me.y - from.y) * t) * T;
  const cx = Math.max(0, Math.min(map[0].length * T - WIDE, px - WIDE / 2 + T / 2)), cy = Math.max(0, Math.min(map.length * T - TALL, py - TALL / 2 + T / 2));
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const sx = x * T - cx, sy = y * T - cy, n = noise(x, y) % 4;
    if (sx <= -T || sy <= -T || sx >= WIDE || sy >= TALL) return;
    if (ch === '#') return tile(4 + n, sx, sy);
    if (ch === '~') return tile(8 + beat, sx, sy);
    tile(ch === '*' ? 10 + (beat + x + y) % 2 : n, sx, sy);
    const th = thing(ch); if (!th) return;
    const bob = ['clue', 'heart'].includes(th.what) ? -beat : 0;
    if (th.what === 'pet') tile(8 + 'MBENA'.indexOf(ch), sx, sy, people);
    else if (th.what === 'last') tile(13, sx, sy, people);
    else if (th.what === 'door') {
      const own = game.worlds[ch - 1].id; sheets[own] = sheets[own] || load('tiles-' + own);
      if (save.cores.includes(own)) g.globalAlpha = 0.45;
      tile(15, sx, sy, sheets[own]); g.globalAlpha = 1;
    } else tile({ sign: 12, heart: 13, clue: 14, out: 15, echo: 16, boss: 17 }[th.what], sx, sy + bob);
  }));
  tile(POSE[me.way] + (t < 1 ? (me.x + me.y) % 2 : 0), px - cx, py - cy, people);
}
function drawFight(now, sheet) {
  const since = now - hitAt, isHit = !still.matches && since < 300;
  for (let y = 0; y < 9; y += 1) for (let x = 0; x < 10; x += 1) g.drawImage(sheet, (y < 5 ? 4 + noise(x, y) % 4 : noise(x, y) % 4) * T, 0, T, T, x * T, y * T, T, T);
  g.fillStyle = 'rgba(5,3,12,.62)'; g.fillRect(0, 0, WIDE, 80);
  const img = face(fight.art), x0 = 62 + (isHit ? Math.round(Math.sin(now / 18) * 3) : 0);
  if (img.complete && img.naturalWidth) {
    // Something made of static, and a boss that has fractured, come through in slices that do not line up.
    const isTorn = fight.isWild || fight.flipped, when = still.matches ? 1 : Math.floor(now / 160);
    for (let y = 0; y < 96; y += 8) {
      const slip = isTorn ? (noise(y, when) % 9 < 3 ? noise(when, y) % 13 - 6 : 0) : 0;
      g.drawImage(img, 0, y, 96, 8, x0 + slip, 12 + y, 96, 8);
    }
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(people, POSE.up * T, 0, T, T, 4, TALL - 46, 48, 48);
}

/* ---------- Hands ---------- */
box.addEventListener('keydown', (e) => {
  const way = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const acts = [...$('gb-acts').querySelectorAll('button:enabled')], i = acts.indexOf(document.activeElement);
  if (i >= 0 && e.key.startsWith('Arrow')) { e.preventDefault(); acts[(i + (way === 'right' || way === 'down' ? 1 : acts.length - 1)) % acts.length].focus(); return; }
  if (document.activeElement !== canvas || busy) return;
  if (way) { e.preventDefault(); walking = null; held = way; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const [dx, dy] = WAYS[me.way]; touch(me.x + dx, me.y + dy); }
});
addEventListener('keyup', (e) => { if (KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key] === held) held = ''; });
addEventListener('blur', () => { held = ''; });
document.querySelectorAll('[data-way-to]').forEach((b) => {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!busy) { walking = null; held = b.dataset.wayTo; } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((name) => b.addEventListener(name, () => { held = ''; }));
  // A screen reader or the Enter key sends a click with no pointer behind it: one step.
  b.addEventListener('click', (e) => { if (!e.detail && !busy) walking = [b.dataset.wayTo]; });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});
sound.addEventListener('click', () => setSound(sound.getAttribute('aria-pressed') !== 'true'));
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (sound.getAttribute('aria-pressed') === 'true' && audio.src) audio.play().catch(() => {}); });

/* ---------- Press start ---------- */
const read = (file) => fetch('/data/' + file + '.json').then((r) => { if (!r.ok) throw new Error(file); return r.json(); });
Promise.all([read('game'), read('catalog'), read('links')]).then(async ([data, catalog, links]) => {
  game = data; songs = links; titles = Object.fromEntries(catalog.worlds.map((w) => [w.id, w.title]));
  let old = null;
  try { old = JSON.parse(localStorage.getItem(SAVE)); } catch { /* no save to read */ }
  const has = Boolean(old && old.cores);
  say(game.title, has ? 'You have been here before. ' + old.cores.length + ' of nine came home.' : 'Nine realities. Nine bosses. One question nobody will answer for you.');
  const how = await buttons([...(has ? [{ text: 'Keep going', value: [true, true] }, { text: 'Keep going, quiet', value: [true, false] }] : [{ text: 'Start with sound', value: [false, true] }, { text: 'Start quiet', value: [false, false] }]),
    ...(has ? [{ text: 'Start over', value: [false, true] }] : [])]);
  save = how[0] ? old : structuredClone(START);
  setSound(how[1]);
  box.classList.add('on'); $('gb-title').hidden = true;
  enter(game.hub);
  box.scrollIntoView({ block: 'start' });
  requestAnimationFrame(tick);
  if (!how[0]) await talk('Player One', ...game.intro);
  settle();
}).catch(() => say('Signal lost', 'The game did not load. Refresh the page to try again.'));
