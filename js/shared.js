/* The few things more than one script needs. The browser scripts and scripts/pages.mjs all import from here. */

// How two spellings of one title are matched. The infinity sign is spelled out, so "Beyond Infinity // \u221e" is not "Beyond Infinity".
export const key = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u221e/g, 'infinity').replace(/[^a-z0-9]+/g, ' ').trim();

export const $ = (id) => document.getElementById(id);

// A link off this site opens in a new tab, so the music never stops, and says so to a screen reader.
export const away = (a) => { a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-describedby', 'nt'); return a; };

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
