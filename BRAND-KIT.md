<!-- Brand kit -->
<p align="center">
  <img src="img/art/first-reality.webp" alt="Poster art for The First Reality: two hooded figures on either side of a shattering infinity symbol under a spiral galaxy" width="640">
</p>

# Brand Kit: Reality Bends

This is the paint. The idea in one line: **a carnival pitched at the edge of the multiverse, lit in gold, where one switch lets the neon through.**

Everything here was taken from Kairo's own art. Look at his posters before you design anything: violet cosmos, engraved gold lettering, a heartbeat line, an infinity sign, an RB seal. The site is built to look like it came out of the same hand.

This kit describes where the site is today. It is a starting point, not a fence. If Kairo wants a new world to look different, give it its own look and write it down here.

## The name

- **Reality Bends.** The project.
- **Kairo Sol.** The artist. Kairo with a K.
- **Player One.** Who he is inside the music, and the name on the dialogue box.
- **Queen Maki.** The Architect on this site. The credit on the joint songs is Reality Bends & Maki.

## The two states

| | A-side | Fractured |
| --- | --- | --- |
| Feeling | A velvet tent under a violet sky | The arcade behind the tent wall |
| Accent | Gold | Ember red, orange and hot pink, with neon cyan as the one cold spark |
| Lettering | Engraved serif capitals | Pixel type |
| Curtains | Dark royal purple velvet, drawn: side drapes pulled back to gold ties and a swagged valance with fringe and tassels (`img/ui/`) | The same velvet in ember (`drape-ember.svg`, `valance-ember.svg`) |
| Floor | A spotlight | A neon grid driving away |
| Player One | As painted | Mirrored and hue-shifted |

The switch is one class, `fractured`, on the root element. It changes the tokens, and everything that uses a token follows.

## Colour

These are the real tokens from `css/site.css`. Use the names, never raw hex.

| Token | Hex | Where it goes |
| --- | --- | --- |
| `--void` | `#07040D` | the night behind everything |
| `--deep` | `#0E0718` | the footer, the bottom bar, picture mats |
| `--surface` | `#160C26` | cards and tiles |
| `--raise` | `#21123A` | the top of a panel |
| `--ink` | `#F6EEDF` | text, the color of bone |
| `--muted` | `#B9ABCB` | secondary text |
| `--gold` / `--gold-hi` / `--gold-lo` | `#E8B95A` / `#FFF0BF` / `#8E621C` | the gilding: lettering, frames, tickets |
| `--gold-mid` | `#AB8036` | the dark line through the gilding. Lettering crosses it, so it goes no darker |
| `--wine` / `--velvet` / `--blood` | `#1A0533` / `#3B0F6E` / `#5A1FA8` | curtains, ticket stock, the dark in a gold frame |
| `--violet` | `#8B3DFF` | the cosmos, and the default glow |
| `--sapphire` / `--amethyst` / `--orchid` / `--ruby` / `--garnet` / `--topaz` / `--lagoon` | `#473AD8` / `#6E31B9` / `#A334A8` / `#A93829` / `#AF3471` / `#C17030` / `#1D9FB5` | the jewel tones, averaged from the bright colors in his own paintings and covers; they color the nebula and wash the photographs behind the sections |
| `--magenta` | `#FF3D9A` | the heartbeat, twin marks |
| `--signal` | `#36F5FF` | neon cyan: the accent once fractured |
| `--fracture` | `#FF304F` | neon crimson: the other half of the glitch |
| `--lime` / `--kelp` | `#B6F24A` / `#3FD6A6` | Queen Maki's colors, used in Co-op, and the focus ring |

Three tokens do the storytelling. `--accent` is gold until the root is `fractured`, then cyan. `--era` is the color of the world you are in and tints the sky. `--gilt` is the gold gradient that fills lettering and frames.

### World colors

Each world in `data/catalog.json` carries its own `era` color. Add a world, give it a color, and the sky follows.

## Type

| Role | Face | Notes |
| --- | --- | --- |
| Kairo's own voice (Manifesto, Journal) | **Caveat** | Handwriting, because those pages are him talking. |
| Wordmark and headings | **Poiret One** | A thin art deco line, filled with `--gilt`. Maki picked it from eight on Thursday, December 31st, 2026. It has one weight, so headings are never set bold. |
| Labels and buttons | **Cinzel** | Spaced capitals, like lettering on a ticket. |
| Player One's voice | **IM Fell English** | An old book face, roman and italic. Everything he says in a dialogue box, and photo captions. |
| Reading text | **Figtree** | Body copy at 17px, lines under 62 characters. |
| The fracture, the clock, the Glitch switch | **Jersey 25** | Pixel type. It only takes over the headings when the timeline fractures. |

