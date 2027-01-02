/* One player that walks through a list of songs in order, on an album page and in the House of Mirrors. Nothing plays before a tap. */
import { $ } from './shared.js';

const audio = $('album-audio'), now = $('album-now'), note = $('album-note'), start = $('album-play');
const songs = [...document.querySelectorAll('.admit-play')];
const atRest = start.textContent;
const titleOf = (b) => b.querySelector('b').textContent;
let at = 0;

// Every album opened is a door. The count is kept in this browser only, and the page works without it.
if (audio.dataset.id) try {
  const doors = new Set(JSON.parse(localStorage.getItem('rb-doors') || '[]'));
  localStorage.setItem('rb-doors', JSON.stringify([...doors.add(audio.dataset.id)]));
} catch { /* storage is off: nothing to count */ }

// The level meter, its save file and the play counts are extra. If they do not load, the album still plays.
const hunt = import('./hunt.js').then((m) => m.ready().then(() => m)).catch(() => null);
import('./plays.js').then((m) => m.listen(audio)).catch(() => {});
// The words come up under the player and follow the song.
const sing = $('sing'), stand = import('./sing.js').then((m) => m.follow(audio, sing)).catch(() => null);
const showWords = async (slug) => { const put = await stand, has = put && await put(slug); if (has !== null) sing.hidden = !has; };

function show() {
  const isOn = !audio.paused && !audio.ended;
  songs.forEach((b, i) => {
    b.setAttribute('aria-pressed', String(i === at && isOn));
    b.closest('.admit').classList.toggle('on', i === at && isOn);
  });
  start.textContent = isOn ? 'Pause' : atRest;
}

function play(i) {
  if (i !== at || audio.ended) { at = i; audio.src = songs[i].dataset.src; }
  // A song that failed gets a fresh try when it is tapped again.
  else if (audio.error) audio.load();
  const title = titleOf(songs[i]);
  showWords(songs[i].dataset.slug);
  now.textContent = (i + 1) + ' of ' + songs.length + ': ' + title;
  note.textContent = '';
  // What the lock screen of a phone shows.
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Reality Bends', album: songs[i].dataset.album || audio.dataset.album, artwork: [{ src: songs[i].dataset.cover || audio.dataset.cover, sizes: '640x640' }] });
  audio.play().catch(() => { /* the player shows it is paused, and one tap starts it */ });
}

const press = (i) => (i === at && !audio.paused ? audio.pause() : play(i));
songs.forEach((b, i) => b.addEventListener('click', () => press(i)));
start.addEventListener('click', () => press(at));

['play', 'pause', 'ended'].forEach((e) => audio.addEventListener(e, show));
audio.addEventListener('ended', () => {
  const { slug } = songs[at].dataset, title = titleOf(songs[at]);
  hunt.then((m) => m && m.heard(slug, title));
  if (at + 1 < songs.length) play(at + 1);
  else { at = 0; audio.src = songs[0].dataset.src; note.textContent = audio.dataset.end; }
});
audio.addEventListener('error', () => { note.textContent = titleOf(songs[at]) + ' did not load. Tap it again, or pick another song.'; });
// The songs are here to be played, not saved, so the player has no right-click menu with "Save audio as".
audio.addEventListener('contextmenu', (e) => e.preventDefault());

if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('nexttrack', () => play((at + 1) % songs.length));
  navigator.mediaSession.setActionHandler('previoustrack', () => play(Math.max(0, at - 1)));
}
