/* Every Version of Me, at /game. The rules and the maps' logic are in js/game-rules.js, the realities and every word in data/game.json.
   js/game-draw.js draws it. This file runs it, plays his songs and listens for taps and keys. Nothing makes a sound before a tap. */
import { $, el } from './shared.js';
import { FREQS, START, levelOf, loopOn, maxHp, makeFoe, startFight, turn, SOLID, find, at, route, scoreAfter, owed } from './game-rules.js';
import { unpacked, drop, give, keepFor, gearOf, payFor, ticketsOwed } from './game-bag.js';
import { stub, coat } from './game-shop.js';
import { fishing, bench, NAMES } from './game-work.js';
import { addShards, lesson, practiced, rareDrop, shardsFor, skillAt, train, wiser } from './game-skill.js';
import { menu, icon } from './game-menu.js';
import { painter } from './game-draw.js';
import { count, tick as counted } from './game-count.js';
import { board as scoreboard } from './game-board.js';
import { steering, thumbs } from './game-pad.js';

const SAVE = 'rb-game', PACE = 150;
const WAYS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const KEYS = { ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left' };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const steer = steering();
const box = $('gb'), canvas = $('gb-screen'), sound = $('gb-sound'), audio = $('gb-audio');
const wait = (ms) => new Promise((done) => { setTimeout(done, still.matches ? 0 : ms); });
const picture = painter(canvas, still);

let game, goods, start = null, titles, songs, save, place, map, me, line = [], busy = true, fight = null, wipeAt = 0, backdrop = '', store = '', cameIn = 0, flagAt = 0, isSigning = false, hearts = new Set();
// What is done in here counts on the rest of the site too. If that part does not load, the game does not care.
const hunt = import('./hunt.js');
const brag = (marks, songList) => hunt.then((m) => m.mark(marks, songList)).catch(() => {});
const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch { /* a private window keeps it until the page closes */ } };
const earn = (what, health) => { save.score = scoreAfter(save, what, health); };
const isHub = () => place === game.hub;
const spot = (ch) => place.id + ':' + ch;
const nameOf = (where) => where.name || titles[where.id];
const levels = () => [...game.worlds, ...game.unders];
// The level under this one, if there is one, and the saga a level is part of.
const under = (w) => game.unders.find((u) => u.of === w.id);
const sagaOf = (w) => game.sagas.find((s) => s.need.includes(w.id));
// Counted by what was ever beaten, so a saga stays closed after the loop starts over.
const closed = (saga) => saga.need.filter((id) => save.worn.includes(id)).length;
const isHome = (w) => save.cores.includes(w.id) || save.extra.includes(w.id);
const shirt = () => game.closet.wear.findIndex((w) => w.id === save.wear);
// Who is walking behind, in order: the other player, then the pet.
const crew = () => { me.who = save.two ? save.lead : 0; line = [...(save.two ? [1 - save.lead] : []), ...(save.pet ? [save.pet] : [])].map((who) => ({ who })); gather(); };
// Everybody starts on a tile of their own, as close as there is room, so nobody is hiding behind you.
function gather() {
  const taken = [me], list = [me];
  line = line.map((p) => {
    while (list.length) {
      const from = list[0];
      for (const [dx, dy] of [WAYS.left, WAYS.right, WAYS.down, WAYS.up]) {
        const x = from.x + dx, y = from.y + dy, c = at(map, x, y);
        if (SOLID.has(c) || c === '*' || blocked(c) || taken.some((q) => q.x === x && q.y === y)) continue;
        const spotted = { x, y, way: 'down', from: null, at: 0, who: p.who };
        taken.push(spotted); list.push(spotted);
        return spotted;
      }
      list.shift();
    }
    return { ...me, from: null, who: p.who };
  });
}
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
  $('gb-acts').replaceChildren(...list.map(({ text, value, isOff, note, href, pic }) => {
    if (href) { const a = el('a', 'btn', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-describedby', 'nt'); return a; }
    const b = el('button', 'btn', text);
    b.type = 'button'; b.disabled = Boolean(isOff);
    if (pic >= 0) b.prepend(icon(pic));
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
  if (ch === 'f') return { what: 'fish', name: 'The water' };
  if (isHub()) {
    if (ch === 'K') return { what: 'bench', name: 'The bench' };
    if (ch === 'F') return { what: 'last', name: 'The last door' };
    if (ch === 'Q') return save.two ? null : { what: 'maki', name: game.maki.name };
    if (ch === 'S') return { what: 'stub', name: goods.stub.name };
    if (ch === 'C') return { what: 'coat', name: goods.coat.name };
    if (ch === 'W') return { what: 'mirror', name: game.closet.name };
    if (ch === save.pet) return null;
    if (petAt(ch)) return { what: 'pet', name: petAt(ch).name };
    const w = game.worlds[Number(ch) - 1];
    return w ? { what: 'door', id: w.id, isDone: isHome(w), name: titles[w.id] + (isHome(w) ? ', done' : '') } : null;
  }
  if (ch === 'P') return { what: 'out', name: 'The way back' };
  // The way further down is always there. You only see it once the boss is off it.
  if (ch === 'T') return isHome(place) ? { what: 'trap', name: under(place).hatch + (isHome(under(place)) ? ', done' : '') } : null;
  if (ch === 's') return { what: 'sign', name: 'A sign' };
  if (ch === 'h') return hearts.has(place.id) ? null : { what: 'heart', name: 'A heart' };
  if (ch >= '1' && ch <= '9') return save.clues.includes(spot(ch)) ? null : { what: 'clue', name: 'A memory' };
  if (ch === 'B') return isHome(place) ? null : { what: 'boss', name: place.boss.name };
  return save.beaten.includes(spot(ch)) ? null : { what: 'echo', name: place.foes['ab'.indexOf(ch)].name };
};
const blocked = (ch) => Boolean(thing(ch));

const walkTo = (x, y) => steer.follow(route(map, me, { x, y }, blocked));
// The name of whatever is close, floating over it. Only what is right beside you, or the names cover the room.
function label() {
  const near = $('gb-near');
  let best = null, far = 2;
  if (!busy) for (let y = me.y - 1; y <= me.y + 1; y += 1) for (let x = me.x - 1; x <= me.x + 1; x += 1) {
    const t = thing(at(map, x, y)), d = Math.abs(x - me.x) + Math.abs(y - me.y) - (x === me.x + WAYS[me.way][0] && y === me.y + WAYS[me.way][1] ? 0.5 : 0);
    if (t && d < far) { far = d; best = { x, y, name: t.name }; }
  }
  near.hidden = !best;
  if (!best) return;
  const [x, y] = picture.shareOf(best.x, best.y), isBelow = y < 0.16 || best.y > me.y;
  near.textContent = best.name;
  near.classList.toggle('under', isBelow);
  near.style.setProperty('--x', Math.max(0.16, Math.min(0.84, x)) * 100 + '%');
  near.style.setProperty('--y', (isBelow ? y + 0.09 : y - 0.05) * 100 + '%');
}

const standing = () => 'Score ' + save.score.toLocaleString('en-US') + ' / Level ' + levelOf(save.xp) + ' / Life ' + save.hp + ' of ' + maxHp(save) + ' / Selves ' + save.cores.length + ' of 9 / Tickets ' + save.tickets.toLocaleString('en-US') + (save.run ? ' / Loop ' + (save.run + 1) : '') + (save.saw ? ' / Both endings' : '');
function board() {
  $('gb-place').textContent = nameOf(place);
  $('gb-switch').hidden = !save.two;
  $('gb-card-go').hidden = !save.run;
  $('gb-stats').textContent = standing();
  const go = [];
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    const t = thing(ch); if (!t) return;
    const li = el('li'), b = el('button', 'gb-chip', t.name);
    b.type = 'button'; b.onclick = () => { if (!busy) { box.scrollIntoView({ block: 'start' }); canvas.focus({ preventScroll: true }); walkTo(x, y); } };
    li.append(b); go.push(li);
  }));
  $('gb-go').replaceChildren(...go);
}
function enter(where, from) {
  place = where; map = where.map;
  picture.ready(where.id || 'hub'); cameIn = performance.now();
  me = { ...(from ? find(map, from) : find(map, 'P')), way: 'down', from: null, at: 0 };
  // Coming out of a door puts you on the open tile next to it.
  if (from) { const [dx, dy] = Object.values(WAYS).find(([x, y]) => { const c = at(map, me.x + x, me.y + y); return !SOLID.has(c) && !blocked(c); }); me.x += dx; me.y += dy; }
  crew();
  hearts = new Set(); steer.clear();
  play(where.song); board(); keep();
  // The name of the saga hangs over the room for a moment, the way those old games did it.
  const saga = sagaOf(where), flag = $('gb-saga');
  flag.hidden = !saga; flag.textContent = saga ? saga.name : '';
  clearTimeout(flagAt); flagAt = setTimeout(() => { flag.hidden = true; }, 2600);
}

/* ---------- Fights ---------- */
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
  'use-heal': () => e.who + '. ' + e.n + ' life back.',
  'use-shield': () => 'You hold up ' + e.who + '. Nothing touches you this turn.',
  'use-flip': () => e.who + '. It lands on its edge, and the circle turns around.',
  'use-hit': () => e.who + '. That one is worth ' + e.n + '.',
  'not-here': () => 'You reach in your pocket and stop. Not in here. Not at him.',
  flip: () => foe.flip + ' The circle runs backward now: what lost, wins.',
  rewrite: () => foe.flip,
  'pet-heal': () => 'Miko purrs. ' + e.n + ' life back.',
  'pet-bite': () => 'Emiko bites it for ' + e.n + '.',
  'pet-dodge': () => 'Nyx trips it. It misses you.',
  'pet-tell': () => 'Bella saw that one coming.',
  'pet-wake': () => 'You went down. Azura sat on your chest until you got up.'
}[e.what] || (() => ''))();
const SOUNDS = { strong: [520, 130], even: [300, 120], weak: [150, 90], heart: [330, 660], hurt: [110, 50], flip: [900, 60], rewrite: [900, 60], heard: [220, 440], won: [440, 880], lost: [200, 40] };