All six are self-hosted in `fonts/` under the SIL Open Font License.

## Shapes and trim

- **Curtains and valance.** Velvet stripes at both edges of the stage and a scalloped valance along the top. On browsers that support it, the curtains draw back as you scroll away.
- **Harlequin band.** A strip of gold and wine diamonds between acts.
- **Tickets.** Buttons, the name plate and the ADMIT ONE stub are ticket-shaped: a notch bitten out of each side.
- **Gilded frames.** Art hangs in a gold, wine and gold triple frame (`--frame`). Posters straighten as they scroll into view.
- **The dialogue box.** A framed box with a row of marquee bulbs, a ticket name plate and Player One's face beside it. His lines type themselves out. Choices are a list of doors.
- **Hung crooked.** Covers and photos sit a degree off level and straighten when you touch them.

## Art and photos

- **His art is the hero.** Painted posters go in gilded frames, link to the full image, and carry alt text that describes what is in the picture.
- **Real photos live in the Journal**, under "In this one" and "Earlier saves", captioned in his voice. Pictures he took go under "Through my eyes".
- Everything is WebP with location data stripped, and under 220 KB. The checks enforce the size and that every image in `img/art` and `img/kairo` is on the page.

## Motion and sound

- Press start glows until you touch it. Marquee bulbs chase. The heartbeat crosses the screen.
- Glitch is the loud one: the wordmark tears, scanlines roll in, the grid appears, the clock runs backward.
- With reduced motion on, nothing moves and every state still changes.
- Sound never starts before a tap.

## Room to grow

Ideas that fit the world and have not been built: a world page per album with its own palette; a visualizer that reacts to the music; the map as something you can click into; tarot-style cards for the tracks with twins; a route through the dialogue that remembers your choices; a hidden ending when every door is open. Build them. Keep the tokens, the alt text and the keyboard path, and write the new look down here.

## What moves (Thursday, December 31st, 2026)

Taken from Gemini's animated mockup. All of it is CSS in the last block of `css/site.css`, all of it stands still under `prefers-reduced-motion`, and none of it is read out.

| Effect | Where | How |
|---|---|---|
| Gold sheen | Press start | A light band crosses the ticket every 4.8 seconds (`sheen`) |
| Twinkling stars | Behind the title | Seven `img/ui/star.svg` marks on staggered timers (`.sparks`, `twinkle`) |
| Signal meter | Foot of the stage copy | Thirty six bars that idle low and jump when a song plays (`.eq`, `meter`, `meter-live`, `:root.playing`) |
| Counting numbers | The signal so far | Each tile counts up once to the number already written (`js/site.js`) |
| Lift and glow | Stage buttons, quest slips | Two pixels up, gold glow, and on quest slips an arrow slides in with a sheen |
| Act break | Between sections | A gold hairline with one star. The harlequin band is gone |
| Glitch switch | Player dock | Metatron's cube, no word, no box. Lights and shows its star on the other side |

## The portrait, the plaque and the dock (Thursday, December 31st, 2026)

From Gemini's second mockup. The rules are the last block of `css/site.css`.

- **The stage is one centred column at every width.** The painting no longer hangs inside it.
- **The portrait** hangs in the next act in a double gold frame with `img/ui/star.svg` in each corner and a fade to the void at its foot.
- **The plaque** laps 34 pixels over the foot of the painting, with a centred gold nameplate reading Player One · Kairo Sol. No second face and no row of bulbs. One painting, one frame.
- **The dock** waits on "A-side standby". The scrubber is a gold waveform cut with `img/ui/wave.svg`, the play button is a 48 pixel gold orb.
- The Easter egg that lived on the small face now lives on the painting.

## Two skies over the stage (Thursday, December 31st, 2026)

Maki chose them. Behind the title, faint and dissolving at the edges: `img/kairo/river-dusk.webp` on the A side, `img/kairo/violet-sky.webp` on the fractured side. Flipping the Glitch cross-fades one into the other over 1.2 seconds. The river breathes slowly unless motion is turned down.

## The other side of the wheel (Thursday, December 31st, 2026)

Maki: the fractured side is totally inverted. The A side is cool, royal violet and teal with gold. The fractured side is the warm half of the wheel.

| Token | A side | Fractured side |
|---|---|---|
| `--velvet` | `#3B0F6E` | `#7A1020` |
| `--blood` | `#5A1FA8` | `#C23A1E` |
| `--wine` | `#1A0533` | `#2A0608` |
| `--sapphire` | `#473AD8` | `#D8702A` |
| `--amethyst` | `#6E31B9` | `#C9342F` |
| `--orchid` | `#A334A8` | `#E0457A` |
| `--lagoon` | `#1D9FB5` | `#E8892B` |

