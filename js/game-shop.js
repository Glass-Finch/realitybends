/* The two people in The Loop you can do business with: Stub sells, and the Coat Check holds on to things.
   Every word they say is in data/game-items.json. What moves where is decided in js/game-bag.js. */
import { ROOM, SLOTS, buy, carried, give, hang, nextGift, sell, stock, unhang, worth } from './game-bag.js';

// One line after another as the visits go by, so nobody repeats himself right away.
const pick = (lines, n) => lines[n % lines.length];
let visits = 0;

export async function stub({ save, items, words, say, talk, ask, beep }) {
  const back = { text: 'Back', value: null }, tickets = () => ' You have ' + save.tickets + (save.tickets === 1 ? ' ticket.' : ' tickets.');
  if (!save.met.includes('stub')) { save.met.push('stub'); await talk(words.name, ...words.first, ...(save.tickets && save.worn.length ? [words.owed] : [])); }
  let line = pick(words.hello, visits); visits += 1;
  for (;;) {
    say(words.name, line + tickets());
    const what = await ask(words.ask.map((text, value) => ({ text, value })));
    if (what === 3) return;
    if (what === 2) { line = pick(words.chat, save.worn.length + visits); visits += 1; continue; }
    const mine = items.filter((i) => save.bag[i.id] && i.price);
    if (what === 1 && !mine.length) { line = words.empty; continue; }
    line = pick(words.hello, visits);
    for (;;) {
      const list = what ? items.filter((i) => save.bag[i.id] && i.price) : stock(items, save);
      if (!list.length) break;
      say(words.name, (what ? words.bought : 'Pockets: ' + carried(save) + ' of ' + ROOM + '.') + tickets());
      const item = await ask([...list.map((i) => ({ text: i.name, pic: items.indexOf(i), note: what ? 'x' + save.bag[i.id] + ', ' + worth(i) + ' each' : String(i.price), value: i })), back]);
      if (!item) break;
      say(item.name, item.text + (what ? '' : tickets()));
      if (!await ask([{ text: what ? 'Sell it for ' + worth(item) : 'Buy it for ' + item.price, value: true }, back])) continue;
      if (what) { sell(save, item); beep(700, 900, 90); continue; }
      if (buy(save, item)) { beep(600, 1200, 140); await talk(words.name, words.sold + (SLOTS.includes(item.kind) ? ' Put it on from the Start menu, under Wearing.' : '')); } else await talk(words.name, save.tickets < item.price ? words.poor : words.full);
    }
  }
}

export async function coat({ save, items, words, say, talk, ask, beep }) {
  const back = { text: 'Back', value: null }, named = (id) => items.find((i) => i.id === id);
  if (!save.met.includes('coat')) { save.met.push('coat'); await talk(words.name, ...words.first); }
  for (let id = nextGift(words.gifts, save); id; id = nextGift(words.gifts, save)) {
    if (!give(save, id)) { await talk(words.name, words.full); break; }
    save.gifts += 1; beep(440, 880, 220);
    await talk(words.name, words.gift, named(id).name + '. ' + named(id).text + (SLOTS.includes(named(id).kind) ? ' Put it on from the Start menu, under Wearing.' : ''));
  }
  let line = pick(words.hello, visits); visits += 1;
  for (;;) {
    say(words.name, line);
    const what = await ask(words.ask.map((text, value) => ({ text, value })));
    if (what === 2) return;
    const from = () => (what ? save.coats : save.bag), list = () => items.filter((i) => from()[i.id]);
    if (!list().length) { line = what ? words.none : words.bare; continue; }
    line = what ? words.gave : words.took;
    while (list().length) {
      say(words.name, 'Pockets: ' + carried(save) + ' of ' + ROOM + '.');
      const item = await ask([...list().map((i) => ({ text: i.name, pic: items.indexOf(i), note: 'x' + from()[i.id], value: i })), back]);
      if (!item) break;
      if (!what) hang(save, item.id); else if (!unhang(save, item.id)) { line = words.full; break; }
      beep(500, 400, 90);
    }
  }
}