// What is worth reaching for in a fight.
const mineToUse = () => goods.items.filter((i) => save.bag[i.id] && ['heal', 'hit', 'shield', 'flip'].includes(i.does));
const petOf = (ch) => game.pets.find((p) => p.ch === ch);
async function battle(foe, kind, song) {
  picture.scene(foe.art); beep(700, 90, 420, 'sawtooth');
  wipeAt = performance.now(); await wait(460); wipeAt = 0; cameIn = performance.now();
  fight = { ...startFight(save, makeFoe(kind, save), Math.random, save.pet ? petOf(save.pet).power : '', practiced(save, gearOf(save, goods.items))), pet: kind === 'last' ? '' : save.pet, wear: shirt(), art: foe.art, isWild: kind === 'wild', lead: save.lead, hitAt: -1e6 };
  let tries = 0, over;
  const ups = new Set(), practice = (id, n) => { if (train(save, id, n)) ups.add(id); };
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
        ...(mineToUse().length ? [{ text: 'Pockets', value: 'pockets' }] : []),
        ...(gifts.length ? [{ text: 'Call', note: String(gifts.length), value: 'call' }] : [])]);
      if (move === 'pockets') move = await buttons([...mineToUse().map((i) => ({ text: i.name, pic: goods.items.indexOf(i), note: 'x' + save.bag[i.id], value: { use: i.name, does: i.does, n: i.n, id: i.id } })), { text: 'Back', value: null }]);
      // Everybody who came home, once each. Back costs nothing.
      if (move === 'call') move = await buttons([...gifts.map((b) => ({ text: b.gift, note: b.kind, value: { call: b.gift, kind: b.kind } })), { text: 'Back', value: null }]);
    }
    const was = fight, r = turn(fight, move);
    fight = { ...was, ...r.fight }; over = r.over;
    if (move.id && r.fight !== was) drop(save, move.id);
    line = r.said.map((e) => told(e, foe, tries)).filter(Boolean).join(' ');
    r.said.map(lesson).filter(Boolean).forEach(([id, n]) => practice(id, n));
    isNamed = r.said.some((e) => e.what === 'listen' || e.what === 'pet-tell');
    if (r.said.some((e) => e.what === 'mirror')) tries += 1;
    r.said.forEach((e) => { if (SOUNDS[e.what]) beep(...SOUNDS[e.what]); });
    Object.assign(fight, { hitAt: performance.now(), move, landed: r.said.some((e) => ['strong', 'even', 'weak', 'call-hit', 'use-hit'].includes(e.what)), hurt: r.said.some((e) => ['hurt', 'mirror'].includes(e.what)) });
    bars();
    await wait(430);
    if (save.two && !over) fight.lead = 1 - fight.lead;
  }
  say(foe.name, line); await buttons([{ text: 'Next' }]);
  const won = over === 'won', spoils = wiser(save, fight.foe.xp), shard = fight.next, was = levelOf(save.xp);
  save.hp = Math.max(1, fight.hp);
  fight = null; box.classList.remove('fighting'); $('gb-bars').hidden = true; $('gb-wheel').textContent = ''; cameIn = performance.now();
  if (won) {
    save.xp += spoils;
    addShards(save, shard, shardsFor(kind));
    const pay = payFor(save, kind, gearOf(save, goods.items).luck); save.tickets += pay;
    if (kind !== 'last' && kind !== 'coder') await talk(foe.name, ...(foe.after ? [foe.after] : []), 'Plus ' + spoils + ' XP, ' + pay + ' tickets and ' + shardsFor(kind) + ' ' + NAMES[shard] + (shardsFor(kind) === 1 ? ' shard.' : ' shards.') + (levelOf(save.xp) > was ? ' Level ' + levelOf(save.xp) + '. Your heart gets louder.' : ''));
    if (levelOf(save.xp) > was) save.hp = maxHp(save);
    const rare = rareDrop(goods.items, kind);
    if (rare) {
      // Nobody loses a rare one to full pockets. It goes on a hook instead.
      const isKept = give(save, rare.id);
      if (!isKept) keepFor(save, rare.id);
      beep(330, 1320, 500); await talk('Something rare fell out of it', rare.name + '. ' + rare.text + (isKept ? '' : ' Your pockets are full, so the Coat Check has it.'));
    }
    if (ups.size) await talk('Practice', [...ups].map((id) => goods.skills.find((k) => k.id === id).name + ' is level ' + skillAt(save, id) + ' now.').join(' '));
  } else {
    save.hp = maxHp(save); earn('lost'); counted('loss');
    await talk('THUMP', 'Everything goes quiet. Then one beat. You wake up back in The Loop, and you still have everything you remembered.');
    enter(game.hub); await offer();
  }
  return won;
}

