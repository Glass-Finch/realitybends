/* Every Version of Me, at /game. The rules and the maps' logic are in js/game-rules.js, the realities and every word in data/game.json.
   js/game-draw.js draws it. This file runs it, plays his songs and listens for taps and keys. Nothing makes a sound before a tap. */
import { $, el } from './shared.js';
import { FREQS, START, levelOf, loopOn, maxHp, makeFoe, startFight, turn, SOLID, find, at, route } from './game-rules.js';
import { painter } from './game-draw.js';

const SAVE = 'rb-game', PACE = 150;
const WAYS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const KEYS = { ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left' };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const box = $('gb'), canvas = $('gb-screen'), sound = $('gb-sound'), audio = $('gb-audio');
const wait = (ms) => new Promise((done) => { setTimeout(done, still.matches ? 0 : ms); });
const picture = painter(canvas, still);

let game, titles, songs, save, place, map, me, tail = null, busy = true, held = '', walking = null, fight = null, wipeAt = 0, cameIn = 0, hearts = new Set();
const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { /* a private window keeps it until the page closes */ } };
const isHub = () => place === game.hub;
const spot = (ch) => place.id + ':' + ch;
const nameOf = (where) => where.name || titles[where.id];
const levels = () => [...game.worlds, game.under];
const isHome = (w) => save.cores.includes(w.id) || save.extra.includes(w.id);
const unread = () => place.clues.filter((c, i) => !save.clues.includes(spot(i + 1))).length;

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
    if (ch === 'Q') return save.two ? null : { what: 'maki', name: game.maki.name };
    if (petAt(ch)) return { what: 'pet', name: petAt(ch).name };
    const w = game.worlds[Number(ch) - 1];
    return w ? { what: 'door', id: w.id, isDone: isHome(w), name: titles[w.id] + (isHome(w) ? ', done' : '') } : null;
  }
  if (ch === 'P') return { what: 'out', name: 'The way back' };
  // The trapdoor is always there. You only see it once the Ringmaster is off it.
  if (ch === 'T') return isHome(place) ? { what: 'trap', name: isHome(game.under) ? 'The trapdoor, done' : 'A trapdoor' } : null;
  if (ch === 's') return { what: 'sign', name: 'A sign' };
  if (ch === 'h') return hearts.has(place.id) ? null : { what: 'heart', name: 'A heart' };
  if (ch >= '1' && ch <= '9') return save.clues.includes(spot(ch)) ? null : { what: 'clue', name: 'A memory' };
  if (ch === 'B') return isHome(place) ? null : { what: 'boss', name: place.boss.name };
  return save.beaten.includes(spot(ch)) ? null : { what: 'echo', name: place.foes['ab'.indexOf(ch)].name };
};
const blocked = (ch) => Boolean(thing(ch));

function board() {
  $('gb-place').textContent = nameOf(place);
  $('gb-switch').hidden = !save.two;
  $('gb-stats').textContent = 'Level ' + levelOf(save.xp) + ' / Life ' + save.hp + ' of ' + maxHp(save) + ' / Selves ' + save.cores.length + ' of 9' + (isHome(game.under) ? ' and Page 17' : '') + (save.run ? ' / Loop ' + (save.run + 1) : '') + (save.saw ? ' / Both endings' : '');
  const go = [];
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const t = thing(ch); if (!t) return;
    const li = el('li'), b = el('button', 'gb-chip', t.name);
    b.type = 'button'; b.onclick = () => { if (!busy) { box.scrollIntoView({ block: 'start' }); canvas.focus({ preventScroll: true }); walking = route(map, me, { x, y }, blocked); } };
    li.append(b); go.push(li);
  }));
  $('gb-go').replaceChildren(...go);
  $('gb-memories').replaceChildren(...save.clues.map((id) => {
    const [world, n] = id.split(':'), c = levels().find((w) => w.id === world).clues[n - 1], li = el('li', '', c.line + ' '), a = el('a', '', songs[c.song]);
    a.href = '/' + c.song; li.append(a); return li;
  }));
  $('gb-none').hidden = save.clues.length > 0;
}
function enter(where, from) {
  place = where; map = where.map;
  picture.ready(where.id || 'hub'); cameIn = performance.now();
  me = { ...(from ? find(map, from) : find(map, 'P')), way: 'down', from: null, at: 0 };
  // Coming out of a door puts you on the open tile next to it.
  if (from) { const [dx, dy] = Object.values(WAYS).find(([x, y]) => { const c = at(map, me.x + x, me.y + y); return !SOLID.has(c) && !blocked(c); }); me.x += dx; me.y += dy; }
  tail = save.two ? { ...me } : null;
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
  flip: () => foe.flip + ' The circle runs backward now: what lost, wins.',
  rewrite: () => foe.flip
}[e.what] || (() => ''))();
const SOUNDS = { strong: [520, 130], even: [300, 120], weak: [150, 90], heart: [330, 660], hurt: [110, 50], flip: [900, 60], rewrite: [900, 60], heard: [220, 440], won: [440, 880], lost: [200, 40] };