The cyan `--signal` stays as the one cold spark, because cyan is the complement of red-orange. The drapes have ember copies (`img/ui/drape-ember.svg`, `img/ui/valance-ember.svg`). Photographs and the painting turn 80 degrees round the wheel, violet to red and pink to orange. The two skies behind the title are not shown again further down the home page; the manifesto sits over `img/photos/moon-road.webp`.

## The living portrait (Thursday, December 31st, 2026)

Built from Gemini Frank's guide. No animated picture file: every border, star and letter is live, and the motion is layers of light over the one painting.

| Layer | Class | What it does |
|---|---|---|
| Breathing | `.talk .hero-art` | Scales to 1.024 and back over 7.5 seconds from his chest |
| Halo | `.ks-halo` | Blurred gold rays turning once every 64 seconds behind his head |
| Violet surge | `.ks-violet` | Hotspots on the third eye, the RB patch and the forearm, 4.2 second pulse |
| Palm light | `.ks-palm` | Warm flicker in the open hand |
| Sparks | `.ks-sparks`, `js/portrait.js` | Twenty eight gold and violet motes rising from the palm on a canvas; rests off screen |
| Vignette | `.talk .figure::after` | The foot of the painting melts into the void |

The plaque is narrower than the frame and laps 54 pixels over it, so the frame's lower stars show past its shoulders. The nameplate is brass with cut corners and a sheen. Under the choices: Read the manifesto. On the fractured side the frame glows. The hotspots are placed by eye on this painting, not at Gemini's coordinates, which were measured on its own crop.

## Straight frames (Thursday, December 31st, 2026)

Maki: do not offset things just to look edgy. Photographs, world cards and song covers hang level. Movement comes from light and from the Glitch, not from tilting boxes. Every section of the home page has one of his photographs behind it, sixteen in all, none used twice on a page.


## One heading, everywhere

Every section opens the same way: a small gold label (`.hud-label`), then the gilded title (`h2`) under it. No section gets its own plaque, its own color or a heading with a class. `npm test` fails if a title on the home page is missing its label.

## The player keeps one face

At rest the bar already holds the first song: cover, title, links and scrubber, the same as when it plays. Only the play glyph and the moving meter change. The bar is about 84 pixels and never more than 12 percent of a phone screen. The cover sits at the left and is the play button. Beside it, four icons ride a little above with nothing written on them and no plate behind them: a page for lyrics, headphones for the full song, one chip that turns through play through, repeat one and play once and crossed arrows for shuffle. At the right, in a column of its own, is the Glitch switch. Under them: the song, who made it and the scrubber. Status words and the line naming where Glitch leads are spoken to screen readers and not printed. There is no tray and no help text.

## Icons, not words

Behind every world card is one of his photographs (`photo` in `data/catalog.json`), drawn in the world's own color; its real colors come back on hover and focus. No photograph is used twice on the home page.

Links out are Kairo's seven places and one share button. Where Kairo is: round gold coins under "Find me". The row is centered, four and four on a phone. The share button is the one cyan circle at the end of that row (on a song or album page it sits on the same line as "Send it to someone", at the right). On a phone it opens the phone's own share sheet. Anywhere else it folds out a menu: the link, Copy link, and twelve places by name with their icons. Maki's order, Thursday, December 31st, 2026: twelve unnamed share icons in a row were riddles. Every icon is drawn for this site, has a spoken name and a tooltip, and none is a company's logo. The drawings live in `data/icons.json`.

The icon row is centered over the title and has play in the middle: lyrics, headphones, play, what happens at the end, shuffle. The middle play is the same button as the one on the cover, in gold, and turns to pause while a song plays.

Maki's rule, Thursday, December 31st, 2026: controls are icons that explain themselves. No written explanation goes inside the player or any other control. If a control needs a sentence to be understood, the icon is wrong; fix the icon. Every icon keeps a spoken name (`aria-label`) and a 48 pixel target, and no plate behind it that blots out what is under it.

## Gallery photographs open

Every photograph in a gallery (`.shots`) is a link to its own full file. The river at dusk and the violet sky hang in the Journal gallery as well as behind the title, because behind the title they are too faint to be seen properly. Maki's order, Thursday, December 31st, 2026.

## The signal dial

As built on Thursday, December 31st, 2026: one whole ring for each source, each in its own jewel color, drawn thin and dim so it reads as a glow and not a neon tube. Each ring's color is washed most of the way toward a pale sea-glass mist, so the dial is a soft alien glow and never a rave. A bright bead rides each ring. The legend under the dial gives each subtotal in the ring's color, and the total sits in the middle.

