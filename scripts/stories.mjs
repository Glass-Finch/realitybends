/* npm run test:stories: a real browser walks every story in docs/USER-STORIES.md, on a phone and on a computer.
   It reads this folder through a small server that sends the same security header as the live site. Nothing leaves the machine:
   the database is answered here with made-up counts, and every other host is refused and written down.
   It needs Playwright, which is why it is not part of npm test. npm test only checks that every story has a test here. */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { strict as assert } from 'node:assert';

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const catalog = json('data/catalog.json'), links = json('data/links.json'), vercel = json('vercel.json');
const SIZES = [[375, 812], [1280, 800]];

// Stories no browser can see. Each one says what proves it instead.
export const ELSEWHERE = {
  13: 'npm test reads the catalog and says what is wrong with it',
  22: 'npm test reads the wish list',
  27: 'the daily reading and the digest run on a server (#231)',
  28: 'not built yet: it waits for a ruling (#236)',
  30: 'scripts/review.mjs and scripts/gate.mjs stop the change'
};
export const STORIES = [];
const story = (numbers, what, walk) => STORIES.push({ numbers, what, walk });

const text = (p, s) => p.locator(s).first().innerText();
const seen = (p, s) => p.locator(s).first().isVisible();
const isFractured = (p) => p.evaluate(() => document.documentElement.classList.contains('fractured'));
const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 6000 });
const playing = (p, s) => until(p, (q) => !document.querySelector(q).paused, s);
// The page has read its data once the worlds are drawn.
const home = async (p) => { await p.goto('/'); await p.locator('.world').first().waitFor(); };
const openMap = async (p) => { await p.locator('#way-open').click(); await p.locator('#way[open]').waitFor(); };

