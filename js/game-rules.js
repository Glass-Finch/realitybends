/* The rules of Every Version of Me: maps, fights and levels, with no page and no drawing in them, so npm test can play the whole game.
   Three frequencies go in a circle. Each one beats the next. In the second half of a boss fight the circle turns around.
   The Programmer turns it around every other move. */
export const FREQS = ['signal', 'static', 'echo'];
export const BEATS = { signal: 'static', static: 'echo', echo: 'signal' };
// `extra` is every level under the nine that is finished, `two` is Queen Maki walking with you, `lead` is who is in front, `saw` is the other ending,
// `pet` is the one that came along, `wear` is what Player One has on, and `worn` is every level ever beaten, which is what opens the mirror.
// `score` is what goes on the scoreboard. The second row is what a player carries, and js/game-bag.js moves it around.
// `skill` is practice in each of the seven skills and `shards` is what the bench uses; js/game-skill.js looks after both.
export const START = { xp: 0, score: 0, hp: 36, cores: [], clues: [], beaten: [], run: 0, extra: [], two: false, lead: 0, saw: false, pet: '', wear: '', worn: [],
  tickets: 0, bag: {}, coats: {}, on: { hand: '', face: '', charm: '' }, held: [], gifts: 0, met: [], moved: [], skill: {}, shards: {} };
// Around again: what you learned stays, and so does anything under the nine.
export const loopOn = (save) => {
  const isExtra = (id) => save.extra.includes(id.split(':')[0]);
  const next = { ...save, run: save.run + 1, cores: [], clues: save.clues.filter(isExtra), beaten: save.beaten.filter(isExtra) };
  return { ...next, hp: maxHp(next) };
};
export const LISTENS = 3, HEARTS = 3;

export const levelOf = (xp) => 1 + Math.floor(Math.sqrt(xp / 12));
export const maxHp = (save) => 30 + 6 * levelOf(save.xp);
// What a run is worth. Stray fights in the static pay nothing, so nobody can stand in one spot and farm a score.
// A boss pays more the healthier you walk away. Every loop is worth half again as much, and going down costs something.
const WORTH = { clue: 100, echo: 250, boss: 1000, saga: 2000, end: 10000, coder: 20000, lost: -500 };
export const scoreAfter = (save, what, health = 0) => Math.max(0, save.score + (what === 'lost' ? WORTH.lost : Math.round((WORTH[what] + (what === 'boss' ? 1000 * health : 0)) * (1 + save.run / 2))));
// A game played before there was a score is paid for everything still in its save.
export const owed = (s) => s.clues.length * WORTH.clue + s.beaten.length * WORTH.echo + (s.cores.length + s.extra.length) * WORTH.boss + s.run * WORTH.end + (s.saw ? WORTH.coder : 0);
const strength = (save) => 6 + 2 * levelOf(save.xp);

// How strong the other one is depends on how many selves came back already, so the doors can be opened in any order.
// It expects a visitor one level up for every self. Anyone who fights more than that gets ahead of it.
export const makeFoe = (kind, { cores, run }) => {
  const tier = cores.length + run * 4, due = { xp: 12 * tier * tier }, life = maxHp(due), hit = strength(due);
  const made = (hits, bite, xp) => ({ kind, hp: Math.round(hit * hits), max: Math.round(hit * hits), atk: life * bite, xp: Math.round(xp) });
  if (kind === 'boss') return made(8 + tier * 0.3, 0.28 + tier * 0.012, 6 + 12 * tier);
  if (kind === 'coder') return made(20, 0.33, 300);
  if (kind === 'last') return { ...made(1, 0.2, 200), hp: LISTENS, max: LISTENS };
  return kind === 'wild' ? made(2, 0.12, 2 + 2 * tier) : made(4, 0.22, 3 + 6 * tier);
};
const pick = (list, roll) => list[Math.min(list.length - 1, Math.floor(roll() * list.length))];
const BARE = { hit: 0, strong: 0, guard: 0, hearts: 0, heal: 0, signal: 0, static: 0, echo: 0 };
export const startFight = (save, foe, roll = Math.random, power = '', gear = {}) => ({ power, gear: { ...BARE, ...gear }, woke: false, hasTurned: false, hp: save.hp, max: maxHp(save), atk: strength(save), foe, next: pick(FREQS, roll), hearts: HEARTS + (gear.hearts || 0), called: [], flipped: false, turn: 0 });

// 2 is a strong hit, 0.5 a weak one, 1 is even. Flipped turns the circle around.
export const match = (mine, theirs, flipped) => (mine === theirs ? 1 : (BEATS[mine] === theirs) !== flipped ? 2 : 0.5);

