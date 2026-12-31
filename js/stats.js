/* The signal log at /stats. Every number on that page comes from data/stats.json; none is typed here or in the page. */
import { $, el } from './shared.js';
import { counts, here, played, reach, visits } from './plays.js';

const count = new Intl.NumberFormat('en-US');
const place = new Intl.DisplayNames(['en'], { type: 'region' });
const TH = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
const nth = new Intl.PluralRules('en-US', { type: 'ordinal' });
const PACIFIC = 'America/Los_Angeles';
const part = (date, opts) => new Intl.DateTimeFormat('en-US', { timeZone: PACIFIC, ...opts }).format(date);
const day = (date) => { const d = Number(part(date, { day: 'numeric' })); return part(date, { weekday: 'long' }) + ', ' + part(date, { month: 'long' }) + ' ' + d + TH[nth.select(d)] + ', ' + part(date, { year: 'numeric' }); };
const when = (iso) => { const d = new Date(iso); return day(d) + ' at ' + part(d, { hour: 'numeric', minute: '2-digit' }) + ' Pacific'; };
// A day in the file is a Pacific calendar day. Noon keeps it on that day whatever the season.
const noon = (ymd) => new Date(ymd + 'T20:00:00Z');

const ROADS = { direct: 'Typed in, tapped from an app, or a robot', inside: 'From one page of mine to another', outside: 'From another website' };
const ANSWERS = { 200: 'Here you go', 206: 'A piece of a song', 304: 'You already have it', 307: 'Sent to the right door', 308: 'Sent to the right door for good', 404: 'Nothing there' };

// One row per thing counted: its name, its number, and a bar as long as its share of the biggest.
function bars(id, rows, name) {
  const list = $(id);
  if (!rows || !rows.length) { list.replaceChildren(el('li', 'st-none', 'Nothing counted here yet.')); return; }
  const top = Math.max(...rows.map((r) => r.requests));
  list.replaceChildren(...rows.map((r) => {
    const li = el('li');
    const bar = el('span', 'st-bar');
    bar.setAttribute('aria-hidden', 'true');
    bar.style.setProperty('--w', (top ? (r.requests / top) * 100 : 0).toFixed(2) + '%');
    li.append(el('span', 'st-name', name(r)), el('b', 'st-n', count.format(r.requests)), bar);
    return li;
  }));
}

// live: the counts the database answered with just now. Without them, the file's last reading stands.
function tiles(s, live) {
  const pair = (label, n) => { const d = el('div'); d.append(el('dt', '', label), el('dd', '', count.format(n))); return d; };
  // The fold: every counter added into one number, and the small type says what each one gave.
  const counted = live ? live.visits : (s.signal && s.signal.visits) || 0;
  const joined = live ? live.signups : (s.signups && s.signups.total) || 0;
  const outside = (s.roads.find((r) => r.road === 'outside') || { requests: 0 }).requests;
  $('st-fold').textContent = count.format(s.total) + ' from my host’s log, plus ' + count.format(Math.max(0, counted - ((s.signal && s.signal.visits) || 0))) + ' counted by the signal on the page since that log was read, plus ' + count.format(played(s, live)) + ' songs played, here and everywhere else.';
  $('st-totals').replaceChildren(pair('Everything counted', reach(s, live)), pair('Visits', visits(s, live)), pair('Songs played', played(s, live)), pair('Joined the party', joined), pair('Of the requests, pages', s.pages),
    pair('Countries', s.countries.length), pair('From another website', outside));
}

async function draw() {
  const status = $('st-read');
  try {
    const r = await fetch('/data/stats.json');
    if (!r.ok) throw new Error(String(r.status));
    const s = await r.json();
    // The live counts and the song names are extra. The page still draws the last reading without them.
    const [live, titles] = await Promise.all([counts(), fetch('/data/links.json').then((x) => (x.ok ? x.json() : {})).catch(() => ({}))]);
    tiles(s, live);
    bars('st-everywhere', [...(s.plays_elsewhere || []), { service: '', plays: here(live) }].sort((a, b) => b.plays - a.plays).map((r) => ({ ...r, requests: r.plays })), (r) => (r.service ? r.service + ', read ' + day(new Date(r.read)) : 'This site, counted live'));
    bars('st-plays', live ? live.plays.map((p) => ({ requests: p.plays, slug: p.slug })) : [], (r) => titles[r.slug] || r.slug);
    // One time section: the day's requests are the bar, and anyone who joined the party that day is named on the same row.
    const joinedOn = Object.fromEntries((live ? live.signup_days : (s.signups && s.signups.days) || []).map((d) => [d.day, d.joined]));
    bars('st-days', s.days, (r) => day(noon(r.day)) + (r.day === s.days[s.days.length - 1].day ? ', so far' : '') + (joinedOn[r.day] ? ', ' + count.format(joinedOn[r.day]) + ' joined the party' : ''));
    bars('st-pages', s.top_pages, (r) => r.path);
    bars('st-places', s.countries, (r) => place.of(r.code) || r.code);
    bars('st-roads', s.roads, (r) => ROADS[r.road] || r.road);
    bars('st-sites', s.sites, (r) => r.host);
    bars('st-robots', s.robots, (r) => r.name);
    bars('st-answers', s.answers, (r) => ANSWERS[r.status] || String(r.status));
    status.textContent = 'Counted by ' + s.counter + ', from ' + day(noon(s.since)) + '. Last read ' + when([s.read, ...(s.plays_elsewhere || []).map((r) => r.read)].filter(Boolean).sort().pop()) + '.';
  } catch {
    status.textContent = 'The numbers did not load. Refresh the page to try again. The music still works.';
  }
}
draw();