// Asked after a loss and at an ending, and only when the run beats what this visitor already put up.
let scores = null;
async function offer() {
  if (!scores || save.score <= scores.best()) return;
  say('The scoreboard', 'This run is worth ' + save.score.toLocaleString('en-US') + '. Nobody beats a number they have to look at.');
  if (await buttons([{ text: 'Put my name up', value: true }, { text: 'Not now', value: false }])) { keep(); isSigning = true; scores.open(); }
}

/* ---------- Touching something ---------- */
// A counter with somebody behind it. Their picture fills the screen while you talk.
const counter = async (who, words, art) => { backdrop = art; await who({ save, items: goods.items, words, say, talk, ask: buttons, beep, place: place.id || 'hub' }); backdrop = ''; };
const meet = {
  stub: () => counter(stub, goods.stub, 'stub'),
  fish: () => counter(fishing, goods.fishing, 'fishing'),
  bench: () => counter(bench, goods.bench, 'bench'),
  coat: () => counter(coat, goods.coat, 'coat-check'),
  pet: async (ch) => { const p = petAt(ch); if (p.heal) save.hp = maxHp(save); await talk(p.name, save.run && p.later ? p.later : p.say);
    say(p.name, p.does);
    if (await buttons([{ text: 'Bring ' + p.name, value: true }, { text: 'Not now', value: false }])) { save.pet = ch; crew(); brag(['pet:' + ch]); }
  },
  mirror: async () => {
    const { closet } = game, has = (w) => (w.need === 'two' ? save.two : [...save.cores, ...save.extra, ...save.worn].includes(w.need)), open = closet.wear.filter(has);
    if (!open.length) return talk(closet.name, closet.empty);
    say(closet.name, closet.ask);
    const id = await buttons([...open.map((w) => ({ text: w.name, value: w.id })), { text: closet.none, value: '' }]), got = open.find((w) => w.id === id);
    save.wear = id;
    if (!got) return;
    brag(['wear:' + id]);
    say(closet.name, closet.on + ' ' + closet.real);
    await buttons([{ text: 'Next' }, { text: 'See the real one', href: store + '/products/' + got.handle }]);
  },
  maki: async () => {
    const { maki } = game; say(maki.name, maki.meet);
    if (await buttons(maki.ask.map((text, i) => ({ text, value: i })))) return talk(maki.name, maki.no);
    save.two = true; crew(); brag(['two']); beep(440, 880, 250); await talk(maki.name, maki.join);
  },
  trap: async () => { beep(300, 70, 400); enter(under(place)); await talk(place.name, isHome(place) ? place.quiet : place.enter); },
  door: async (ch) => { const w = game.worlds[Number(ch) - 1]; beep(200, 500, 250); enter(w); await talk(titles[w.id], isHome(w) ? 'It is quiet in here now. Whoever this was, he is walking with you.' : 'Three memories are lying around in here. Somebody at the far end does not want you reading them.'); },
  out: async () => {
    save.hp = maxHp(save);
    if (place.of) return enter(game.worlds.find((w) => w.id === place.of), 'T');
    enter(game.hub, String(game.worlds.indexOf(place) + 1));
  },
  sign: () => talk('A sign', place.sign),
  heart: async () => { hearts.add(place.id); save.hp = maxHp(save); beep(330, 660); await talk('A heart', 'Somebody left this for you. All your life comes back.'); },
  clue: async (ch) => {
    const c = place.clues[ch - 1]; save.clues.push(spot(ch)); earn('clue'); train(save, 'memory', 8); beep(440, 880, 200);
    await talk('A memory', '"' + c.line + '" It is in your handwriting. The page says ' + songs[c.song] + '.', unread() ? unread() + ' more down here.' : place.boss.name + ' heard that. He is waiting for you.');
  },
  echo: async (ch) => { const foe = place.foes['ab'.indexOf(ch)], id = spot(ch); if (await battle(foe, 'echo')) { save.beaten.push(id); earn('echo'); } },
  boss: async () => {
    const { boss, song, bossSong, id } = place;
    if (unread()) return talk(boss.name, 'Not yet. You do not even know whose memories you are stepping on. Go read every one of them.');
    if (!await battle(boss, 'boss', bossSong)) return;
    (place.of ? save.extra : save.cores).push(id);
    const saga = sagaOf(place), isNew = !save.worn.includes(id);
    earn('boss', save.hp / maxHp(save));
    // Once a shirt fits, it still fits after the loop starts over.
    if (isNew) save.worn.push(id);
    save.moved = save.moved.filter((x) => x !== id);
    brag(['boss:' + id], [bossSong]); save.hp = maxHp(save); play(song);
    await talk('He is walking with you now', boss.name + ' was you. He gives you ' + boss.gift + ', once in every fight. His song, ' + songs[bossSong] + ', is yours to download.', place.done || (save.cores.length === 9 ? 'That is all nine. Back in The Loop, the last door is humming.' : 9 - save.cores.length + ' more of you are still out there.'));
    if (isNew && saga && closed(saga) === saga.need.length) { earn('saga'); beep(330, 990, 500); await talk(saga.name, saga.end); }
    if (under(place) && !isHome(under(place))) await talk(nameOf(place), 'Something just opened in the floor, back by the way you came in.');
  },
  last: async () => {
    const { last, coder } = game;
    if (save.cores.length < 9) return talk('The last door', 'It has your name on it and nine empty hooks. ' + (save.cores.length ? save.cores.length + ' of them have somebody\'s coat now.' : 'Nobody has come home yet.'));
    // The second time around there is a fourth answer. It can only be read by somebody who has read Page 17.
    const isAround = save.run > 0, canAsk = isAround && save.extra.includes('page-17');
    say('The last door', last.ask + (isAround && !canAsk ? ' ' + coder.hint : ''));
    const said = await buttons([...last.answers, ...(canAsk ? [coder.ask] : [])].map((text, value) => ({ text, value })));
    if (said === last.answers.length) return secret(coder);
    if (said !== last.right) return talk('The last door', last.wrong);
    if (!await battle(last, 'last', last.song)) return;
    brag(['end']); earn('end'); counted('ending');
    await talk('Player One', ...last.end);
    await around(last.again);
  }
};
async function around(words) { save = loopOn(save); await talk('The Loop', words); enter(game.hub); showCard(); await offer(); }
async function showCard() {
  const out = $('gb-card');
  try {
    const { card } = await import('./game-card.js');
    out.replaceChildren(...await card(picture, { words: game.card, level: levelOf(save.xp), run: save.run, saw: save.saw, two: save.two, pet: save.pet, wear: shirt() }));
  } catch { out.replaceChildren(el('p', '', 'The card did not come out. Try again.')); }
}
async function secret(coder) {
  if (!await battle(coder, 'coder', coder.song)) return;
  brag(['coder'], [coder.song]); earn('coder'); counted('ending');
  // He is right there while he talks, and then the mask comes off.
  backdrop = coder.art; await talk(coder.name, coder.after);
  backdrop = game.last.art; await talk(coder.name, ...coder.end);
  backdrop = '';
  say('The screen', coder.question);
  await talk('The screen', await buttons(coder.answers.map((text, i) => ({ text, value: i }))) ? coder.no : coder.yes, coder.sure);
  save.saw = true;
  await around(coder.again);
}
async function touch(x, y) {
  const ch = at(map, x, y), t = thing(ch);
  if (!t) return;
  busy = true; steer.clear();
  await meet[t.what](ch);
  settle();
}
function settle() {
  busy = false; steer.clear(); say(nameOf(place), 'Walk into something, or tap it.'); board(); keep();
  // Somebody typing their name keeps the keyboard.
  if (!isSigning) canvas.focus({ preventScroll: true });
  isSigning = false;
}