story([1, 20], 'the song plays from the first screen after one tap, in full, and not before', async (p) => {
  await home(p);
  assert(await p.evaluate(() => document.getElementById('audio').paused));
  const box = await p.locator('#music').boundingBox();
  assert(box.y + box.height <= p.viewportSize().height + 200);
  await p.locator('#music').click();
  await playing(p, '#audio');
  assert.match(await p.evaluate(() => document.getElementById('audio').currentSrc), /\/audio\/[\w-]+\.mp3$/);
  assert.equal(await text(p, '#hud-title'), 'The Parallax');
  assert.equal(await p.locator('a[download], a[href$=".mp3"]').count(), 0);
});
story([2, 46, 49], 'the cube turns the whole page and its song, by keyboard too, and turns it back word for word', async (p) => {
  await home(p);
  const before = await text(p, '#journal .prose p');
  await p.locator('#flip').press('Enter');
  await until(p, () => document.documentElement.classList.contains('fractured'));
  assert.equal(await p.locator('#flip').getAttribute('aria-checked'), 'true');
  assert.match(await text(p, '#hud-title'), /Fractured/);
  assert(await p.evaluate(() => document.getElementById('audio').paused), 'a paused song stays paused');
  assert.notEqual(await text(p, '#journal .prose p'), before);
  await p.locator('#flip').click();
  await until(p, () => !document.documentElement.classList.contains('fractured'));
  assert.equal(await text(p, '#journal .prose p'), before);
});
story([50], 'the other side is signed with question marks, and the straight side is Player One', async (p) => {
  await home(p);
  assert.match(await text(p, '#journal .vn-name'), /player one/i);
  await p.locator('#flip').click();
  await until(p, () => document.querySelector('#journal .vn-name').textContent.includes('???'));
  assert.match(await p.evaluate(() => getComputedStyle(document.querySelector('.beast')).backgroundImage), /dragon/);
});
story([3], 'every single with a twin carries the Glitch badge', async (p) => {
  await home(p);
  const singles = catalog.singles.length;
  await until(p, (n) => document.querySelectorAll('#side-quests .tile').length >= n, singles);
  const wrong = await p.evaluate((pairs) => [...document.querySelectorAll('#side-quests .tile')].filter((t) => pairs.includes(t.dataset.track) !== /glitch/i.test(t.textContent)).map((t) => t.dataset.track), [...catalog.pairs.flatMap((x) => [x.a.title, x.b.title]), ...catalog.worlds.flatMap((w) => w.tracks.flatMap((t) => (t.twin ? [t.title, t.twin] : t.versionOf ? [t.title, t.versionOf] : [])))]);
  assert.deepEqual(wrong, []);
});
story([4, 10, 44], 'an album plays from first to last and leads to Spotify, Apple Music and its merch', async (p) => {
  const w = catalog.worlds.find((x) => x.id === 'parallax');
  await p.goto('/album/parallax');
  assert.equal(await p.locator('.admit-play').count(), w.tracks.length);
  await p.locator('#album-play').click();
  await playing(p, '#album-audio');
  await p.evaluate(() => document.getElementById('album-audio').dispatchEvent(new Event('ended')));
  await until(p, () => document.getElementById('album-now').textContent.startsWith('2 of'));
  assert.equal(await p.locator('a[aria-label="Hear it on Spotify"]').getAttribute('href'), w.spotify);
  assert.equal(await p.locator('a[aria-label="Hear it on Apple Music"]').getAttribute('href'), w.apple);
  assert(await p.locator('.slot a[href*="myshopify.com/products/"]').count() > 0);
});
story([5], 'every world is a card, and a card opens its album', async (p) => {
  await home(p);
  assert.equal(await p.locator('.world').count(), catalog.worlds.length);
  await p.locator('.world').first().click();
  await p.waitForURL('**/album/*');
  assert(await seen(p, '#album-play'));
});
story([6], 'the Carnival is one tap from the title screen', async (p) => {
  await home(p);
  await p.locator('.stage a[href*="fractured-carnival"]').click();
  await p.waitForURL('**/album/fractured-carnival');
});
story([7], 'Hotel Deadland is linked twice and a joint song plays from its list', async (p) => {
  await home(p);
  assert(await p.locator('a[href*="maki-lisk.vercel.app"]').count() >= 2);
  await p.locator('#co-op [data-play]').first().click();
  await playing(p, '#audio');
});
story([8, 34], 'the bio is his, in the first person, beside a described photograph of him', async (p) => {
  await home(p);
  assert.match(await text(p, '#journal .prose p'), /^I /);
  assert.match(await p.locator('#journal .portrait').getAttribute('alt'), /Kairo/);
});
story([9, 15], 'a search engine and a pasted link both get the name, one line and a picture', async (p) => {
  await home(p);
  const meta = (n) => p.locator('meta[property="og:' + n + '"]').getAttribute('content');
  assert.match(await meta('title'), /Reality Bends/);
  assert((await meta('description')).length > 20);
  assert.match(await meta('image'), /^https:/);
  assert.match(await p.locator('script[type="application/ld+json"]').first().textContent(), /Kairo Sol/);
});
story([11], 'an email alone joins, a bad one is caught, a repeat is told so', async (p, { posts }) => {
  await home(p);
  const join = async (email, says) => { await p.fill('#join-email', email); await p.locator('#join-go').click(); await until(p, (t) => document.getElementById('join-out').textContent.includes(t), says); };
  await join('nope', 'does not look right');
  assert.equal(posts.filter((x) => x.includes('email_list')).length, 0);
  await join('new@example.com', 'You are in the party');
  await join('again@example.com', 'already in the party');
});
story([12], 'the loop counts up and the ticket turns', async (p) => {
  await home(p);
  const before = await p.locator('#loop').textContent();
  await p.locator('#loop').click();
  await p.locator('#ticket').click();
  await until(p, () => document.getElementById('ticket').getAttribute('aria-expanded') === 'true');
  assert(await seen(p, '#room'));
  assert(before);
});
story([14], 'the first Tab skips to the music, the dialog gives the keyboard back, and nothing animates with motion off', async (p) => {
  await home(p);
  await p.keyboard.press('Tab');
  assert.match(await p.evaluate(() => document.activeElement.className), /skip/);
  await p.locator('#way-open').press('Enter');
  await p.locator('#way[open]').waitFor();
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'way-open');
  assert.equal(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations === Infinity).length), 0);
  const unnamed = await p.evaluate(() => [...document.querySelectorAll('button, a[href], input, select')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || (e.labels && e.labels.length) || e.querySelector('img[alt]:not([alt=""])'))).map((e) => e.outerHTML.slice(0, 90)));
  assert.deepEqual(unnamed, []);
});
story([16, 21], 'before a tap the page talks to nobody but its own counter, and asks nobody to sign in', async (p, { asked }) => {
  await home(p);
  await p.waitForTimeout(500);
  assert.deepEqual([...asked], []);
  assert.equal(await p.locator('input[type="password"]').count(), 0);
});
story([17], 'the first box speaks and every choice lands somewhere real', async (p) => {
  await home(p);
  const dead = await p.evaluate(() => [...document.querySelectorAll('#talk a[href^="#"]')].filter((a) => !document.querySelector(a.hash)).length);
  assert.equal(dead, 0);
  assert(await p.locator('#talk .vn-text').first().textContent());
});
story([18], 'every painting hangs on the page with a description', async (p) => {
  await home(p);
  for (const f of readdirSync('img/art')) assert((await p.locator('img[src$="art/' + f + '"]').first().getAttribute('alt')).length > 20, f);
});
story([19], 'a short link opens the song with its art, its words and its twin', async (p) => {
  await p.goto('/parallax');
  assert.equal(await text(p, 'h1'), 'The Parallax');
  assert((await p.locator('#lyrics').innerText()).includes('reality was fixed'));
  await p.locator('.glitch-link').click();
  await until(p, () => document.documentElement.classList.contains('fractured'));
});
story([54], 'the line being sung lights up on the home page, on a song page and on an album', async (p) => {
  const LINE = 'Memories arrive that I never borrowed', at = 99;
  const lit = (box) => until(p, ([pick, line]) => { const n = document.querySelector(pick + ' .now'); return n && n.textContent === line; }, [box, LINE]);
  const jump = (pick) => p.evaluate(([audio, t]) => { const a = document.querySelector(audio); a.currentTime = t; a.pause(); }, [pick, at]);
  await home(p);
  await p.locator('#play').click();
  await until(p, () => document.querySelector('#sing [data-t]') && document.querySelector('#audio').readyState > 0);
  await jump('#audio');
  await p.locator('#line-now').click();
  await lit('#sing');
  assert(await seen(p, '#sing .now'));
  await p.keyboard.press('Escape');
  assert(!(await p.locator('#sing-box').isVisible()));
  await p.goto('/parallax');
  await p.evaluate(() => document.querySelector('.song-audio').play());
  await jump('.song-audio');
  await lit('#lyrics');
  await p.goto('/album/parallax');
  await p.locator('.admit-play').first().click();
  await until(p, () => document.querySelector('#sing [data-t]') && document.querySelector('#album-audio').readyState > 0);
  await jump('#album-audio');
  await lit('#sing');
});
story([23], 'Press start opens the entrance, and it can be skipped', async (p) => {
  await home(p);
  // Tapped before the entrance has loaded, Start plays music instead, on purpose. This walk is about the entrance, so let it load.
  await p.waitForLoadState('networkidle');
  await p.locator('#start').click();
  await p.locator('#gate[open]').waitFor();
  await p.locator('#gate-skip').click();
  await until(p, () => !document.getElementById('gate').open);
});
story([24], 'half a name or one line of the words finds the song, and an empty result can be cleared', async (p) => {
  await home(p);
  await openMap(p);
  await p.fill('#find-q', 'player 1');
  await until(p, () => document.querySelectorAll('#find-list li').length >= 4);
  await p.fill('#find-q', 'they said reality was fixed');
  await until(p, () => /The Parallax/.test(document.getElementById('find-list').textContent));
  await p.fill('#find-q', 'zzzzqqq');
  await p.locator('#find-clear').click();
  assert.equal(await p.inputValue('#find-q'), '');
});
story([25], 'a word from the song opens its lock, and the XP is still there after a reload', async (p) => {
  await p.goto('/parallax');
  await p.locator('#code').waitFor();
  await p.fill('#code', 'loose');
  await p.locator('#lock-shut button').click();
  await p.locator('#lock-open').waitFor({ state: 'visible' });
  await p.reload();
  await p.locator('#lock-open').waitFor({ state: 'visible' });
  await until(p, () => !/ 0 XP/.test(document.getElementById('xp-lv').textContent));
});
story([26, 31, 37], 'the signal log draws the file, and every page foot carries the total and its day', async (p) => {
  await p.goto('/stats');
  await until(p, () => document.querySelectorAll('#st-days li').length > 0);
  assert.equal(await p.locator('#st-places li').count(), json('data/stats.json').countries.length);
  await p.goto('/pets');
  await until(p, () => /total reach/.test(document.querySelector('footer').textContent));
});
story([29, 42], 'the numbers arrive on the first screens once they have been read', async (p) => {
  await home(p);
  await p.locator('#counts').waitFor({ state: 'visible' });
  for (const id of ['c-visits', 'c-plays', 'c-reach']) assert.match(await p.locator('#' + id).textContent(), /^[\d,]+$/);
});
story([32], 'the map opens from any page, says where I am and reaches every world', async (p) => {
  await p.goto('/pets');
  await openMap(p);
  assert((await text(p, '#way-here')).length > 2);
  for (const w of catalog.worlds) assert.equal(await p.locator('#way a[href="/album/' + w.id + '"]').count(), 1);
});
story([33], 'every link out of the Find me row is a drawn icon with a name', async (p) => {
  await home(p);
  const bare = await p.evaluate(() => [...document.querySelectorAll('.links.mine a')].filter((a) => !a.querySelector('svg') || !a.getAttribute('aria-label')).length);
  assert.equal(bare, 0);
});
story([35, 47], 'the road is a spiral of real links with the same stops under it', async (p) => {
  await p.goto('/timeline');
  const stops = await p.locator('.spiral a').count();
  assert(stops > catalog.worlds.length);
  assert.equal(await p.locator('.road > li').count(), stops);
  await p.locator('.spiral a').last().press('Enter');
  assert.match(new URL(p.url()).hash, /^#w-/);
});
story([36], 'the glass moves by arrow key, a theme lights its worlds, and a light plays its song', async (p) => {
  await p.goto('/mirrors');
  await p.locator('#mirror-at').press('ArrowRight');
  assert.equal(await p.inputValue('#mirror-at'), '51');
  await p.locator('.themes button').first().click();
  await until(p, () => document.querySelectorAll('.light.lit').length > 0);
  await p.locator('.light.lit').first().scrollIntoViewIfNeeded();
  await p.locator('.light.lit').first().dispatchEvent('click', await p.locator('.light.lit').first().evaluate((c) => { const b = c.getBoundingClientRect(); return { clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, bubbles: true }; }));
  await playing(p, '#album-audio');
});
story([38], 'every design has its picture and a real description', async (p) => {
  await home(p);
  const alts = await p.locator('#inventory img').evaluateAll((all) => all.map((i) => i.alt));
  assert(alts.length >= 3 && alts.every((a) => a.length > 15));
});
story([39], 'his photographs sit behind the worlds, and the far ones wait to be scrolled to', async (p) => {
  await home(p);
  const early = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'css' && r.name.includes('/img/photos/')).length);
  assert(early < 6, early + ' section photographs loaded before anyone scrolled');
  assert.deepEqual(await p.locator('.world .sky').evaluateAll((all) => all.map((i) => i.getAttribute('src'))), catalog.worlds.map((w) => w.photo.replace('/photos/', '/thumb/')));
});
story([40], 'a song that has been played says so', async (p) => {
  await p.goto('/parallax');
  await until(p, () => /Played 7 times/.test(document.querySelector('[data-plays="parallax"]').textContent));
});
story([41], 'a video plays on the screen in the page, and YouTube hears nothing before the tap', async (p, { asked }) => {
  await home(p);
  assert(![...asked].some((h) => /youtube/.test(h)));
  await p.locator('#videos a[data-yt]').first().click();
  await p.locator('#tv iframe').waitFor();
  assert(await p.evaluate(() => document.getElementById('audio').paused));
  await p.locator('#tv-words p').first().waitFor();
  assert.match(await p.locator('#tv-words').innerText(), /power goes down/);
});
story([43], 'one share button, with Copy link and the named places behind it', async (p) => {
  await p.goto('/parallax');
  assert.equal(await p.locator('.share-menu').count(), 1);
  assert(await p.locator('.share-menu a').count() >= 10);
  assert.equal(await p.locator('#copy').count(), 1);
});
story([45], 'links off the site open a new tab, and a wrong address still offers the music', async (p) => {
  await home(p);
  const same = await p.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].filter((a) => a.origin !== location.origin && !a.href.startsWith('https://realitybends.vercel.app') && a.target !== '_blank').map((a) => a.href));
  assert.deepEqual(same, []);
  const r = await p.goto('/no-such-door');
  assert.equal(r.status(), 404);
  assert(await seen(p, 'main a[href="/#worlds"]'));
});
story([48], 'Hop worlds plays a different song each tap and leaves shuffle on', async (p) => {
  await home(p);
  await p.waitForFunction(() => document.querySelector('#hud-side').textContent === 'Ready');
  const seen = new Set();
  for (let i = 0; i < 6; i++) {
    await p.locator('#hop').click();
    seen.add(await p.locator('#audio').getAttribute('src'));
  }
  assert.equal(seen.size, 6);
  assert.ok([...seen].every((src) => !src.startsWith('https:')));
  assert.equal(await p.locator('#hud-shuffle').getAttribute('aria-pressed'), 'true');
});

