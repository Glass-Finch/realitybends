/* The few things more than one script needs. The browser scripts and scripts/pages.mjs all import from here. */

// How two spellings of one title are matched. The infinity sign is spelled out, so "Beyond Infinity // \u221e" is not "Beyond Infinity".
export const key = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u221e/g, 'infinity').replace(/[^a-z0-9]+/g, ' ').trim();

export const $ = (id) => document.getElementById(id);

// The small copy of a cover or a photograph, made by scripts/thumbs.py. It is about a third of the weight, and nothing has to come from Spotify.
export const small = (src) => '/img/thumb/' + src.split('/').pop().replace('.webp', '') + '.webp';

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* Numbers and Pacific dates, written one way everywhere. */
export const count = new Intl.NumberFormat('en-US');
const TH = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
const nth = new Intl.PluralRules('en-US', { type: 'ordinal' });
const PACIFIC = 'America/Los_Angeles';
export const part = (date, opts) => new Intl.DateTimeFormat('en-US', { timeZone: PACIFIC, ...opts }).format(date);
export const day = (date) => { const d = Number(part(date, { day: 'numeric' })); return part(date, { weekday: 'long' }) + ', ' + part(date, { month: 'long' }) + ' ' + d + TH[nth.select(d)] + ', ' + part(date, { year: 'numeric' }); };
