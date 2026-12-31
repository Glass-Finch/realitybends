/* The share button: one icon. Where the device has its own share sheet the button opens that;
   anywhere else it folds out a menu of plain links, which also works with this script missing. */
const $ = (id) => document.getElementById(id);

export function wireShare() {
  const menu = $('share-menu');
  if (!menu) return;
  const copy = $('copy'), note = $('copy-note');
  copy.addEventListener('click', () => {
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
  menu.querySelector('summary').addEventListener('click', (e) => {
    if (!navigator.share) return;
    e.preventDefault();
    // A closed sheet is the visitor changing their mind. Any other refusal falls back to the menu.
    navigator.share({ title: menu.dataset.title, url: menu.dataset.url }).catch((err) => { if (err && err.name !== 'AbortError') menu.open = true; });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
}