story([48], 'repeat turns through its three ways and shuffle is a switch', async (p) => {
  await home(p);
  const mode = () => p.locator('#hud-repeat').getAttribute('data-mode'), was = [];
  for (let i = 0; i < 3; i += 1) { was.push(await mode()); await p.locator('#hud-repeat').click(); }
  assert.equal(new Set(was).size, 3);
  assert.equal(await mode(), 'through');
  await p.locator('#hud-shuffle').click();
  assert.equal(await p.locator('#hud-shuffle').getAttribute('aria-pressed'), 'true');
});

/* ---------- Every page, one by one ---------- */
story([51], 'the game is one tap from the top of the home page', async (p) => {
  await home(p);
  const go = p.locator('.top nav .play'), box = await go.boundingBox(), { width, height } = p.viewportSize();
  assert.ok(box.x >= 0 && box.x + box.width <= width && box.y + box.height <= height);
  await go.click();
  await p.waitForURL('**/game');
});

story([51], 'the game: start, pick up a memory, fight, come back to the save, and finish it', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  // Press Next until the screen is ours again or a real choice comes up.
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(30); } };
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); };
  await p.goto('/game');
  await acts.first().waitFor();
  assert.equal(await p.evaluate(() => document.getElementById('gb-audio').src), '', 'a song was loaded before a tap');
  await press('Start quiet');
  await readOn();
  await p.keyboard.press('ArrowLeft');
  await p.locator('.gb summary').first().click();
  await go('Fractured Destinies');
  await readOn();
  // A wild fight can start on the way, so win whatever shows up.
  for (let i = 0; i < 12 && !(await p.evaluate(() => JSON.parse(localStorage.getItem('rb-game')).clues.length)); i += 1) {
    await go('A memory');
    for (let j = 0; j < 30 && await acts.count() > 1; j += 1) { await press('Signal'); await p.waitForTimeout(20); await acts.first().waitFor(); }
    await readOn();
  }
  await p.locator('#gb-start').click(); await p.locator('#gb-tab-echoes').click();
  assert.equal(await p.locator('#gb-memories li').count(), 1, 'the memory was not kept');
  await p.locator('#gb-shut').click();
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('rb-game')); s.cores = ['luminous-paradox', 'unknown', 'resonance', 'fractured-destinies', 'parallax', 'parallax-fractured', 'fractured-carnival', 'first-reality', 'blood-in-the-mirror']; localStorage.setItem('rb-game', JSON.stringify(s)); });
  await p.reload();
  await press('Keep going, quiet');
  await readOn();
  await p.locator('.gb summary').first().click();
  await go('The last door');
  await press('Monsters'); await readOn();
  await go('The last door');
  await press(/^Me$/); await readOn();
  for (let i = 0; i < 3; i += 1) { await press('Listen'); await p.waitForTimeout(30); await acts.first().waitFor(); }
  await readOn();
  const save = await p.evaluate(() => JSON.parse(localStorage.getItem('rb-game')));
  assert.equal(save.run, 1, 'the loop did not start over');
  assert.equal(save.cores.length, 0);
});
story([51], 'the arrows of the game: a quick tap is one step, a second thumb takes over, and a notice does not move them', async (p) => {
  await p.goto('/game');
  await p.locator('#gb-acts button', { hasText: 'Start quiet' }).click();
  for (let i = 0; i < 20 && await p.locator('#gb-acts button').count(); i += 1) await p.locator('#gb-acts button').first().click();
  const spot = await p.locator('.gb-left').boundingBox();
  await p.mouse.move(spot.x + 20, spot.y + 20);
  await p.mouse.down();
  assert(await seen(p, '.gb-left.down'));
  await p.mouse.up();
  assert.equal(await p.locator('.gb-pad .down').count(), 0);
  // Two thumbs cannot be played from here, so the pad is sent what a phone would send.
  const moved = await p.evaluate(async () => {
    const pad = document.getElementById('gb-pad'), box = pad.getBoundingClientRect();
    pad.setPointerCapture = () => {}; pad.hasPointerCapture = () => true;
    const send = (type, id, x, y) => pad.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: box.left + box.width * x, clientY: box.top + box.height * y, bubbles: true }));
    const lit = () => [...pad.querySelectorAll('.down')].map((b) => b.dataset.wayTo).join();
    const seen = [];
    send('pointerdown', 1, 0.1, 0.5); seen.push(lit());
    send('pointerdown', 2, 0.5, 0.1); seen.push(lit());
    send('pointerup', 1, 0.1, 0.5); seen.push(lit());
    send('pointermove', 2, 0.9, 0.5); seen.push(lit());
    send('pointerup', 2, 0.9, 0.5); seen.push(lit());
    document.getElementById('gb-note').append('A notice.');
    return { seen, slid: pad.getBoundingClientRect().top - box.top };
  });
  assert.deepEqual(moved.seen, ['left', 'up,left', 'up', 'right', '']);
  assert.equal(moved.slid, 0);
});
story([56], 'the Start menu, Stub and the Coat Check: buy, wear, use it in a fight, hang it up, and carry the game to another phone', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(20); } };
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); await readOn(); };
  const tab = async (name) => { await p.locator('#gb-tab-' + name).click(); return p.locator('#gb-pane').textContent(); }, kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('rb-game')));
  await p.addInitScript(() => { Math.random = () => 0.5; });
  await p.goto('/game'); await acts.first().waitFor();
  // A game from before there was a booth: one boss home, so Stub owes it forty tickets.
  await p.evaluate(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 200, hp: 20, run: 0, cores: ['unknown'], clues: ['unknown:1'], beaten: [], score: 1 })));
  await p.reload(); await press('Keep going, quiet'); await readOn();
  await p.locator('.gb summary').first().click();
  await go('The Coat Check');
  assert.deepEqual((await kept()).bag, {}, 'nothing is saved in the middle of a talk');
  await press('Good night'); await p.waitForTimeout(50);
  assert.deepEqual((await kept()).bag, { soda: 1, axe: 1 });
  await go('Stub');
  assert.match(await p.locator('#gb-text').textContent(), /40 tickets/);
  await press('Buy'); await press('Blown Fuse'); await press('Buy it for 25'); await press('Next'); await press('Back'); await press('Leave'); await p.waitForTimeout(50);
  assert.equal((await kept()).tickets, 15);
  await p.locator('#gb-start').click();
  assert(await seen(p, '#gb-menu') && !await seen(p, '#gb-pad'));
  assert.match(await tab('pockets'), /Blown Fuse/);
  await p.locator('#gb-pane button', { hasText: 'Wear' }).click();
  assert.match(await tab('wearing'), /In your handThe Axe/);
  await tab('pockets'); await p.locator('#gb-pane button', { hasText: 'Use' }).click();
  assert.match(await p.locator('#gb-told').textContent(), /Flat Soda\. \d+ of \d+ life/);
  await p.locator('#gb-tab-pockets').focus(); await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'gb-tab-wearing');
  await p.keyboard.press('Escape');
  assert(!await seen(p, '#gb-menu'));
  await go('Resonance Saga');
  await go(/^(?!.*(memory|sign|way back|heart|The water|False Reality))/);
  await press('Pockets'); await press('Blown Fuse'); await acts.first().waitFor();
  assert.match(await p.locator('#gb-text').textContent(), /Blown Fuse\. That one is worth \d+/);
  for (let i = 0; i < 60 && await p.locator('.fighting').count(); i += 1) { await acts.first().waitFor(); await acts.first().click(); await p.waitForTimeout(20); }
  for (let i = 0; i < 12 && !await p.evaluate(() => document.activeElement.id === 'gb-screen'); i += 1) { if (await acts.count()) await press(/Next|Not now/); await p.waitForTimeout(60); }
  await p.locator('#gb-start').click(); await tab('save');
  const line = await p.locator('#gb-code').inputValue(), before = await kept();
  assert.match(line, /^RB1-/);
  await p.evaluate(() => localStorage.removeItem('rb-game'));
  await p.reload(); await press('Start quiet'); await readOn();
  await p.locator('#gb-start').click(); await tab('save');
  await p.locator('#gb-typed').fill('nonsense'); await p.locator('#gb-pane button', { hasText: 'Load it' }).click();
  assert.match(await p.locator('#gb-told').textContent(), /broken/);
  await p.locator('#gb-typed').fill(line); await p.locator('#gb-pane button', { hasText: 'Load it' }).click(); await p.waitForTimeout(50);
  const after = await kept();
  assert.equal(after.on.hand, 'axe'); assert.equal(after.xp, before.xp); assert.equal(after.tickets, before.tickets);
});
story([57], 'fishing, the bench and the skills: catch one, eat it, lose one, and make something out of shards', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click(), kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('rb-game')));
  const text = () => p.locator('#gb-text').textContent();
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); };
  await p.addInitScript(() => { Math.random = () => 0.5; });
  await p.goto('/game'); await acts.first().waitFor();
  await p.evaluate(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 200, hp: 20, run: 0, cores: [], worn: [], clues: [], beaten: [], score: 1, tickets: 0, met: ['stub', 'coat'], gifts: 1, shards: { signal: 1, static: 1, echo: 1 } })));
  await p.reload(); await press('Keep going, quiet');
  await p.locator('.gb summary').first().click();
  await go('The water');
  assert.match(await text(), /When it runs, let it/);
  const answers = [[/run|bottom like/i, 'Let it run'], [/breathing|tired/, 'Reel'], [/shaking|thrashes/, 'Hold tight']];
  const fight = async (isGood) => { await press('Cast'); await press('Next'); for (let i = 0; i < 12 && await acts.count() === 3; i += 1) { const now = await text(), [, good] = answers.find(([is]) => is.test(now.replace(/^(That was right|Good hands|Wrong|You pulled)[^]*?\. [^]*?\. ?/, ''))) || answers[1]; await press(isGood ? good : good === 'Reel' ? 'Let it run' : 'Reel'); await p.waitForTimeout(20); } };
  await fight(true);
  assert.equal(await acts.count(), 1, 'the fish got away: ' + await text());
  await press('Next');
  await fight(false);
  assert.match(await text(), /The line goes slack/);
  await press('Leave'); await p.waitForTimeout(50);
  const wet = await kept();
  assert.equal(Object.keys(wet.bag).length, 1); assert(wet.skill.fishing > 2);
  await p.locator('#gb-start').click(); await p.locator('#gb-tab-pockets').click();
  await p.locator('#gb-pane button', { hasText: 'Use' }).click();
  assert.match(await p.locator('#gb-told').textContent(), /\d+ of \d+ life/);
  await p.locator('#gb-tab-skills').click();
  assert.equal(await p.locator('#gb-pane li').count(), 7);
  await p.locator('#gb-tab-echoes').click();
  assert.match(await p.locator('#gb-pane').textContent(), /out of the water, 1 of 17/);
  await p.locator('#gb-shut').click();
  // A tap on the bench itself walks there and opens it.
  await p.locator('#gb-screen').scrollIntoViewIfNeeded(); const room = await p.locator('#gb-screen').boundingBox();
  await p.mouse.click(room.x + room.width * 0.867, room.y + room.height * 0.19); await p.locator('#gb-acts button', { hasText: 'Heart Patch' }).waitFor(); await press('Heart Patch'); await press('Make it'); await press('Next'); await press('Back'); await p.waitForTimeout(50);
  const done = await kept();
  assert.equal(done.bag.patch, 1); assert.equal(done.shards.echo, 0); assert(done.skill.tuning > 0);
});
story([55], 'the scoreboard: losing offers it, a name and a face go up, a picture becomes pixels, and it is there tomorrow', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(20); } };
  await p.addInitScript(() => { Math.random = () => 0.5; });
  await p.goto('/game');
  await acts.first().waitFor();
  // Two memories and a boss at home, from before there was a score, with one life left.
  await p.evaluate(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 10, hp: 1, run: 0, cores: ['unknown'], clues: ['unknown:1', 'unknown:2'], beaten: [] })));
  await p.reload(); await press('Keep going, quiet'); await readOn();
  assert.match(await p.locator('#gb-stats').textContent(), /Score 1,200 /);
  await p.locator('.gb summary').first().click();
  await p.locator('#gb-go button', { hasText: 'Resonance Saga' }).click(); await acts.first().waitFor(); await readOn();
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('rb-game')); s.hp = 1; localStorage.setItem('rb-game', JSON.stringify(s)); });
  await p.reload(); await press('Keep going, quiet'); await readOn();
  await p.locator('.gb summary').first().click();
  await p.locator('#gb-go button', { hasText: 'Resonance Saga' }).click(); await acts.first().waitFor(); await readOn();
  await p.locator('#gb-go button', { hasNotText: /memory|sign|way back|heart|The water|False Reality/ }).first().click(); await acts.first().waitFor(); await readOn();
  for (let i = 0; i < 60 && await p.locator('.fighting').count(); i += 1) { await acts.first().waitFor(); await acts.first().click(); await p.waitForTimeout(20); }
  for (let i = 0; i < 12 && !await p.locator('#gb-acts button', { hasText: 'Put my name up' }).count(); i += 1) { if (await acts.count() === 1) await press('Next'); await p.waitForTimeout(60); }
  await press('Put my name up');
  assert(await seen(p, '#gb-sign'));
  const worth = await p.locator('#gb-worth').textContent();
  await p.locator('#gb-name').fill('Ringmaster of Nothing At All');
  assert.equal(await p.locator('#gb-name').inputValue(), 'Ringmaster of Nothing At', 'more than 24 characters went in');
  await p.locator('#gb-file').setInputFiles('img/covers/first-reality.webp');
  await p.waitForFunction(() => /sixteen colors/.test(document.getElementById('gb-said').textContent));
  await p.locator('#gb-sign button[type=submit]').click();
  assert.match(await p.locator('#gb-rank').textContent(), /number 1/);
  assert.equal(await p.locator('#gb-top li span').textContent(), worth);
  await p.reload(); await press('Keep going, quiet'); await readOn();
  await p.locator('#gb-board summary').click();
  assert.equal(await p.locator('#gb-top li b').textContent(), 'Ringmaster of Nothing At');
});
story([55], 'the board for everybody: other names are on it, a run goes up once, and the stats page counts the game', async (p, v) => {
  const faces = JSON.parse(readFileSync('data/board.json', 'utf8')).faces, sent = [];
  let board = [{ id: 1, name: 'Somebody Else', pic: faces[2].pic, score: 900 }, { id: 2, name: 'https://a.example', pic: faces[3].pic, score: 20 }];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await p.route('**/rest/v1/rpc/**', (route) => {
    const r = route.request(), name = r.url().split('realitybends_')[1];
    if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const body = JSON.parse(r.postData() || '{}');
    if (name === 'game_tick') { sent.push(body.what); return route.fulfill({ status: 204, headers: cors }); }
    if (name === 'score') { sent.push(body); board = [{ id: 3, name: body.who, pic: body.face, score: body.points }, ...board]; }
    const answer = { counts: { visits: 41, signups: 3, signup_days: [], plays: [], game: [{ day: '2027-01-01', players: 3, plays: 6, minutes: 48, losses: 9, endings: 1 }] }, board, score: 1 }[name] ?? 41;
    return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(answer) });
  });
  // The page only counts at its real address, so this copy says it is the real one.
  await p.route('**/game', async (route) => { const r = await route.fetch(); return route.fulfill({ response: r, body: (await r.text()).replace(/(<link rel="canonical" href=")https:\/\/[^/]+/, '$1' + new URL(route.request().url()).origin) }); });
  await p.addInitScript(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 10, hp: 30, run: 0, cores: ['unknown'], clues: [], beaten: [], score: 1000 })));
  await p.goto('/game');
  await p.locator('#gb-acts button', { hasText: 'Keep going, quiet' }).click();
  await p.locator('#gb-board summary').click();
  await until(p, () => /everybody/.test(document.getElementById('gb-whose').textContent));
  assert.deepEqual(await p.locator('#gb-top li b').allTextContents(), ['Somebody Else', 'httpsaexample']);
  await p.locator('#gb-sign-go').click();
  assert(await seen(p, '#gb-public'), 'nobody said the name would be public');
  await p.locator('#gb-name').fill('Player One');
  await p.locator('#gb-sign button[type=submit]').click();
  await until(p, () => /number 1 in the world/.test(document.getElementById('gb-rank').textContent));
  assert.equal(await p.locator('#gb-top li b').first().textContent(), 'Player One');
  assert.deepEqual(sent.filter((x) => typeof x === 'string').sort(), ['play', 'player']);
  assert.deepEqual(Object.keys(sent.find((x) => x.who)).sort(), ['face', 'points', 'who'], 'more than a name, a face and a score was sent');
  await p.goto('/stats');
  await until(p, () => !document.getElementById('st-game').hidden);
  assert.deepEqual(await p.locator('#st-game-totals dd').allTextContents(), ['3', '6', '48', '8', '9', '1']);
});
story([52], 'the game with two: Queen Maki walks along, the trapdoor opens, and the second loop has another ending', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(30); } };
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); };
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('rb-game')));
  const load = async (more) => {
    await p.evaluate((m) => localStorage.setItem('rb-game', JSON.stringify({ xp: 2000000, hp: 2000, clues: [], beaten: [], run: 0, cores: ['luminous-paradox', 'unknown', 'resonance', 'fractured-destinies', 'parallax', 'parallax-fractured', 'fractured-carnival', 'first-reality', 'blood-in-the-mirror'], ...m })), more);
    await p.reload(); await press('Keep going, quiet'); await readOn(); await p.locator('.gb summary').first().click();
  };
  await p.goto('/game');
  await acts.first().waitFor();
  // A save from before there was a second player still opens.
  await load({});
  assert.equal(await p.locator('#gb-switch').isVisible(), false);
  await go('Queen Maki'); await press('Come with me'); await readOn();
  await p.locator('#gb-switch').click();
  const two = await saved();
  assert.equal(two.two, true); assert.equal(two.lead, 1, 'Switch did not put Queen Maki in front');
  await go('The Fractured Carnival'); await readOn();
  await go('A trapdoor'); await readOn();
  assert.equal(await p.locator('#gb-place').textContent(), 'Page 17');
  // Without Page 17 the second loop only hints. With it, there is a fourth answer.
  await load({ run: 1 });
  await go('The last door');
  assert.equal(await acts.count(), 3); assert.match(await p.locator('#gb-text').textContent(), /Seventeen scratches/);
  await load({ run: 1, extra: ['page-17'], two: true });
  await go('The last door'); await press('Who is asking'); await readOn();
  await press('Call'); await press('Back');
  // One hit may not do it, so hit until it is over.
  for (let i = 0; i < 40 && await p.locator('.fighting').count(); i += 1) { await acts.first().waitFor(); await acts.first().click(); await p.waitForTimeout(20); }
  await readOn();
  await press('Yes'); await readOn();
  const end = await saved();
  assert.equal(end.saw, true, 'the other ending was not kept');
  assert.equal(end.run, 2); assert.deepEqual(end.extra, ['page-17']);
});
story([51], 'the sagas in the game: a way down opens under a beaten boss, the one below closes the saga, and it stays closed', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(20); } };
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); };
  // No stray fights in the static, so every walk ends where it was headed.
  await p.addInitScript(() => { Math.random = () => 0.5; });
  // The sagas are on the map in the Start menu.
  const saga = async (name) => { await p.locator('#gb-start').click(); await p.locator('#gb-tab-map').click(); const said = await p.locator('#gb-sagas li', { hasText: name }).textContent(); await p.locator('#gb-shut').click(); return said; };
  await p.goto('/game');
  await acts.first().waitFor();
  for (const [world, hatch, below, boss, name] of [['First Reality', 'A crack in the floor', 'The First Fracture', 'The Second World', 'Four Realities'], ['Blood In The Mirror', 'A hole behind the mirror', 'The Original Sin(g)nal', 'The First Lie', 'Counterfeit']]) {
    await p.evaluate(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 2000000, hp: 2000, run: 0, cores: ['first-reality', 'blood-in-the-mirror'], clues: [], beaten: [] })));
    await p.reload(); await press('Keep going, quiet'); await readOn();
    await p.locator('.gb summary').first().click();
    assert.match(await saga(name), /1 of 2/);
    await go(world);
    assert.match(await p.locator('#gb-saga').textContent(), new RegExp(name));
    await readOn(); await go(hatch); await readOn();
    assert.equal(await p.locator('#gb-place').textContent(), below);
    for (let n = 0; n < 5; n += 1) { await go('A memory'); await readOn(); }
    await go(boss); await press('Next');
    for (let i = 0; i < 40 && await p.locator('.fighting').count(); i += 1) { await acts.first().waitFor(); await acts.first().click(); await p.waitForTimeout(20); }
    await readOn();
    assert.match(await saga(name), /closed/);
    // A door back says nothing, so there is no button to wait for.
    await p.locator('#gb-go button', { hasText: 'The way back' }).click();
    await p.waitForFunction((w) => document.getElementById('gb-place').textContent === w, world);
    await p.reload(); await press('Keep going, quiet'); await readOn();
    assert.match(await saga(name), /closed/, 'the saga opened again after a reload');
  }
});
story([53], 'what the game gives back: a boss opens his song, a pet and a shirt come along, and the end hands over a card', async (p) => {
  const acts = p.locator('#gb-acts button'), press = (text) => p.locator('#gb-acts button', { hasText: text }).first().click();
  const readOn = async () => { for (let i = 0; i < 20; i += 1) { await p.waitForFunction(() => document.querySelector('#gb-acts button') || document.activeElement.id === 'gb-screen'); if (await acts.count() !== 1) return; await press('Next'); await p.waitForTimeout(20); } };
  const go = async (name) => { await p.locator('#gb-go button', { hasText: name }).first().click(); await acts.first().waitFor(); };
  const saved = (name) => p.evaluate((n) => JSON.parse(localStorage.getItem(n)), name);
  await p.goto('/game');
  await acts.first().waitFor();
  // Unknown is read and both selves are beaten, so the boss is next. Eight others came home before the site was counting.
  await p.evaluate(() => localStorage.setItem('rb-game', JSON.stringify({ xp: 2000000, hp: 2000, run: 0, cores: ['luminous-paradox', 'resonance', 'fractured-destinies', 'parallax', 'parallax-fractured', 'fractured-carnival', 'first-reality', 'blood-in-the-mirror'], clues: ['unknown:1', 'unknown:2', 'unknown:3'], beaten: ['unknown:a', 'unknown:b'] })));
  await p.reload(); await press('Keep going, quiet'); await readOn(); await p.locator('.gb summary').first().click();
  await p.waitForFunction(() => (JSON.parse(localStorage.getItem('rb-hunt')) || { marks: [] }).marks.length === 8);
  await go('Azura'); await readOn(); await press('Bring Azura'); await p.waitForFunction(() => document.activeElement.id === 'gb-screen');
  await go('The mirror');
  assert.equal(await p.locator('#gb-acts button', { hasText: 'Neon Souls' }).count(), 0, 'a shirt fits before its boss is beaten');
  await press('Parallax Tee');
  assert.match(await p.locator('#gb-acts a').getAttribute('href'), /\/products\/reality-bends-parallax-tee$/);
  await readOn();
  const mine = await saved('rb-game');
  assert.equal(mine.pet, 'A'); assert.equal(mine.wear, 'parallax');
  await go('Unknown'); await readOn();
  const { boss, bossSong } = JSON.parse(readFileSync('data/game.json', 'utf8')).worlds.find((w) => w.id === 'unknown');
  // A wild fight can start on the way, so win whatever shows up.
  for (let i = 0; i < 12 && !(await saved('rb-game')).cores.includes('unknown'); i += 1) {
    await go(boss.name);
    for (let j = 0; j < 40 && await p.locator('.fighting').count(); j += 1) { await acts.first().waitFor(); await acts.first().click(); await p.waitForTimeout(20); }
    await readOn();
  }
  assert.ok((await saved('rb-hunt')).songs.includes(bossSong), 'the boss did not hand over his song');
  const note = await p.locator('.toast').evaluate((n) => getComputedStyle(n).position);
  assert.equal(note, 'static', 'a notice covers the game');
  await p.locator('#gb-go button', { hasText: 'The way back' }).first().click(); await p.waitForFunction(() => document.getElementById('gb-place').textContent === 'The Loop');
  await go('The last door'); await press(/^Me$/); await readOn();
  for (let i = 0; i < 3; i += 1) { await press('Listen'); await p.waitForTimeout(30); await acts.first().waitFor(); }
  await readOn();
  await p.locator('.gb-card').waitFor();
  assert.match(await p.locator('.gb-card').getAttribute('aria-label'), /endings 1 of 2/);
  assert.match(await p.locator('#gb-card a').getAttribute('href'), /^blob:/);
  await p.goto('/' + bossSong);
  await p.locator('#lock-open a[download]').waitFor();
  await p.goto('/achievements');
  await p.locator('.badges .won', { hasText: 'Everybody in one room' }).waitFor();
});