/* ---------- Walking ---------- */
function step(way) {
  const [dx, dy] = WAYS[way], x = me.x + dx, y = me.y + dy, c = at(map, x, y);
  me.way = way;
  if (thing(c)) return touch(x, y);
  if (SOLID.has(c)) return;
  const was = { x: me.x, y: me.y }, now = performance.now();
  // Everybody behind steps onto the tile the one in front just left.
  let free = was;
  line = line.map((p) => {
    const to = free; free = { x: p.x, y: p.y };
    return { ...to, who: p.who, way: (Object.entries(WAYS).find(([, [a, b]]) => p.x + a === to.x && p.y + b === to.y) || [p.way])[0], from: free, at: now };
  });
  Object.assign(me, { from: was, at: now, x, y });
  if (c === '*' && Math.random() < 0.13) {
    busy = true; steer.clear();
    const foe = place.foes[Math.random() < 0.5 ? 0 : 1];
    wait(180).then(() => battle({ name: 'A shape in the static', art: foe.art }, 'wild')).then(settle);
  }
}
function tick(now) {
  requestAnimationFrame(tick);
  box.classList.toggle('room', Boolean(place) && !backdrop && !fight);
  if (!place) return picture.title(now);
  const isMoving = me.from && now - me.at < PACE;
  if (!busy && !isMoving) { const way = steer.next(now); if (way) step(way); }
  if (backdrop) picture.painting(now, backdrop);
  else if (fight) picture.fight(now, fight);
  else picture.world(now, { id: place.id || 'hub', map, air: place.air, me, line, wear: shirt(), thing, pace: PACE });
  label();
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
  if (way) { e.preventDefault(); if (!e.repeat) steer.press(way, way, performance.now()); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const [dx, dy] = WAYS[me.way]; touch(me.x + dx, me.y + dy); }
});
addEventListener('keyup', (e) => steer.release(KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]));
addEventListener('blur', () => steer.clear());
// A tap on the room walks there. Things stand taller than their tile, so a tap on somebody's head still means them.
canvas.addEventListener('click', (e) => {
  if (busy || !place) return;
  const r = canvas.getBoundingClientRect(), edge = canvas.clientLeft, sx = (e.clientX - r.left - edge) / canvas.clientWidth, sy = (e.clientY - r.top - edge) / canvas.clientHeight, t = picture.tileAt(sx, sy);
  const to = thing(at(map, t.x, t.y)) ? t : thing(at(map, t.x, t.y + 1)) ? { x: t.x, y: t.y + 1 } : t;
  if (to.x === me.x && to.y === me.y) return;
  walkTo(to.x, to.y);
});
thumbs($('gb-pad'), steer, () => busy);
document.querySelectorAll('[data-way-to]').forEach((b) => {
  // A screen reader or the Enter key sends a click with no pointer behind it: one step.
  b.addEventListener('click', (e) => { if (!e.detail && !busy) { steer.press('click', b.dataset.wayTo, performance.now()); steer.release('click'); } });
});
$('gb-switch').addEventListener('click', () => { if (busy) return; save.lead = 1 - save.lead; crew(); keep(); canvas.focus({ preventScroll: true }); });

