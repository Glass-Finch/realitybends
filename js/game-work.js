/* The two things to do in /game that are not a fight or a shop: fishing, and making things at the bench.
   The words are in data/game-items.json and the rules in js/game-skill.js. */
import { ROOM, SLOTS, carried, gearOf, give } from './game-bag.js';
import { canMake, cast, fishXp, make, makeXp, plans, pull, skillAt, train } from './game-skill.js';
import { FREQS } from './game-rules.js';

const any = (lines) => lines[Math.floor(Math.random() * lines.length)];
export const NAMES = { signal: 'Signal', static: 'Static', echo: 'Echo' };
export const shardWords = (shards) => FREQS.filter((f) => shards[f]).map((f) => shards[f] + ' ' + NAMES[f]).join(', ');
const levelUp = (isUp, name, n) => (isUp ? ' ' + name + ' is level ' + n + ' now.' : '');

export async function fishing({ save, items, words, say, talk, ask, beep, place }) {
  const moves = Object.entries(words.moves).map(([value, text]) => ({ text, value }));
  let line = words.hello + (save.skill.fishing ? '' : ' ' + words.learn);
  for (;;) {
    say(words.name, line + ' Fishing level ' + skillAt(save, 'fishing') + '. Pockets: ' + carried(save) + ' of ' + ROOM + '.');
    if (await ask(words.ask.map((text, value) => ({ text, value })))) return;
    await talk(words.name, any(words.wait)); beep(200, 90, 160);
    let on = cast(items, save, place, gearOf(save, items).bait), over = '', said = '';
    while (!over) {
      say(words.name, said + any(words.tells[on.does]));
      const r = pull(on, await ask(moves)), left = r.line.holds - r.line.strain;
      said = any(words[r.isRight ? 'right' : 'wrong']) + (r.isRight ? ' ' : left === 1 ? ' One more of those and it is gone. ' : ' '); beep(...(r.isRight ? [300, 500, 90] : [180, 90, 140]));
      on = r.line; over = r.over;
    }
    if (over === 'snapped') { const isUp = train(save, 'fishing', 2); line = words.snapped + levelUp(isUp, 'Fishing', skillAt(save, 'fishing')); continue; }
    const { fish } = on, isNew = !save.held.includes(fish.id), isUp = train(save, 'fishing', fishXp(fish)), isKept = give(save, fish.id);
    if (!isKept && isNew) save.held.push(fish.id);
    beep(440, 880, 260);
    say(fish.name, (isNew ? 'A new one. ' : '') + fish.text + (isKept ? '' : ' ' + words.full) + levelUp(isUp, 'Fishing', skillAt(save, 'fishing')));
    await ask([{ text: 'Next', pic: items.indexOf(fish) }]);
    line = words.hello;
  }
}

export async function bench({ save, items, words, say, talk, ask, beep }) {
  const back = { text: 'Back', value: null }, mine = () => 'Shards: ' + (shardWords(save.shards) || 'none') + '. Tuning level ' + skillAt(save, 'tuning') + '.';
  let line = words.hello;
  for (;;) {
    const list = plans(items, save), next = items.find((i) => i.from === 'bench' && !list.includes(i));
    say(words.name, line + ' ' + mine() + (next ? ' ' + next.name + ' at level ' + next.need + '.' : ''));
    const item = await ask([...list.map((i) => ({ text: i.name, pic: items.indexOf(i), note: shardWords(i.shards), value: i })), back]);
    if (!item) return;
    const isReady = canMake(save, item);
    say(item.name, item.text + ' It takes ' + shardWords(item.shards) + (item.takes ? ', and ' + items.find((i) => i.id === item.takes).name + ' out of your pockets' : '') + '. ' + (isReady ? '' : save.shards.signal || save.shards.static || save.shards.echo ? words.short : words.none));
    if (!await ask([...(isReady ? [{ text: 'Make it', value: true }] : []), back])) { line = words.hello; continue; }
    if (!make(save, item)) { line = words.full; continue; }
    const isUp = train(save, 'tuning', makeXp(item)); beep(260, 1040, 300);
    await talk(item.name, words.made + levelUp(isUp, 'Tuning', skillAt(save, 'tuning')) + (SLOTS.includes(item.kind) ? ' Put it on from the Start menu, under Wearing.' : ''));
    line = words.hello;
  }
}
