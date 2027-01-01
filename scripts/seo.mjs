// Writes the parts of index.html that search engines and link previews read, from data/catalog.json,
// so a release is typed once. Run `npm run seo` after changing the catalog. `npm test` fails if they drift.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { key } from '../js/shared.js';
import { songs, assign, absolute, albumLink, esc, SITE, SOCIAL, shareMenu, MAKI_LINKS, withWay } from './pages.mjs';

export function build(html, c, links = {}, videos = { more: [] }) {
  const all = songs(c, assign(c, links));
  const page = (title) => { const s = all.find((x) => key(x.title) === key(title)); return s ? '/' + s.slug : null; };
  const artist = { '@id': SITE + '#artist' };
  const release = (r, type) => ({
    '@type': 'MusicAlbum', name: r.title, albumReleaseType: 'https://schema.org/' + type,
    byArtist: artist, url: r.spotify || r.apple || absolute(r.tracks ? albumLink(r) : page(r.title)), ...(r.apple && r.spotify ? { sameAs: r.apple } : {}), ...(r.cover ? { image: absolute(r.cover) } : {}),
    ...(r.tracks ? { numTracks: r.tracks.length } : {}),
  });
  const kind = (w) => (/^ep$/i.test(w.type) ? 'EPRelease' : 'AlbumRelease');
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': SITE + '#site', url: SITE, name: 'Reality Bends', inLanguage: 'en',
        description: 'The official site of Reality Bends, the music of Kairo Sol.', publisher: artist },
      { '@type': 'MusicGroup', '@id': SITE + '#artist', name: 'Reality Bends', alternateName: ['Kairo Sol', 'Player One'],
        url: SITE, image: SITE + 'img/og.jpg', genre: ['Rap rock', 'Electronic', 'Horrorcore', 'Cinematic'],
        member: { '@type': 'Person', name: 'Kairo Sol' },
        sameAs: ['https://open.spotify.com/artist/4Ii2kNdFLpy0gjJ98yofEJ', 'https://music.apple.com/us/artist/reality-bends/1873613413',
          ...Object.values(SOCIAL)],
        album: [...c.worlds.map((w) => release(w, kind(w))), ...c.singles.map((s) => release(s, 'SingleRelease'))] },
    ],
  };
  const ld = '<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g, '\\u003c') + '</script>';
  // Every song as a plain link to its own page, so no page is an orphan and a crawler needs no script to find it.
  const li = (title) => '        <li><a href="' + page(title) + '">' + esc(title) + '</a></li>';
  const group = (name, titles) => ['      <h3>' + esc(name) + '</h3>', '      <ul>', ...titles.filter(page).map(li), '      </ul>'];
  const onAlbums = new Set(c.worlds.flatMap((w) => w.tracks.map((t) => key(t.title))));
  const list = ['<!-- releases:start (written by scripts/seo.mjs) -->', '<section id="every-song" class="wrap scene" aria-labelledby="index-h">',
    '  <p class="hud-label">The index</p>', '  <h2 id="index-h">Every song, with its own page</h2>', '  <details class="index">', '    <summary>Open the list</summary>', '    <div>',
    ...c.worlds.flatMap((w) => group(w.title, w.tracks.map((t) => t.title))),
    ...group('Singles', c.singles.map((r) => r.title).filter((t) => !onAlbums.has(key(t)))),
    '    </div>', '  </details>', '</section>', '<!-- releases:end -->'].join('\n');
  if (!/<script type="application\/ld\+json">[\s\S]*?<\/script>/.test(html)) throw new Error('structured data block not found');
  if (!/<!-- releases:start[\s\S]*?<!-- releases:end -->/.test(html)) throw new Error('releases markers not found');
  // Every video plays on the screen above the list after a tap. Without the script, the link still goes where the video is.
  const where = (v) => (v.credit ? '<span class="where">' + esc(v.credit) + '</span>' : '');
  const tube = (v) => '    <li><a href="https://youtu.be/' + v.id + '" target="_blank" aria-describedby="nt" rel="noopener" data-yt="' + v.id + '" data-title="' + esc(v.title) + '"><span>' + esc(v.title) + '</span>' + where(v) + '</a></li>';
  const own = ([slug, id]) => '    <li><a href="/' + slug + '#video-h" data-yt="' + id + '" data-title="' + esc(links[slug]) + '"><span>' + esc(links[slug]) + '</span></a></li>';
  const rows = [...Object.entries(videos.songs || {}).filter(([, id], i, a) => a.findIndex((x) => x[1] === id) === i).map(own), ...videos.more.filter((v) => !v.from).map(tube)];
  const from = [...new Set(videos.more.map((v) => v.from).filter(Boolean))];
  // Five in the open and one drawer for the rest. Videos marked with the record they are from sit under its name.
  const vids = ['<!-- videos:start (written by scripts/seo.mjs from data/videos.json) -->',
    '  <div class="video" id="tv" hidden></div>', '  <p id="tv-now" class="note" role="status"></p>', '  <div class="video-words" id="tv-words" role="region" aria-label="About the video" tabindex="0" hidden></div>', '  <ul class="vids">', ...rows.slice(0, 5), '  </ul>',
    '  <details class="index">', '    <summary>All ' + (rows.length + videos.more.filter((v) => v.from).length) + ' videos</summary>', '  <ul class="vids">', ...rows.slice(5), '  </ul>',
    ...from.flatMap((name) => ['  <h3 class="from" id="from-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '">' + esc(name) + '</h3>',
      '  <ul class="vids">', ...videos.more.filter((v) => v.from === name).map(tube), '  </ul>']),
    '  </details>',
    '  <!-- videos:end -->'].join('\n');
  if (!/<!-- videos:start[\s\S]*?<!-- videos:end -->/.test(html)) throw new Error('videos markers not found');
  return withWay(html).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => ld)
    .replace(/<!-- releases:start[\s\S]*?<!-- releases:end -->/, () => list)
    .replace(/<!-- videos:start[\s\S]*?<!-- videos:end -->/, () => vids)
    .replace(/<ul class="maki-links">[\s\S]*?<\/ul>/, () => MAKI_LINKS)
    .replace(/<!-- share:start[\s\S]*?<!-- share:end -->/, () => { const [first, ...rest] = shareMenu(SITE, 'Reality Bends, the music of Kairo Sol'); return ['<!-- share:start (written by scripts/seo.mjs) -->', '    <li class="share-li">' + first, ...rest, '    </li>', '<!-- share:end -->'].join('\n'); });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const html = readFileSync('index.html', 'utf8');
  const links = existsSync('data/links.json') ? JSON.parse(readFileSync('data/links.json', 'utf8')) : {};
  writeFileSync('index.html', build(html, JSON.parse(readFileSync('data/catalog.json', 'utf8')), links, JSON.parse(readFileSync('data/videos.json', 'utf8'))));
  console.log('index.html: structured data and release list written from the catalog');
}
