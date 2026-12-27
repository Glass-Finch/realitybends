# Credits and licences

What this site borrows, from whom, and under what terms. Nothing here is copied code or a loaded library: each effect is written by hand in `css/site.css` using a published technique, and the technique's author is named.

## Techniques

| Effect on the page | Where the technique comes from | Terms |
| --- | --- | --- |
| The wordmark tearing into colored slices when you hover it or fracture the timeline | Lucas Bebber's CSS glitch, written up by Chris Coyier on CSS-Tricks: copies of the text in pseudo-elements, cut into strips with `clip-path` | Published on CodePen; public Pens are MIT licensed |
| The torn strip that flickers across a button on hover | Jhey Tompkins, "CSS Cyberpunk 2077 Buttons" (jhey.dev, SitePoint, CodePen) | Published on CodePen; public Pens are MIT licensed |
| The cut-corner panels with a broken neon border | The look of [augmented-ui](https://augmented-ui.com) by James0x57: sci-fi panels shaped with `clip-path` | augmented-ui is BSD 2-Clause. We do not load it; the shapes here are our own polygons |
| Rolling scanlines over the page | The long-standing CRT scanline trick: a repeating gradient moved slowly | Common technique |
| The neon grid floor and the striped sun | The synthwave horizon: two repeating gradients under a perspective transform, and a masked circle | Common technique |
| The light sweep across a cover | The foil-card sheen: a moving diagonal gradient with a screen blend | Common technique |
| The ECG line | An SVG path drawn by animating `stroke-dashoffset` | Common technique |

## The idea

- Doja Cat's site, rebuilt as a pixel video game of her album's planet, and her DojaCode interactive video. That is why this is a game and not a brochure.
- Artist sites on Awwwards that let you walk around the world of the songs.

## Fonts

- **Jersey 25** by Sarah Cadigan-Fried, SIL Open Font License 1.1.
- **Figtree** by Erik Kennedy, SIL Open Font License 1.1.

Both are served from `fonts/` in this repository, from the Fontsource packages.

## Music, covers and previews

All music and cover art belongs to Kairo Sol. Covers and 30-second previews are loaded from Spotify's servers and link back to Spotify.

## Photos

Kairo's own, used with his say-so through Maki.

## Code

MIT. See [LICENSE](../LICENSE).
