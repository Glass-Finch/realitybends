/* The Start menu of /game: who came home, what is in the pockets, what is worn, what was found, the map, and a way to carry a game to another phone. */
import { $, el } from './shared.js';
import { shardWords } from './game-work.js';
import { TOP, skillAt, toNext } from './game-skill.js';
import { ROOM, SLOTS, carried, isWorn, packed, takeOff, wear } from './game-bag.js';

// The little picture of a thing. `n` is where it sits on the sheet.
export const icon = (n) => { const s = el('span', 'gb-item'); s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', n); return s; };

/* `world` is everything the menu needs to know: { save, items, words, skills, levels, sagas, titles, songs, stats, use, load }.
   `use` eats or spends something and answers with what to say, or with nothing when it took the player somewhere. */
export function menu(world, shut) {
  const { items, words, skills, levels, sagas, titles, songs } = world, pane = $('gb-pane'), tabs = [...$('gb-tabs').querySelectorAll('button')];
  const save = () => world.save();
  const row = (pic, name, text, ...acts) => { const li = el('li'), d = el('div'); d.append(el('b', '', name), el('span', '', text)); if (pic >= 0) li.append(icon(pic)); li.append(d, ...acts); return li; };
  const act = (text, name, fn) => { const b = el('button', 'gb-chip', text); b.type = 'button'; b.setAttribute('aria-label', text + ' ' + name); b.onclick = fn; return b; };
  const list = (rows, none) => { if (!rows.length) return el('p', '', none); const ul = el('ul', 'gb-list'); ul.append(...rows); return ul; };
  const isHome = (l) => save().cores.includes(l.id) || save().extra.includes(l.id);
  const told = (text) => { $('gb-told').textContent = text; };
  const again = (i, text) => { show(i); told(text || ''); tabs[i].focus(); };

  const draw = [
    () => [el('p', '', world.stats()), list([...world.beside(), ...levels.filter(isHome).map((l) => row(-1, l.boss.name, l.boss.gift + ', once a fight. ' + (l.name || titles[l.id]) + '.'))], 'Nobody has come home yet. It is just you and the cats.')],
    () => [el('p', '', save().tickets.toLocaleString('en-US') + (save().tickets === 1 ? ' ticket. ' : ' tickets. ') + carried(save()) + ' of ' + ROOM + ' spaces full. Shards: ' + (shardWords(save().shards) || 'none') + '.'),
      list(items.filter((i) => save().bag[i.id]).map((i) => row(items.indexOf(i), i.name + (save().bag[i.id] > 1 ? ' x' + save().bag[i.id] : ''), i.text,
        ...(['heal', 'home'].includes(i.does) ? [act('Use', i.name, () => { const said = world.use(i); if (said) again(1, said); else shut(); })] : []),
        ...(isWorn(i) ? [act('Wear', i.name, () => { wear(save(), i); again(1, i.name + ' is on.'); })] : []))), 'Lint. Stub sells better things than lint.')],
    () => [list(SLOTS.map((slot) => { const i = items.find((x) => x.id === save().on[slot]);
      return row(i ? items.indexOf(i) : -1, words.slots[slot], i ? i.name + '. ' + i.text : 'Nothing.', ...(i ? [act('Take off', i.name, () => again(2, takeOff(save(), slot) ? i.name + ' is in your pockets.' : 'Your pockets are full.'))] : [])); })),
    el('h3', '', 'You could put on'),
    list(items.filter((i) => isWorn(i) && save().bag[i.id]).map((i) => row(items.indexOf(i), i.name, i.text, act('Wear', i.name, () => { wear(save(), i); again(2, i.name + ' is on.'); }))), 'Nothing in your pockets is clothes. The mirror in The Loop has your shirts.')],
    () => [list(skills.map((k) => {
      const at = skillAt(save(), k.id), li = row(-1, k.name + ', ' + (at === TOP ? TOP + ', the top' : 'level ' + at), k.text), p = el('progress');
      p.max = 1; p.value = toNext(save(), k.id); p.setAttribute('aria-label', 'On the way to the next level of ' + k.name); li.firstChild.append(p); return li; }), '')],
    () => { const ul = el('ul', 'gb-list'); ul.id = 'gb-memories';
      ul.append(...save().clues.map((id) => { const [level, n] = id.split(':'), c = levels.find((w) => w.id === level).clues[n - 1], li = el('li'), d = el('div'), a = el('a', '', songs[c.song]); a.href = '/' + c.song; d.append(el('span', '', c.line + ' '), a); li.append(d); return li; }));
      return [el('h3', '', 'What I remember, ' + save().clues.length + ' of ' + levels.reduce((n, l) => n + l.clues.length, 0)), ...(save().clues.length ? [ul] : [el('p', '', 'Nothing yet.')]),
        ...[['What I have pulled out of the water', 'water'], ['What Stub and the coat had', undefined], ['What I made', 'bench'], ['What fell out of a fight', 'rare']].flatMap(([title, from]) => {
          const all = items.filter((i) => i.from === from), found = all.filter((i) => save().held.includes(i.id));
          return [el('h3', '', title + ', ' + found.length + ' of ' + all.length), list(found.map((i) => row(items.indexOf(i), i.name, i.text)), '???')]; })]; },
    () => { const ul = el('ul', 'gb-list'); ul.id = 'gb-sagas';
      ul.append(...sagas.map((s) => { const n = s.need.filter((id) => save().worn.includes(id)).length; return el('li', '', s.name + ': ' + (n === s.need.length ? 'closed' : n + ' of ' + s.need.length + ' came home')); }));
      return [el('h3', '', 'The nine doors'), list(levels.filter((l) => !l.of).map((l) => el('li', '', titles[l.id] + ': ' + (isHome(l) ? 'he came home' : 'somebody is still in there')))), el('h3', '', 'The sagas'), ul]; },
    () => { const code = el('textarea'), out = el('p', 'start-row'), typed = el('textarea'), one = el('label', '', 'Your whole game, as one line. Copy it and paste it into the game on another phone. Songs you unlocked stay with this browser.'), two = el('label', '', 'Got a line from another phone? Paste it here. It replaces the game in this browser.');
      code.id = 'gb-code'; one.htmlFor = code.id; code.readOnly = true; code.rows = 3; code.value = packed(save()); typed.id = 'gb-typed'; two.htmlFor = typed.id; typed.rows = 3;
      out.append(act('Copy it', '', async () => { try { await navigator.clipboard.writeText(code.value); told('Copied. Do not show it to the Counterfeit.'); } catch { code.select(); told('Your browser would not copy it. It is selected, so copy it by hand.'); } }));
      return [el('p', '', 'The game saves itself in this browser every time you do something.'), one, code, out, two, typed, act('Load it', '', () => { if (!world.load(typed.value)) told('That line is broken. Copy the whole thing and try again.'); })]; }
  ];
  function show(i) {
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    pane.setAttribute('aria-labelledby', tabs[i].id); pane.replaceChildren(...draw[i]()); pane.scrollTop = 0; told('');
  }
  tabs.forEach((t, i) => {
    t.onclick = () => show(i);
    t.onkeydown = (e) => { const go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!go) return; e.preventDefault(); e.stopPropagation(); const n = (i + go + tabs.length) % tabs.length; show(n); tabs[n].focus(); };
  });
  return { open: () => { show(0); tabs[0].focus({ preventScroll: true }); } };
}
