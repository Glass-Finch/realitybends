/* The share row at the foot of every page: copy the link, or hand it to the phone's own share sheet.
   The row of sites under it is plain links, so it works with this script missing. */
const $ = (id) => document.getElementById(id);

export function wireShare() {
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
}
