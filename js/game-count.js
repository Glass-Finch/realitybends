/* How much the game gets played: one to a number in the database, and nothing about who.
   A minute counts while the game is on the screen and somebody touched it in the last two. */
import { isReal } from './signal.js';
import { knowsGame, post } from './plays.js';

const SEEN = 'rb-game-seen';
let touched = 0;

export const tick = async (what) => { if (isReal() && await knowsGame()) post('rpc/realitybends_game_tick', { what }).catch(() => { /* the game does not wait for a counter */ }); };

export function count(box) {
  tick('play');
  // The first time this browser ever plays. The mark stays here, so the database never knows which browser it was.
  try { if (!localStorage.getItem(SEEN)) { localStorage.setItem(SEEN, '1'); tick('player'); } } catch { /* a private window is not counted twice, it is not counted */ }
  touched = Date.now();
  ['pointerdown', 'keydown'].forEach((name) => box.addEventListener(name, () => { touched = Date.now(); }));
  setInterval(() => { if (!document.hidden && Date.now() - touched < 120000) tick('minute'); }, 60000);
}

// The days added up, with the two numbers people ask for next.
export function gameTotals(days) {
  const sum = (key) => days.reduce((n, d) => n + d[key], 0), plays = sum('plays'), minutes = sum('minutes');
  return { players: sum('players'), plays, minutes, each: plays ? Math.round(minutes / plays) : 0, losses: sum('losses'), endings: sum('endings') };
}
