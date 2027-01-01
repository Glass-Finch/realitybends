# Credits and licences

What this site borrows, from whom, and under what terms. Nothing here is copied code or a loaded library: each effect is written by hand in `css/site.css` using a published technique, and the technique's author is named.

## Techniques

| Effect on the page | Where the technique comes from | Terms |
| --- | --- | --- |
| The wordmark tearing into colored slices when you hover it or fracture the timeline | Lucas Bebber's CSS glitch, written up by Chris Coyier on CSS-Tricks: copies of the text in pseudo-elements, cut into strips with `clip-path` | Published on CodePen; public Pens are MIT licensed |
| The torn strip that flickers across a button on hover | Jhey Tompkins, "CSS Cyberpunk 2077 Buttons" (jhey.dev, SitePoint, CodePen) | Published on CodePen; public Pens are MIT licensed |
| The cut-corner panels with a broken neon border | The look of [augmented-ui](https://augmented-ui.com) by James0x57: sci-fi panels shaped with `clip-path` | augmented-ui is BSD 2-Clause. We do not load it; the shapes here are our own polygons |
| Rolling scanlines over the page | The long-standing CRT scanline trick: a repeating gradient moved slowly | Common technique |
| The neon grid floor | The synthwave horizon: two repeating gradients under a perspective transform | Common technique |
| Curtains parting and posters straightening as you scroll | CSS scroll-driven animations (`animation-timeline: view()`), as documented by WebKit and by Josh W. Comeau | A web standard |
| The dialogue box with a typing line and choices | The visual novel form | A genre convention; no code or art taken from any game |
| Velvet curtains, scalloped valance, harlequin diamonds, ticket shapes | Drawn with CSS gradients and `clip-path` | Ours |
| The light sweep across a cover | The foil-card sheen: a moving diagonal gradient with a screen blend | Common technique |
| The wolf and the dragon in the stars (`img/ui/wolf.svg`, `img/ui/dragon.svg`) | Drawn by hand, point by point, for this site | Ours |
| The ECG line | An SVG path drawn by animating `stroke-dashoffset` | Common technique |

## The idea

- Doja Cat's site, rebuilt as a pixel video game of her album's planet, and her DojaCode interactive video. That is why this is a game and not a brochure.
- Artist sites on Awwwards that let you walk around the world of the songs.
- Andrew Huang's site: full-width bands with the artist large against them.
- The Freak Circus, a visual novel by Garula: a character who speaks to you in a box and offers choices. Only the form was borrowed.
- Maki's own sites. What was learned from them is in [DESIGN-NOTES.md](DESIGN-NOTES.md).

## Fonts

All SIL Open Font License 1.1, served from `fonts/`, from the Fontsource packages.

- **Poiret One** by Denis Masharov.
- **Caveat** by Impallari Type.
- **Cinzel** by Natanael Gama.
- **IM Fell English** by Igino Marini.
- **Figtree** by Erik Kennedy.
- **Jersey 25** by Sarah Cadigan-Fried.

## Music, covers and previews

All music and cover art belongs to Kairo Sol. The full songs are in `audio/`, put there by Kairo to be played on the site. They are not offered as downloads. Covers, and the 30-second previews for songs we have no file for, are loaded from Spotify's servers and link back to Spotify.

## Art and photos

The paintings and the photos are Kairo's, supplied by Maki for this site. They are not licensed for reuse.

## Code

MIT. See [LICENSE](../LICENSE).