/* ---------- The Start menu ---------- */
const isOpen = () => box.classList.contains('menu');
function shutMenu() { box.classList.remove('menu'); $('gb-menu').hidden = true; $('gb-start').setAttribute('aria-expanded', 'false'); settle(); }
function openMenu() {
  if (busy) return;
  busy = true; steer.clear();
  start = start || menu({ save: () => save, items: goods.items, words: goods.menu, skills: goods.skills, levels: levels(), sagas: game.sagas, titles, songs, stats: standing,
    beside: () => [...(save.two ? [[game.maki.name, 'Walking with you. She takes every other turn in a fight.']] : []), ...(save.pet ? [[petOf(save.pet).name, petOf(save.pet).does]] : [])].map(([name, text]) => { const li = el('li'), d = el('div'); d.append(el('b', '', name), el('span', '', text)); li.append(d); return li; }),
    use: (i) => {
      if (i.does === 'home') { if (isHub()) return 'You are already in The Loop. Save it.'; drop(save, i.id); enter(game.hub); return ''; }
      if (save.hp >= maxHp(save)) return 'You have all your life. Save it.';
      drop(save, i.id); save.hp = Math.min(maxHp(save), save.hp + Math.round(maxHp(save) * i.n)); board(); keep(); return i.name + '. ' + save.hp + ' of ' + maxHp(save) + ' life.';
    },
    load: (line) => {
      const next = unpacked(line, START, { levels: levels(), pets: game.pets.map((p) => p.ch), shirts: game.closet.wear.map((w) => w.id), items: goods.items, skills: goods.skills.map((k) => k.id) });
      if (!next) return false;
      save = next; enter(game.hub); shutMenu(); return true;
    } }, shutMenu);
  box.classList.add('menu'); $('gb-menu').hidden = false; $('gb-start').setAttribute('aria-expanded', 'true'); start.open();
}
$('gb-start').addEventListener('click', () => (isOpen() ? shutMenu() : openMenu()));
$('gb-shut').addEventListener('click', shutMenu);
box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); shutMenu(); } else if (e.key === 'm' && document.activeElement === canvas && !e.ctrlKey && !e.metaKey) openMenu(); });
$('gb-card-go').addEventListener('click', showCard);
sound.addEventListener('click', () => setSound(sound.getAttribute('aria-pressed') !== 'true'));
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (sound.getAttribute('aria-pressed') === 'true' && audio.src) audio.play().catch(() => {}); });