// One turn. `move` is a frequency, 'heart', 'listen', { call, kind } for a self that came back, or { use, does, n } for something out of a pocket. Returns the fight after it and what happened.
export function turn(fight, move, roll = Math.random) {
  const f = { ...fight, foe: { ...fight.foe }, called: [...fight.called], turn: fight.turn + 1 }, said = [];
  let guard = 1;
  const last = f.foe.kind === 'last';
  const hit = (n) => { const d = Math.max(1, Math.round(n * (1 + f.gear.hit) * (0.9 + roll() * 0.2))); f.foe.hp = Math.max(0, f.foe.hp - d); return d; };
  if (move === 'heart') {
    if (!f.hearts) return { fight, said: [{ what: 'no-heart' }] };
    f.hearts -= 1;
    const healed = Math.min(f.max - f.hp, Math.round(f.max * (0.5 + f.gear.heal)));
    f.hp += healed; guard = 0.5; said.push({ what: 'heart', n: healed });
  } else if (move === 'listen') {
    if (last) { f.foe.hp -= 1; guard = 0; said.push({ what: 'heard', n: LISTENS - f.foe.hp }); }
    else { guard = 0.35; said.push({ what: 'listen' }); }
  } else if (move.use) {
    // He is you. Nothing in your pockets is for that, except what keeps you standing.
    if (last && move.does !== 'heal') return { fight, said: [{ what: 'not-here' }] };
    if (move.does === 'heal') { const n = Math.min(f.max - f.hp, Math.round(f.max * move.n)); f.hp += n; guard = 0.5; said.push({ what: 'use-heal', who: move.use, n }); }
    else if (move.does === 'shield') { guard = 0; said.push({ what: 'use-shield', who: move.use }); }
    else if (move.does === 'flip') { f.flipped = !f.flipped; guard = 0.5; said.push({ what: 'use-flip', who: move.use }); }
    else said.push({ what: 'use-hit', who: move.use, n: hit(f.atk * move.n) });
  } else if (move.call) {
    if (f.called.includes(move.call)) return { fight, said: [{ what: 'called' }] };
    f.called.push(move.call);
    if (last) said.push({ what: 'will-not', who: move.call });
    else if (move.kind === 'heal') { const n = f.max - f.hp; f.hp = f.max; said.push({ what: 'call-heal', who: move.call, n }); }
    else if (move.kind === 'shield') { guard = 0; said.push({ what: 'call-shield', who: move.call }); }
    else said.push({ what: 'call-hit', who: move.call, n: hit(f.atk * 2.5) });
  } else if (last) {
    // You are hitting yourself. That is the clue.
    const d = Math.round(f.max * 0.2); f.hp = Math.max(0, f.hp - d); guard = 0; said.push({ what: 'mirror', n: d });
  } else {
    const m = match(move, f.next, f.flipped);
    guard = m === 2 ? 0.4 : m === 1 ? 1 : 1.4;
    said.push({ what: m === 2 ? 'strong' : m === 1 ? 'even' : 'weak', n: hit(f.atk * m * (1 + f.gear[move]) * (m === 2 ? 1 + f.gear.strong : 1)), mine: move, theirs: f.next });
  }
  // What the pet does. In the last fight they all sit down, because they know who that is.
  const pet = last ? '' : f.power;
  if (pet === 'bite' && f.foe.hp > 0) said.push({ what: 'pet-bite', n: hit(f.atk * 0.3) });
  if (pet === 'dodge' && f.turn % 3 === 0 && guard) { guard = 0; said.push({ what: 'pet-dodge' }); }
  if (f.foe.hp <= 0) { said.push({ what: 'won' }); return { fight: f, said, over: 'won' }; }
  if (guard && f.hp > 0) { const d = Math.max(1, Math.round(f.foe.atk * guard * (1 - f.gear.guard) * (0.85 + roll() * 0.3))); f.hp = Math.max(0, f.hp - d); said.push({ what: 'hurt', n: d }); }
  if (f.hp <= 0 && pet === 'wake' && !f.woke) { f.woke = true; f.hp = Math.round(f.max * 0.4); said.push({ what: 'pet-wake', n: f.hp }); }
  if (pet === 'heal' && f.hp > 0 && f.hp < f.max) { const n = Math.min(f.max - f.hp, Math.ceil(f.max * 0.06)); f.hp += n; said.push({ what: 'pet-heal', n }); }
  if (pet === 'tell' && f.turn % 2 === 1) said.push({ what: 'pet-tell' });
  if (f.hp <= 0) { said.push({ what: 'lost' }); return { fight: f, said, over: 'lost' }; }
  if (f.foe.kind === 'boss' && !f.hasTurned && f.foe.hp <= f.foe.max / 2) { f.flipped = true; f.hasTurned = true; said.push({ what: 'flip' }); }
  if (f.foe.kind === 'coder' && f.turn % 2 === 0) { f.flipped = !f.flipped; said.push({ what: 'rewrite' }); }
  f.next = pick(FREQS, roll);
  return { fight: f, said };
}

/* ---------- Maps ---------- */
export const SOLID = new Set(['#', '~']);
// Water, with or without something swimming in it.
export const isWater = (ch) => ch === '~' || ch === 'f';
export const find = (map, ch) => { for (let y = 0; y < map.length; y += 1) { const x = map[y].indexOf(ch); if (x >= 0) return { x, y }; } return null; };
export const at = (map, x, y) => (map[y] || '')[x] || '#';
const SIDES = [[0, -1, 'up'], [1, 0, 'right'], [0, 1, 'down'], [-1, 0, 'left']];

// The shortest walk from one tile to the one beside another. People and things in the way are walked around, static only when there is no other road.
export function route(map, from, to, blocked = () => false) {
  for (const avoid of [true, false]) {
    const seen = new Map([[from.x + ',' + from.y, null]]), line = [from];
    while (line.length) {
      const p = line.shift();
      if (Math.abs(p.x - to.x) + Math.abs(p.y - to.y) <= 1) {
        const steps = []; let q = p;
        for (let back = seen.get(q.x + ',' + q.y); back; back = seen.get(q.x + ',' + q.y)) { steps.unshift(back.way); q = back.from; }
        const turnTo = SIDES.find(([dx, dy]) => p.x + dx === to.x && p.y + dy === to.y);
        return turnTo ? [...steps, turnTo[2]] : steps;
      }
      for (const [dx, dy, way] of SIDES) {
        const x = p.x + dx, y = p.y + dy, c = at(map, x, y), id = x + ',' + y;
        if (seen.has(id) || SOLID.has(c) || (avoid && c === '*') || blocked(c)) continue;
        seen.set(id, { from: p, way }); line.push({ x, y });
      }
    }
  }
  return null;
}
