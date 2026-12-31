/* Song pages, photo pages and the achievements page: copy the link, share from the phone, and load the video only after a tap. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const era = document.body.dataset.era;
  if (era) document.documentElement.style.setProperty('--era', era);

  // The songs are here to be played, not saved, so the player has no right-click menu with "Save audio as".
  document.querySelectorAll('.song-audio').forEach((a) => a.addEventListener('contextmenu', (e) => e.preventDefault()));

  // The meter and the lock are extra. If they do not load, the page still works.
  import('./hunt.js').then((m) => { m.meter(); m.song(); m.achievements(); }).catch(() => {});

  // Count the visit when a song or photo page is where somebody came in.
  import('./signal.js').then((m) => m.arrive()).catch(() => {});

  const copy = $('copy'), note = $('copy-note');
  if (copy) copy.addEventListener('click', () => {
    const done = () => { note.textContent = 'Link copied.'; };
    const pick = () => {
      // Older browsers and some in-app views refuse the clipboard: select the link so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents($('share-url'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      note.textContent = 'The link is selected. Copy it from here.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copy.dataset.url).then(done, pick);
    else pick();
  });

  const share = $('native-share');
  if (share && navigator.share) {
    share.hidden = false;
    share.addEventListener('click', () => {
      navigator.share({ title: share.dataset.title, url: share.dataset.url }).catch(() => { /* the visitor closed the sheet */ });
    });
  }

  // One sound at a time: opening the video stops the song, and playing the song puts the video away.
  const song = document.querySelector('.song-audio');
  document.querySelectorAll('.video[data-yt]').forEach((box) => {
    const a = box.querySelector('a');
    if (song) song.addEventListener('play', () => { if (!box.contains(a)) { box.textContent = ''; box.append(a); } });
    a.addEventListener('auxclick', () => { if (song) song.pause(); });
    a.addEventListener('click', (e) => {
      if (song) song.pause();
      // Opening it in a new tab is the visitor's choice, so leave that alone.
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1';
      f.title = 'Video: ' + box.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.textContent = '';
      box.append(f);
      f.focus();
    });
  });
})();