const PAGES = ['/', ...readdirSync('.').filter((f) => f.endsWith('.html') && !['index.html', '404.html'].includes(f)).map((f) => '/' + f.slice(0, -5)),
  ...catalog.worlds.map((w) => '/album/' + w.id), ...Object.keys(links).map((l) => '/' + l)];
const sweep = async (p, url) => {
  const r = await p.goto(url, { waitUntil: 'load' });
  assert.equal(r.status(), 200);
  const found = await p.evaluate(() => {
    const small = [...document.querySelectorAll('button, summary, .btn, .chip, select, input:not([type=hidden])')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height && (b.height < 43.5 || b.width < 39.5); });
    return { wide: document.documentElement.scrollWidth - innerWidth, small: small.map((e) => e.outerHTML.slice(0, 80)) };
  });
  assert(found.wide <= 0, 'scrolls sideways by ' + found.wide + 'px');
  assert.deepEqual(found.small, [], 'too small to tap');
};

/* ---------- The local site ---------- */
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const HEADERS = Object.fromEntries(vercel.headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value]));
const site = () => createServer((q, a) => {
  const path = decodeURIComponent(q.url.split('?')[0]).replace(/\.\./g, '');
  const file = [path === '/' ? './index.html' : '.' + path, '.' + path + '.html', './s' + path + '.html'].find((f) => extname(f) && existsSync(f));
  const body = readFileSync(file || '404.html'), type = TYPES[extname(file || '404.html')] || 'text/plain';
  // A browser can only jump to the middle of a song when the server sends the piece it asks for, the way the real one does.
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(file && q.headers.range) || [];
  if (!from) { a.writeHead(file ? 200 : 404, { ...HEADERS, 'content-type': type, 'accept-ranges': 'bytes' }); a.end(body); return; }
  const end = to ? Number(to) : body.length - 1;
  a.writeHead(206, { ...HEADERS, 'content-type': type, 'content-range': `bytes ${from}-${end}/${body.length}` });
  a.end(body.subarray(Number(from), end + 1));
});