async function battle(foe, kind, song) {
  picture.scene(foe.art); beep(700, 90, 420, 'sawtooth');
  wipeAt = performance.now(); await wait(460); wipeAt = 0; cameIn = performance.now();
  fight = { ...startFight(save, makeFoe(kind, save)), art: foe.art, isWild: kind === 'wild', lead: save.lead, hitAt: -1e6 };
  let tries = 0, over;
  box.classList.add('fighting'); $('gb-foe').textContent = foe.name; $('gb-bars').hidden = false; bars();
  if (song) play(song);
  if (foe.say) await talk(foe.name, foe.say);
  let line = kind === 'last' ? 'He puts his hands up, exactly the way you do.' : foe.name + ' is in the way.', isNamed = false;
  while (!over) {
    const tell = kind === 'last' ? '' : isNamed ? ' You can hear it coming: ' + NAMES[fight.next] + '.' : ' ' + game.tells[fight.next][fight.turn % 2];
    const mine = ['Player One', game.maki.name][fight.lead];
    $('gb-me').textContent = save.two ? mine : 'You';
    say(foe.name, line + tell + (save.two ? ' Your move, ' + mine + '.' : ''));
    $('gb-wheel').textContent = fight.flipped ? 'Backward: Static beats Signal. Echo beats Static. Signal beats Echo.' : 'Signal beats Static. Static beats Echo. Echo beats Signal.';
    const gifts = [...levels().filter(isHome).map((w) => w.boss), ...(save.two ? [game.maki] : [])].filter((b) => !fight.called.includes(b.gift));
    let move;
    while (!move) {
      move = await buttons([...FREQS.map((f) => ({ text: NAMES[f], value: f })),
        { text: 'Heartbeat', note: 'x' + fight.hearts, value: 'heart', isOff: !fight.hearts }, { text: 'Listen', value: 'listen' },
        ...(gifts.length ? [{ text: 'Call', note: String(gifts.length), value: 'call' }] : [])]);
      // Everybody who came home, once each. Back costs nothing.
      if (move === 'call') move = await buttons([...gifts.map((b) => ({ text: b.gift, note: b.kind, value: { call: b.gift, kind: b.kind } })), { text: 'Back', value: null }]);
    }
    const was = fight, r = turn(fight, move);
    fight = { ...was, ...r.fight }; over = r.over;
    line = r.said.map((e) => told(e, foe, tries)).filter(Boolean).join(' ');
    isNamed = r.said.some((e) => e.what === 'listen');
    if (r.said.some((e) => e.what === 'mirror')) tries += 1;
    r.said.forEach((e) => { if (SOUNDS[e.what]) beep(...SOUNDS[e.what]); });
    Object.assign(fight, { hitAt: performance.now(), move, landed: r.said.some((e) => ['strong', 'even', 'weak', 'call-hit'].includes(e.what)), hurt: r.said.some((e) => ['hurt', 'mirror'].includes(e.what)) });
    bars();
    await wait(430);
    if (save.two && !over) fight.lead = 1 - fight.lead;
  }
  say(foe.name, line); await buttons([{ text: 'Next' }]);
  const won = over === 'won', spoils = fight.foe.xp, was = levelOf(save.xp);
  save.hp = Math.max(1, fight.hp);
  fight = null; box.classList.remove('fighting'); $('gb-bars').hidden = true; $('gb-wheel').textContent = ''; cameIn = performance.now();
  if (won) {
    save.xp += spoils;
    if (kind !== 'last' && kind !== 'coder') await talk(foe.name, ...(foe.after ? [foe.after] : []), 'Plus ' + spoils + ' XP.' + (levelOf(save.xp) > was ? ' Level ' + levelOf(save.xp) + '. Your heart gets louder.' : ''));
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
  pet: async (ch) => { const p = petAt(ch); if (p.heal) save.hp = maxHp(save); await talk(p.name, save.run && p.later ? p.later : p.say); },
  maki: async () => {
    const { maki } = game; say(maki.name, maki.meet);
    if (await buttons(maki.ask.map((text, i) => ({ text, value: i })))) return talk(maki.name, maki.no);
    save.two = true; tail = { ...me }; beep(440, 880, 250); await talk(maki.name, maki.join);
  },
  trap: async () => { beep(300, 70, 400); enter(game.under); await talk('Page 17', isHome(place) ? 'The page is finished down here. It is still warm.' : 'Somebody tore this floor out of the book. Seven scraps of it are still lying around.'); },
  door: async (ch) => { const w = game.worlds[Number(ch) - 1]; beep(200, 500, 250); enter(w); await talk(titles[w.id], isHome(w) ? 'It is quiet in here now. Whoever this was, he is walking with you.' : 'Three memories are lying around in here. Somebody at the far end does not want you reading them.'); },
  out: async () => {
    save.hp = maxHp(save);
    if (place === game.under) return enter(game.worlds.find((w) => find(w.map, 'T')), 'T');
    enter(game.hub, String(game.worlds.indexOf(place) + 1));
  },
  sign: () => talk('A sign', place.sign),
  heart: async () => { hearts.add(place.id); save.hp = maxHp(save); beep(330, 660); await talk('A heart', 'Somebody left this for you. All your life comes back.'); },
  clue: async (ch) => {
    const c = place.clues[ch - 1]; save.clues.push(spot(ch)); beep(440, 880, 200);
    await talk('A memory', '"' + c.line + '" It is in your handwriting. The page says ' + songs[c.song] + '.', unread() ? unread() + ' more down here.' : place.boss.name + ' heard that. He is waiting for you.');
  },
  echo: async (ch) => { const foe = place.foes['ab'.indexOf(ch)], id = spot(ch); if (await battle(foe, 'echo')) save.beaten.push(id); },
  boss: async () => {
    const { boss, song, bossSong, id } = place;
    if (unread()) return talk(boss.name, 'Not yet. You do not even know whose memories you are stepping on. Go read every one of them.');
    if (!await battle(boss, 'boss', bossSong)) return;
    (place === game.under ? save.extra : save.cores).push(id); save.hp = maxHp(save); play(song);
    await talk('He is walking with you now', boss.name + ' was you. He gives you ' + boss.gift + ', once in every fight.', place.done || (save.cores.length === 9 ? 'That is all nine. Back in The Loop, the last door is humming.' : 9 - save.cores.length + ' more of you are still out there.'));
  },
  last: async () => {
    const { last, coder } = game;
    if (save.cores.length < 9) return talk('The last door', 'It has your name on it and nine empty hooks. ' + (save.cores.length ? save.cores.length + ' of them have somebody\'s coat now.' : 'Nobody has come home yet.'));
    // The second time around there is a fourth answer. It can only be read by somebody who has read Page 17.
    const isAround = save.run > 0, canAsk = isAround && isHome(game.under);
    say('The last door', last.ask + (isAround && !canAsk ? ' ' + coder.hint : ''));
    const said = await buttons([...last.answers, ...(canAsk ? [coder.ask] : [])].map((text, value) => ({ text, value })));
    if (said === last.answers.length) return secret(coder);
    if (said !== last.right) return talk('The last door', last.wrong);
    if (!await battle(last, 'last', last.song)) return;
    await talk('Player One', ...last.end);
    await around(last.again);
  }
};
async function around(line) { save = loopOn(save); await talk('The Loop', line); enter(game.hub); }
async function secret(coder) {
  if (!await battle(coder, 'coder', coder.song)) return;
  await talk(coder.name, ...coder.end);
  say('The screen', coder.question);
  await talk('The screen', await buttons(coder.answers.map((text, i) => ({ text, value: i }))) ? coder.no : coder.yes, coder.sure);
  save.saw = true;
  await around(coder.again);
}
async function touch(x, y) {
  const ch = at(map, x, y), t = thing(ch);
  if (!t) return;
  busy = true; held = ''; walking = null;
  await meet[t.what](ch);
  settle();
}
function settle() {
  busy = false; held = ''; say(nameOf(place), 'Walk into something to meet it.'); board(); keep();
  canvas.focus({ preventScroll: true });
}

/* ---------- Walking ---------- */
function step(way) {
  const [dx, dy] = WAYS[way], x = me.x + dx, y = me.y + dy, c = at(map, x, y);
  me.way = way;
  if (thing(c)) return touch(x, y);
  if (SOLID.has(c)) { walking = null; return; }
  const was = { x: me.x, y: me.y }, now = performance.now();
  // Whoever is second steps onto the tile the first one just left.
  if (tail) tail = { ...was, way: (Object.entries(WAYS).find(([, [a, b]]) => tail.x + a === was.x && tail.y + b === was.y) || [way])[0], from: { x: tail.x, y: tail.y }, at: now };
  Object.assign(me, { from: was, at: now, x, y });
  if (c === '*' && Math.random() < 0.13) {
    busy = true; held = ''; walking = null;
    const foe = place.foes[Math.random() < 0.5 ? 0 : 1];
    wait(180).then(() => battle({ name: 'A shape in the static', art: foe.art }, 'wild')).then(settle);
  }
}
function tick(now) {
  requestAnimationFrame(tick);
  if (!place) return picture.title(now);
  const isMoving = me.from && now - me.at < PACE;
  if (!busy && !isMoving) { const way = held || (walking && walking.shift()); if (way) step(way); }
  if (fight) picture.fight(now, fight);
  else picture.world(now, { id: place.id || 'hub', map, air: place.air, me, tail, lead: save.lead, thing, pace: PACE });
  if (still.matches) return;
  if (wipeAt) picture.wipe((now - wipeAt) / 420);
  else if (now - cameIn < 260) picture.fade(1 - (now - cameIn) / 260);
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
$('gb-switch').addEventListener('click', () => { if (busy) return; save.lead = 1 - save.lead; if (tail) [me, tail] = [{ ...tail, from: null }, { ...me, from: null }]; keep(); canvas.focus({ preventScroll: true }); });
sound.addEventListener('click', () => setSound(sound.getAttribute('aria-pressed') !== 'true'));
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (sound.getAttribute('aria-pressed') === 'true' && audio.src) audio.play().catch(() => {}); });