/* ---------- Press start ---------- */
const read = (file) => fetch('/data/' + file + '.json').then((r) => { if (!r.ok) throw new Error(file); return r.json(); });
Promise.all([read('game'), read('catalog'), read('links'), read('site'), read('game-items')]).then(async ([data, catalog, links, site, things]) => {
  game = data; goods = things; songs = links; store = site.storeUrl; titles = Object.fromEntries(catalog.worlds.map((w) => [w.id, w.title]));
  let old = null;
  try { old = JSON.parse(localStorage.getItem(SAVE)); } catch { /* no save to read */ }
  const has = Boolean(old && old.cores);
  requestAnimationFrame(tick);
  say(game.title, has ? 'You have been here before. ' + old.cores.length + ' of nine came home.' : 'Nine realities. Nine bosses. One question nobody will answer for you.');
  const how = await buttons([...(has ? [{ text: 'Keep going', value: [true, true] }, { text: 'Keep going, quiet', value: [true, false] }] : [{ text: 'Start with sound', value: [false, true] }, { text: 'Start quiet', value: [false, false] }]),
    ...(has ? [{ text: 'Start over', value: [false, true] }] : [])]);
  save = { ...structuredClone(START), ...(how[0] ? old : {}) };
  if (how[0] && !('score' in old)) save.score = owed(save);
  scoreboard(() => save.score).then((s) => { scores = s; }).catch(() => { /* the game plays without it */ });
  // A game played before the rest of the site was counting gets its credit now.
  save.worn = [...new Set([...save.worn, ...save.cores, ...save.extra, ...(save.run ? game.worlds.map((w) => w.id) : [])])];
  // What came over from another phone does not count here until it is done here, so one line of letters cannot hand out every song.
  const won = levels().filter((w) => save.worn.includes(w.id) && !save.moved.includes(w.id)), isMine = !save.moved.length;
  if (won.length || (save.two && isMine)) brag([...won.map((w) => 'boss:' + w.id), ...(isMine ? [...(save.two ? ['two'] : []), ...(save.run ? ['end'] : []), ...(save.saw ? ['coder'] : []), ...(save.pet ? ['pet:' + save.pet] : [])] : [])], [...won.map((w) => w.bossSong), ...(save.saw && isMine ? [game.coder.song] : [])]);
  if (how[0] && !('tickets' in old)) save.tickets = ticketsOwed(save);
  setSound(how[1]); count(box);
  box.classList.add('on'); $('gb-title').hidden = true; $('gb-start').hidden = false;
  enter(game.hub);
  box.scrollIntoView({ block: 'start' });
  if (!how[0]) await talk('Player One', ...game.intro);
  settle();
}).catch(() => say('Signal lost', 'The game did not load. Refresh the page to try again.'));
