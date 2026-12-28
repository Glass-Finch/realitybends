// Set the lock on a song: npm run lock -- <song link> <song link the line is from> "The line with the ____" <the word>
// The word is saved as a fingerprint. The checks prove that every lock can still be opened with the lyrics on the site.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { plain } from '../js/hunt.js';

export const print = (slug, word) => createHash('sha256').update(slug + ':' + plain(word)).digest('hex');
export const lock = (slug, from, line, word) => ({ from, line, first: plain(word)[0], size: plain(word).length, print: print(slug, word) });

// Every word that fits the blank in these lyrics.
export function answers(line, lyrics) {
  const [a, b] = line.split('____');
  return [...new Set(lyrics.split('\n').map((l) => l.trim()).filter((l) => l.startsWith(a) && l.endsWith(b) && l.length > a.length + b.length)
    .map((l) => plain(l.slice(a.length, l.length - b.length))))];
}

if (process.argv[1] && process.argv[1].endsWith('hunt.mjs')) {
  const [slug, from, line, word] = process.argv.slice(2);
  if (!word || !line.includes('____')) { console.error('Use: npm run lock -- song from "line with ____" word'); process.exit(1); }
  const all = JSON.parse(readFileSync('data/locks.json', 'utf8'));
  all[slug] = lock(slug, from, line, word);
  writeFileSync('data/locks.json', JSON.stringify(all, null, 1) + '\n');
  console.log('Lock set on ' + slug + '. Now run npm run pages and npm test.');
}