/* ---------- Press start ---------- */
const read = (file) => fetch('/data/' + file + '.json').then((r) => { if (!r.ok) throw new Error(file); return r.json(); });
Promise.all([read('game'), read('catalog'), read('links')]).then(async ([data, catalog, links]) => {
  game = data; songs = links; titles = Object.fromEntries(catalog.worlds.map((w) => [w.id, w.title]));
  let old = null;
  try { old = JSON.parse(localStorage.getItem(SAVE)); } catch { /* no save to read */ }
  const has = Boolean(old && old.cores);
  requestAnimationFrame(tick);
  say(game.title, has ? 'You have been here before. ' + old.cores.length + ' of nine came home.' : 'Nine realities. Nine bosses. One question nobody will answer for you.');
  const how = await buttons([...(has ? [{ text: 'Keep going', value: [true, true] }, { text: 'Keep going, quiet', value: [true, false] }] : [{ text: 'Start with sound', value: [false, true] }, { text: 'Start quiet', value: [false, false] }]),
    ...(has ? [{ text: 'Start over', value: [false, true] }] : [])]);
  save = { ...structuredClone(START), ...(how[0] ? old : {}) };
  setSound(how[1]);
  box.classList.add('on'); $('gb-title').hidden = true;
  enter(game.hub);
  box.scrollIntoView({ block: 'start' });
  if (!how[0]) await talk('Player One', ...game.intro);
  settle();
}).catch(() => say('Signal lost', 'The game did not load. Refresh the page to try again.'));
