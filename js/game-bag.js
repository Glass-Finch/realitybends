/* What a player carries in /game: tickets, pockets, what is worn, and what hangs at the Coat Check. No page and no drawing in here, so npm test can use it.
   What every thing is and does is in data/game-items.json. */
export const ROOM = 10;
const PAY = { wild: 2, echo: 10, boss: 40 };
export const SLOTS = ['hand', 'face', 'charm'];

export const carried = (s) => Object.values(s.bag).reduce((n, k) => n + k, 0);
export const isWorn = (item) => SLOTS.includes(item.kind);
const has = (s, id) => Boolean(s.bag[id] || s.coats[id] || Object.values(s.on).includes(id));

// From one pile to another, one at a time. A pile with none left of something forgets it.
const less = (pile, id) => { const { [id]: n, ...rest } = pile; return n > 1 ? { ...rest, [id]: n - 1 } : rest; };
const more = (pile, id) => ({ ...pile, [id]: (pile[id] || 0) + 1 });
export const drop = (s, id) => { s.bag = less(s.bag, id); };
export function give(s, id) {
  if (carried(s) >= ROOM) return false;
  s.bag = more(s.bag, id);
  if (!s.held.includes(id)) s.held.push(id);
  return true;
}
export const hang = (s, id) => { drop(s, id); s.coats = more(s.coats, id); };
// Straight onto a hook, for when the pockets are full.
export function keepFor(s, id) { s.coats = more(s.coats, id); if (!s.held.includes(id)) s.held.push(id); }
export const unhang = (s, id) => { if (!give(s, id)) return false; s.coats = less(s.coats, id); return true; };

// Putting one thing on sends the other one back to the pockets, into the space the first one left.
export function wear(s, item) {
  drop(s, item.id);
  if (s.on[item.kind]) give(s, s.on[item.kind]);
  s.on = { ...s.on, [item.kind]: item.id };
}
export const takeOff = (s, slot) => { if (!give(s, s.on[slot])) return false; s.on = { ...s.on, [slot]: '' }; return true; };
// Everything worn, added up: what it does, and by how much.
export const gearOf = (s, items) => items.filter((i) => Object.values(s.on).includes(i.id)).reduce((g, i) => ({ ...g, [i.does]: g[i.does] + i.n }), { hit: 0, strong: 0, guard: 0, hearts: 0, luck: 0, bait: 0 });

// Tickets. Another loop pays half again as much, and a game from before there was a booth is paid for what it already did.
export const payFor = (s, kind, luck = 0) => Math.round((PAY[kind] || 0) * (1 + s.run / 2) * (1 + luck));
export const ticketsOwed = (s) => s.worn.length * PAY.boss + s.beaten.length * PAY.echo;
// Fish, things off the bench and things that fell out of a fight are never on his shelf, but he will buy them.
// What Stub has out depends on how many selves came home. He only ever had one of anything you can wear.
export const stock = (items, s) => items.filter((i) => i.price && !i.from && i.need <= s.worn.length && !(isWorn(i) && has(s, i.id)));
export const buy = (s, item) => { if (s.tickets < item.price || !give(s, item.id)) return false; s.tickets -= item.price; return true; };
export const worth = (item) => Math.floor(item.price / 2);
export const sell = (s, item) => { drop(s, item.id); s.tickets += worth(item); };
export const nextGift = (gifts, s) => { const g = gifts[s.gifts]; return g && g.need <= s.worn.length ? g.id : ''; };

/* A game carried to another phone as a line of letters. Nothing is sent anywhere: the player copies it out of one browser and into another.
   Whatever comes in is checked against what the game knows, so a broken line can never break the game. */
const MARK = 'RB1-';
export const packed = (s) => MARK + btoa(JSON.stringify(s)).replace(/=+$/, '');
export function unpacked(line, start, { levels, pets, shirts, items, skills }) {
  let old;
  try { old = JSON.parse(atob(line.replace(/\s+/g, '').slice(MARK.length))); } catch { return null; }
  if (!line.trim().startsWith(MARK) || !old || !Array.isArray(old.cores)) return null;
  const ids = items.map((i) => i.id), nine = levels.filter((l) => !l.of).map((l) => l.id), deep = levels.filter((l) => l.of).map((l) => l.id);
  const num = (n, top) => (Number.isFinite(n) ? Math.max(0, Math.min(top, Math.floor(n))) : 0), list = (a, ok) => [...new Set(Array.isArray(a) ? a.filter((x) => typeof x === 'string' && ok(x)) : [])];
  const spot = (kind) => (x) => { const [id, ch] = x.split(':'), l = levels.find((w) => w.id === id); return Boolean(l) && (kind === 'clue' ? Boolean(l.clues[Number(ch) - 1]) : ch === 'a' || ch === 'b'); };
  const pile = (p, most) => { let left = most; return Object.fromEntries(Object.entries(p && typeof p === 'object' ? p : {}).filter(([id]) => ids.includes(id)).map(([id, n]) => { const k = Math.min(left, num(n, most)); left -= k; return [id, k]; }).filter(([, n]) => n)); };
  const on = Object.fromEntries(SLOTS.map((slot) => [slot, old.on && items.some((i) => i.kind === slot && i.id === old.on[slot]) ? old.on[slot] : '']));
  const counts = (p, names, top) => Object.fromEntries(names.filter((n) => p && num(p[n], top)).map((n) => [n, num(p[n], top)]));
  return { ...start, skill: counts(old.skill, skills, 1e6), shards: counts(old.shards, ['signal', 'static', 'echo'], 1e5), xp: num(old.xp, 1e6), score: num(old.score, 5e6), hp: Math.max(1, num(old.hp, 1e5)), run: num(old.run, 999), tickets: num(old.tickets, 1e6), gifts: num(old.gifts, 99), lead: num(old.lead, 1),
    two: old.two === true, saw: old.saw === true, cores: list(old.cores, (x) => nine.includes(x)), extra: list(old.extra, (x) => deep.includes(x)), worn: list(old.worn, (x) => nine.includes(x) || deep.includes(x)),
    clues: list(old.clues, spot('clue')), beaten: list(old.beaten, spot('self')), held: list(old.held, (x) => ids.includes(x)), met: list(old.met, (x) => ['stub', 'coat'].includes(x)),
    pet: pets.includes(old.pet) ? old.pet : '', wear: shirts.includes(old.wear) ? old.wear : '', moved: list(old.worn, (x) => nine.includes(x) || deep.includes(x)), bag: pile(old.bag, ROOM), coats: pile(old.coats, 999), on };
}
