/* The few things more than one script needs. The browser scripts and scripts/pages.mjs all import from here. */

// How two spellings of one title are matched. The infinity sign is spelled out, so "Beyond Infinity // \u221e" is not "Beyond Infinity".
export const key = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u221e/g, 'infinity').replace(/[^a-z0-9]+/g, ' ').trim();

export const $ = (id) => document.getElementById(id);

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