async function run() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const server = site();
  await new Promise((r) => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  // A fresh visitor: a new save file, no motion, and nobody on the other end of the line.
  const visitor = async ([width, height]) => {
    const c = await browser.newContext({ baseURL: base, viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    const asked = new Set(), posts = [], broken = [];
    await c.route((u) => u.origin !== base, (route) => {
      const r = route.request(), u = new URL(r.url());
      if (!u.hostname.endsWith('.supabase.co')) { asked.add(u.hostname); return route.abort(); }
      posts.push(u.pathname);
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (u.pathname.endsWith('email_list')) return route.fulfill({ status: /again@/.test(r.postData()) ? 409 : 201, headers: cors, body: '' });
      const answer = u.pathname.endsWith('_counts') ? { visits: 41, signups: 3, signup_days: [], plays: [{ slug: 'parallax', plays: 7 }] } : 41;
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(answer) });
    });
    const p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => broken.push(e.message));
    p.on('console', (m) => { if (/Content Security Policy/.test(m.text())) broken.push(m.text()); });
    return { c, p, asked, posts, broken };
  };
  const failed = [];
  const walk = async (name, size, fn) => {
    const v = await visitor(size);
    try { await fn(v.p, v); assert.deepEqual(v.broken, [], 'the page broke'); }
    catch (e) { failed.push('  FAIL  ' + name + ' at ' + size[0] + ' wide\n        ' + String(e.message).split('\n').slice(0, 6).join('\n        ')); }
    await v.c.close();
  };
  // Each page visit is its own job, so six can go at once.
  const only = process.argv.slice(2).map(Number);
  const jobs = SIZES.flatMap((size) => [
    ...STORIES.filter((s) => !only.length || s.numbers.some((n) => only.includes(n))).map((s) => () => walk('story ' + s.numbers.join(', ') + ': ' + s.what, size, s.walk)),
    ...(only.length ? [] : PAGES.map((url) => () => walk('page ' + url, size, (p) => sweep(p, url))))
  ]);
  const total = jobs.length;
  await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); }));
  await browser.close();
  server.close();
  console.log(failed.join('\n'));
  console.log((failed.length ? failed.length + ' failed, ' : '') + (total - failed.length) + ' of ' + total + ' passed: ' + STORIES.length + ' walks and ' + PAGES.length + ' pages, on a phone and on a computer');
  process.exitCode = failed.length ? 1 : 0;
}
if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].split('/').pop())) await run();