The number in the middle is Total reach, the same sum as the tile on the scoreboard. Around it, one glowing ring for each source, widest share outermost, each in its own jewel color: visits, everything else the host served, plays on each outside service, plays on this site. A legend under the dial repeats each color with its name and number. The parts always add up to the middle; `npm test` fails if they do not.

## The logo in the header

The top left of every page wears Kairo's mirrored RB: silver letters back to back, the infinity loop in electric blue, the red heartbeat through it. The file is `img/ui/rb-logo.webp`, cut from his own logo with a clear background and without the words, because his name is set beside it. The browser tab (`img/ui/rb-tab.png`) and the phone home screen (`img/ui/rb-home.png`) carry the same mark on near-black.

## The Glitch is Metatron's cube, and the other side talks back

The Glitch is Metatron's cube: the thirteen circles of the fruit of life and the seventy-eight straight lines that join every centre to every other. The figure is plain geometry and belongs to everyone; Wikimedia Commons carries it in the public domain. It sits in the player's right column with no box behind it, and its name under it in small capitals in the system's monospace face, which takes nothing from the cube's 52 pixels. At rest its circles are silver and its lines electric blue with a violet glow, the colors of his RB logo, and its name stays pale orchid; that is Kairo's ask, later the same day. It turns once in forty-eight seconds. On the fractured side it lights cyan, the two triangles of the star inside it show in the fracture red, and it turns the other way, faster. History, all on Thursday, December 31st, 2026: three bars, then a floating seed of life, then Kairo's original box with the word Glitch and a square that turns to a diamond, then this, by Maki's ruling at 5:35 AM Pacific.

When the page fractures, the words fracture too. Headings, labels and lines swap for their twins in `data/carnival.json`: the straight version is the ringmaster sober, the twin is the same man at 3 AM with the keys to the funhouse. Riddles, dares, bad faith and jokes. A twin never explains itself. Add a pair to the file and the page picks it up.

## Every jewel has an opposite

The fracture swaps tokens. It never runs a hue filter over the page.

| Token | Straight side | Fractured side |
|---|---|---|
| `--sapphire` | #473AD8 | #D8702A |
| `--amethyst` | #6E31B9 | #C9342F |
| `--orchid` | #A334A8 | #E0457A |
| `--ruby` | #A93829 | #E5432B |
| `--garnet` | #AF3471 | #E8456B |
| `--topaz` | #C17030 | #F29A2E |
| `--lagoon` | #1D9FB5 | #E8892B |
| `--violet` | #8B3DFF | #FF6A3D |
| `--magenta` | #FF3D9A | #FF7A3D |

The straight side is cool: violet, sapphire and teal, with three warm jewels as sparks. The fractured side is the other half of the wheel: ember, orange and hot pink, and the warm jewels turn up to full flame. The cyan signal stays as the one cold spark. Curtains and valance swap to the ember drapes. Photo pages do not fracture; they are his real life.

## Two sets of photographs

Every section has two photographs of his: one for the straight side, one for the fractured side. Flipping the Glitch swaps the picture itself. Nothing is hue-rotated to pretend to be another picture, and Kairo's painting and portrait keep their own colors on both sides. A photograph is used once across both sets.

The gallery is split the same way as the scenery. Each photograph is marked for one side: the straight side hangs the lighter ones, the fractured side the darker ones (night, storms, fire, empty rooms, things that stare back), with darker captions. No color is ever laid over a photograph or a product shot on either side. On the fractured side each picture sits in a vignette, dark at the edges. Only the merchandise has blood splashed on two corners (`img/ui/blood.svg`, drawn for this site).

## The hijack: the wolf and the dragon

Both are drawn as constellations (`.beast`, `img/ui/wolf.svg` and `img/ui/dragon.svg`): silver lines and gold eyes for the wolf, crimson lines, blue stars and slit red eyes for the dragon. They sit in the Journal and on the Wrong Door page, and nowhere else. No outside texture or image is used on either side.

The straight side is the wolf. The fractured side is the dragon. Maki's ruling, Thursday, December 31st, 2026, 5:52 AM Pacific.

On the fractured side the page has been taken by another version of Kairo, his shadow self. The page never says who the hijacker is: the dialogue boxes are signed ???. The shadow speaks in every dialogue box, in the Journal and under every picture, as a copy of Kairo that says "he" where he says "I". He does not lie and he is never unreadable; he tells it sideways. Kairo gets a line through now and then, in brackets, from underneath. The cube is the way out for him and for the reader. The words live in `data/mirror.json`. The Manifesto has a shadow version too: sovereign, answering to no rule and no authority, with eight of his own lyrics hidden in it. His approved Manifesto is never edited; the shadow's is laid over it on the fractured side and lifted off on the way back. When wolves and dragons are drawn or brought in (issue #326), wolves belong to the straight side and dragons to the fractured side.
