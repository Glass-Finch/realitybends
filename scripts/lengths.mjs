// How long every song is, read from the files in audio/ and kept in data/lengths.json. Needs ffprobe.
// Run it after adding or swapping a song file: npm run lengths && npm run pages
import { readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const seconds = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/' + f], { encoding: 'utf8' })));
const songs = readdirSync('audio').filter((f) => f.endsWith('.mp3')).sort();
writeFileSync('data/lengths.json', JSON.stringify(Object.fromEntries(songs.map((f) => [f.slice(0, -4), seconds(f)])), null, 1) + '\n');
console.log(songs.length + ' songs timed');
