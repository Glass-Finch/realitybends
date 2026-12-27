/* Song pages: copy the link, share from the phone, and load the video only after a tap. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const era = document.body.dataset.era;
  if (era) document.documentElement.style.setProperty('--era', era);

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

  document.querySelectorAll('.video[data-yt]').forEach((box) => {
    const a = box.querySelector('a');
    a.addEventListener('click', (e) => {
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
