/* What a player gets better at in /game: seven skills, the fight with a fish, what fights leave behind, and what the bench can make of it.
   No page and no drawing in here, so npm test can use it. The things themselves are in data/game-items.json. */
import { give, drop } from './game-bag.js';
import { FREQS } from './game-rules.js';

// Nothing in here goes past seventeen.
export const TOP = 17;
const STEP = 12, EACH = 0.03;
export const skillAt = (s, id) => Math.min(TOP, 1 + Math.floor(Math.sqrt((s.skill[id] || 0) / STEP)));
// How far along the next level is, from 0 to 1.
export const toNext = (s, id) => { const at = skillAt(s, id); return at === TOP ? 1 : ((s.skill[id] || 0) - STEP * (at - 1) ** 2) / (STEP * (2 * at - 1)); };
// Answers true when that was enough for a new level.
export function train(s, id, n) {
  const was = skillAt(s, id);
  s.skill = { ...s.skill, [id]: (s.skill[id] || 0) + n };
  return skillAt(s, id) > was;
}
// What practice adds to a fight, on top of what is worn.
export const practiced = (s, gear) => ({ ...gear, heal: EACH * (skillAt(s, 'heart') - 1), ...Object.fromEntries(FREQS.map((f) => [f, EACH * (skillAt(s, f) - 1)])) });
// What one move in a fight teaches, by what came of it.
const TAUGHT = { strong: 3, even: 2, weak: 1, heart: 5, listen: 1 };
export const lesson = (e) => (TAUGHT[e.what] ? [{ heart: 'heart', listen: 'memory' }[e.what] || e.mine, TAUGHT[e.what]] : null);
export const wiser = (s, xp) => Math.round(xp * (1 + EACH * (skillAt(s, 'memory') - 1)));

/* ---------- Fish ---------- */
// It does one of three things, and each has one right answer. There is no clock on it, so nobody has to be fast.
const ANSWER = { runs: 'let', rests: 'reel', shakes: 'hold' };
const any = (list, roll) => list[Math.min(list.length - 1, Math.floor(roll() * list.length))];
export const biting = (items, s, place, bait = 0) => items.filter((i) => i.from === 'water' && (i.where === 'any' || i.where === place) && i.need <= skillAt(s, 'fishing') + bait);
// The harder a fish is to get, the less often it bites. Practice and bait lean toward the good ones.
export function cast(items, s, place, bait = 0, roll = Math.random) {
  const list = biting(items, s, place, bait), lean = (skillAt(s, 'fishing') - 1) * 0.15 + bait, odds = list.map((i) => i.odds + lean * (i.need - 1) * 0.5);
  let at = roll() * odds.reduce((a, b) => a + b, 0);
  const fish = list.find((i, n) => { at -= odds[n]; return at < 0; }) || list[list.length - 1];
  return { fish, got: 0, strain: 0, holds: 2 + Math.floor(skillAt(s, 'fishing') / 5) + bait, does: any(Object.keys(ANSWER), roll) };
}
export function pull(line, move, roll = Math.random) {
  const isRight = ANSWER[line.does] === move, next = { ...line, got: line.got + Number(isRight), strain: line.strain + Number(!isRight), does: any(Object.keys(ANSWER), roll) };
  return { line: next, isRight, over: next.got >= line.fish.pull ? 'caught' : next.strain >= line.holds ? 'snapped' : '' };
}
export const fishXp = (fish) => 3 * fish.pull + 2 * fish.need;

/* ---------- What a fight leaves behind ---------- */
const SHARDS = { wild: 1, echo: 2, boss: 4 }, ODDS = { wild: 1 / 24, echo: 1 / 10, boss: 1 / 4 };
export const shardsFor = (kind) => SHARDS[kind] || 0;
export const addShards = (s, id, n) => { s.shards = { ...s.shards, [id]: (s.shards[id] || 0) + n }; };
// Most of the time, nothing.
export const rareDrop = (items, kind, roll = Math.random) => (roll() < (ODDS[kind] || 0) ? any(items.filter((i) => i.from === 'rare' && i.drops.includes(kind)), roll) || null : null);

/* ---------- The bench ---------- */
export const plans = (items, s) => items.filter((i) => i.from === 'bench' && i.need <= skillAt(s, 'tuning'));
export const canMake = (s, item) => FREQS.every((f) => (s.shards[f] || 0) >= item.shards[f]) && (!item.takes || Boolean(s.bag[item.takes]));
export function make(s, item) {
  if (!canMake(s, item)) return false;
  // What goes into it leaves its space behind.
  const was = s.bag;
  if (item.takes) drop(s, item.takes);
  if (!give(s, item.id)) { s.bag = was; return false; }
  s.shards = Object.fromEntries(FREQS.map((f) => [f, (s.shards[f] || 0) - item.shards[f]]));
  return true;
}
export const makeXp = (item) => 6 + 8 * item.need;
