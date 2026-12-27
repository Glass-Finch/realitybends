<!-- Brand kit -->
<p align="center">
  <img src="img/og.jpg" alt="Kairo Sol in a backwards cap and a paint-spattered hoodie" width="520">
</p>

# Brand Kit: Reality Bends

This is the paint. The idea in one line: a dark arcade cabinet where one switch changes what timeline you are in.

## The name

- **Reality Bends.** The project. Two words, both capitalized.
- **Kairo Sol.** The artist. Kairo with a K.
- **Player One.** Who he is inside the music. On the page it is a class on a character sheet.
- **King Maki.** The credit on the joint songs. On this site she is the Architect.

## Wordmark

"REALITY BENDS" set in **Jersey 25**, upper case, very large, with a red shadow pushed one way and a cyan shadow pushed the other so the letters look like they are out of register. In Fractured mode the offset doubles and the word shakes once. There is no icon logo. The word is the mark.

## Colour

These are the real tokens from `css/site.css`. Use the names, never raw hex.

| Token | Hex | Where it goes |
| --- | --- | --- |
| `--void` | `#050509` | the page background |
| `--deep` | `#0A0E1C` | the footer and the bottom bar |
| `--surface` | `#0E1426` | cards and tiles |
| `--raise` | `#141C36` | the top of a panel |
| `--ink` | `#F2F5FF` | text |
| `--muted` | `#9FB0C7` | secondary text |
| `--signal` | `#36F5FF` | the A-side accent: links, labels, the play button |
| `--fracture` | `#FF304F` | the B-side accent: everything `--signal` was, once Glitch is on |
| `--gold` | `#F5BE61` | focus rings, the ticket, "Continue?" |
| `--lime` | `#B6F24A` | the XP bar, and King Maki's color in Co-op |
| `--violet` | `#AD50FF` | the Carnival, and the hidden room |

Two tokens do the storytelling. `--accent` is `--signal` until the root gets the class `fractured`, then it is `--fracture`. `--era` is the color of whichever world you are in, and it tints the glow behind the page.

### World colors

| World | `era` |
| --- | --- |
| Parallax | `#008CFF` |
| Parallax : Fractured | `#DC163F` |
| The Fractured Carnival | `#AD50FF` |
| Resonance Saga | `#F5BE61` |
| Fractured Destinies | `#36F5FF` |

### The Co-op panel

Inside Co-op mode the accent is lime and the glow is violet, with the bracketed titles in kelp `#3FD6A6`. Those are the colors of [King Maki's house](https://github.com/makijurowski/KingMakiLisk/blob/main/BRAND-KIT.md), brought in on purpose so the panel looks like her room inside his.

## Type

| Role | Face | Notes |
| --- | --- | --- |
| Display, labels, buttons, numbers | **Jersey 25** | A pixel face. One weight. Sentence case for labels, upper case only for the wordmark. |
| Reading text | **Figtree** | Variable, 300 to 900. Body at 17px, line height 1.6, lines under 62 characters. |

Both are self-hosted in `fonts/` under the SIL Open Font License. No third family.

## Shape

- **Notched corners.** Panels are cut at 10px on each corner, like a HUD frame, with a broken neon border.
- **Hard shadows.** Buttons cast a solid 4px offset shadow and press into it when tapped.
- **Scanlines.** A faint overlay across the whole page.
- **Square tiles.** Covers are always square. Photos are 3 by 4 with a caption bar underneath.

## Motion and sound

- Press start blinks until you touch it, then stops.
- Glitch shakes the wordmark once. That is the one loud animation on the page.
- With reduced motion on, nothing moves and the color still changes.
- Sound never starts before a tap.

## Photos

Kairo's real camera roll, 640px wide, WebP, location metadata stripped. Never a stock image, never a generated portrait. Each one gets a caption in game language and alt text that describes what is in the frame.

## What not to do

- Do not add a second accent to a component. One switch, two states.
- Do not use red for errors on the A-side or cyan for success on the B-side. Red means Fractured here.
- Do not round the corners.
- Do not put a logo from another company in the page. Service names are text links.
