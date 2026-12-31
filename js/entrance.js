/* The story entrance behind Press start: a boot, a transmission, a few questions, a door.
   The words and the doors live in data/entrance.json. Loaded by site.js, which plays music instead if this is missing. */
import { $, el } from './shared.js';

const BOOT = 2600, BEAT = 1300;

export function setup({ data, still, music, isPlaying, world, openWorld, focusPlayer }) {
  const gate = $('gate'), box = $('gate-step'), skip = $('gate-skip'), sound = $('gate-sound');
  if (typeof gate.showModal !== 'function') return null;
  let timer = 0, beat = 0, ctx = null;

  /* ---------- The heartbeat, made here, off until asked for ---------- */
  const thump = (at, loud) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(75, at); o.frequency.exponentialRampToValueAtTime(38, at + .16);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + .26);
    o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + .3);
  };
  const quiet = () => {
    clearInterval(beat);
    if (ctx) ctx.close();
    ctx = null;
    sound.setAttribute('aria-pressed', 'false'); sound.textContent = 'Heartbeat: off';
  };
  sound.addEventListener('click', () => {
    if (ctx) { quiet(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    // A browser with no sound engine keeps the button and says so.
    if (!Audio) { sound.textContent = 'Heartbeat: not on this browser'; sound.disabled = true; return; }
    ctx = new Audio();
    // A phone hands over a sleeping engine until it is woken during the tap.
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const pair = () => { thump(ctx.currentTime + .03, .7); thump(ctx.currentTime + .33, .45); };
    pair(); beat = setInterval(pair, BEAT);
    sound.setAttribute('aria-pressed', 'true'); sound.textContent = 'Heartbeat: on';
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && ctx) quiet(); });

  /* ---------- The player number ---------- */
  // Random, six digits, so never 1: that one is Kairo. Kept in this browser only; without storage it lasts for this visit.
  let number = '';
  const playerNumber = () => {
    if (number) return number;
    try { number = localStorage.getItem('rb-player') || ''; } catch { /* private window */ }
    if (!/^[1-9]\d{5}$/.test(number)) {
      number = String(100000 + Math.floor(Math.random() * 900000));
      try { localStorage.setItem('rb-player', number); } catch { /* nothing to do */ }
    }
    return number;
  };

  /* ---------- Steps ---------- */
  const stop = () => { clearTimeout(timer); quiet(); };
  // Every way out goes through here first, so nothing from the story can arrive after the music has started.
  const leave = () => { stop(); if (gate.open) gate.close(); };
  // A door looked at and not opened gives the page its own color back.
  let eraBefore = null;
  gate.addEventListener('close', () => { stop(); box.textContent = ''; if (eraBefore != null) { if (eraBefore) document.documentElement.style.setProperty('--era', eraBefore); else document.documentElement.style.removeProperty('--era'); eraBefore = null; } });

  const show = (title, ...rest) => {
    const h = el('h2', '', title); h.id = 'gate-h'; h.tabIndex = -1;
    box.replaceChildren(h, ...rest);
    gate.scrollTop = 0;
    h.focus({ preventScroll: true });
  };
  const choices = (list) => {
    const ul = el('ul', 'vn-choices');
    list.forEach(([text, act]) => { const li = el('li'), b = el('button', '', text); b.type = 'button'; b.addEventListener('click', act); li.append(b); ul.append(li); });
    return ul;
  };

  const door = (id) => {
    const w = world(id);
    const all = ['Show me all the worlds', () => { leave(); $('worlds').scrollIntoView(); $('worlds-h').focus({ preventScroll: true }); }];
    // The catalog can still be loading, or can have failed. The other doors are open either way.
    if (!w) { show('The door is stuck', el('p', 'vn-text', 'That world did not load. The music and the other doors still work.'), choices([['Try the door again', () => door(id)], all])); return; }
    if (eraBefore == null) eraBefore = document.documentElement.style.getPropertyValue('--era');
    document.documentElement.style.setProperty('--era', w.era);
    const pic = el('img', 'gate-cover'); pic.src = w.cover; pic.alt = 'Cover art for ' + w.title; pic.width = 300; pic.height = 300;
    show(w.title, el('p', 'hud-label', 'Your door'), pic, ...(w.tagline ? [el('p', 'vn-text', w.tagline)] : []),
      choices([['Open the door and play', () => { eraBefore = null; leave(); openWorld(w); focusPlayer(); }], all]));
  };
  const ask = (name) => {
    const q = data.questions[name];
    show(q.ask, choices(q.answers.map((a) => [a.say, () => (a.next ? ask(a.next) : door(a.world))])));
  };
  const transmission = () => show('Incoming transmission', el('p', 'hud-label', 'From ' + data.from),
    el('p', 'vn-text', data.player.replace('{n}', playerNumber())),
    ...data.transmission.map((t) => el('p', 'vn-text', t)), choices([[data.ready, () => ask(data.first)]]));
  // With motion off the boot lines are still shown, all at once, and the visitor moves on when ready.
  const boot = () => {
    const ul = el('ul', 'gate-boot');
    data.boot.forEach((t) => ul.append(el('li', '', t)));
    if (still) { show('Reality Bends', ul, choices([['Continue', transmission]])); return; }
    show('Reality Bends', ul);
    timer = setTimeout(transmission, BOOT);
  };

  skip.addEventListener('click', () => { leave(); music(); focusPlayer(); });

  return () => {
    if (gate.open) return;
    // Two sounds at once is one too many: with a song on, the heartbeat stays out of it.
    sound.hidden = isPlaying();
    skip.textContent = isPlaying() ? 'Back to the music' : 'Skip to music';
    gate.showModal();
    boot();
  };
}
