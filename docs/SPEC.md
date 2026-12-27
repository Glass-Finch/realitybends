# Reality Bends: site specification

What the site is, how it behaves and how we know it is done. This describes the site as built. When the page changes, this changes in the same pull request.

## 1. The job of the site

Get a stranger from "who is this" to "I am hearing him" in one tap, and from there to the idea that makes the catalog different: every song has a twin from the timeline that went wrong. The site does not explain that. It hands you a switch.

Second job: be the one address Kairo owns, findable by search, that lists the whole catalog the way he hears it.

## 2. Audience

The Scroller, the Listener, the Carnival Kid, the Hotel Guest, the Booker, the Buyer, and Kairo himself. They are described, with what each needs, in [USER-STORIES.md](USER-STORIES.md).

## 3. The idea: Player One, the game

Kairo is Player One inside his own music, so the site is the game's menu. Dark neon arcade, cyberpunk horizon, and a streak of the surreal that comes straight from his track titles: an Observer who is watching you, a mirror that flips, a clock that runs backward, a loop you can run again.

Researched before building: Doja Cat's site was rebuilt as a playable pixel game of her album's planet, and her DojaCode video let visitors change the visuals by editing code; the sites that win awards for musicians let you explore the world of the songs instead of reading about it. The rule taken from that: the page continues the story the music tells, and you learn it by touching it.

## 4. Page structure

The page is one scroll. A level counter in the top bar counts the sections as you pass them.

| Level | Section | What it does |
| --- | --- | --- |
| 1 | **Title screen** | Wordmark, the A-side question, Press start, the system line, and the character sheet. A neon grid floor runs toward a striped sun. |
| 2 | **World select** | Five cover tiles. Picking one opens its quest log: tracklist with twins marked, Play preview, Open in Spotify. Two locked doors underneath. |
| 3 | **Side quests** | The 15 singles in a sideways strip. Tap to play. Singles with a twin carry a Glitch badge. |
| 4 | **Co-op mode** | Reality Bends and King Maki: the six joint songs, three photos, the door to Hotel Deadland. Her colors. |
| 5 | **Journal** | Behind Player One: the bio and five photos captioned as save points. |
| 6 | **Inventory** | Three merch artifacts as rarity slots. No store link yet. |
| 7 | **Join the party** | Email sign-up and the four official links. |
| | **Heartbeat and footer** | An ECG line, Continue?, Run the loop again, and the ADMIT ONE ticket. |
| | **Now playing bar** | Fixed to the bottom on every screen: cover, play, title, seek, time, Glitch, Spotify. |

## 5. The player

- **Press start** plays the first Glitch pair (Parallax). Until then nothing has loaded any audio.
- Any cover tile, Play preview button, or song button loads that release into the bar and plays it.
- **Glitch** is enabled only when the loaded song has a twin in `pairs`. Tapping it loads the twin, keeps your place in the song, and plays. If the preview had ended or was within a second and a half of ending, the twin starts from 0:00.
- **Fractured mode** is on when the loaded song is the B-side of a pair. It is decided by the `pairs` list and never by the words in a title, because The Fractured Carnival and Fractured Destinies are A-sides.
- Audio is Spotify's 30-second preview for each release until Kairo's full files are in the repo. The button says "Play preview" for that reason.
- If a preview fails to load, the bar says so and points at Spotify.

### What Fractured mode changes

| Thing | A-side | Fractured |
| --- | --- | --- |
| Accent color everywhere | cyan `--signal` | crimson `--fracture` |
| Wordmark | steady | shakes once, offset doubles |
| Grid floor | drives toward you | drives away, brighter |
| Portrait | as shot | mirrored, hue shifted |
| Character sheet | Player 1, class Player One | Player 1, mirrored; class Parallel Self |
| System line | Timeline 1221-A, The Observer is online | Timeline 1221-B, You are The Observed |
| Clock | forward from 12:21:00 | backward |
| Heartbeat | 2.4 seconds a beat | 1.1 seconds a beat |
| Bottom bar label | Now playing | Fractured |

## 6. The surreal layer

Each piece is taken from the music, and each one is small.

- **The system line.** A terminal readout under the title: signal, timeline, clock, loop count, Observer status. It is hidden from screen readers because it is atmosphere and it ticks.
- **The clock.** Starts at 12:21:00, his number. Forward on the A-side, backward when fractured. (The Timeline Remembers.)
- **The Observer.** Online until you fracture the timeline, and then you are the one being observed. (The Observer, The Observed.)
- **The mirror.** The portrait flips and the class reads Parallel Self. (Parallel Self, Ghost Heart.)
- **The grid and the sun.** A perspective floor and a striped sun on the horizon, tinted by the world you are in. (Event Horizon, Beyond the Grid.)
- **The heartbeat.** One ECG line before the footer, faster when fractured. (The Second Heartbeat.)
- **The loop.** "Run the loop again" sends you to the top and counts the loop. (The Loop.)
- **The ticket.** ADMIT ONE: #017 becomes #117 and opens a hidden room with stairs to Hotel Deadland. (Admit One: Eternity.)

## 7. Design system

Tokens, type and shapes are in [BRAND-KIT.md](../BRAND-KIT.md). The short version: `--void` background, `--signal` and `--fracture` as the two states of one accent, `--era` for the world you are in, Jersey 25 for anything that should look like a game, Figtree for anything you read, notched panels, hard button shadows, scanlines.

## 8. Content and data

- `data/catalog.json` is the single source for releases, covers, previews, world colors and Glitch pairs. Its shape and the steps to add a release are in [CATALOG.md](CATALOG.md).
- Every word on the page is in [COPY.md](COPY.md).
- Photos are Kairo's own, 640px WebP, location metadata stripped.

## 9. Performance budget

- No build, no framework, no library. One HTML file, one stylesheet, one script, one JSON file, two fonts.
- No image over 220 KB. The check suite enforces it.
- Nothing from another host on first load except Spotify cover images, which are lazy below the title screen. Audio loads only after a tap.
- The first screen works with JavaScript off: title, bio line, portrait and a Spotify link.

## 10. Accessibility

- One `<h1>`, a heading per section, a skip link.
- Every control is a real button or link, reachable by keyboard, with a gold focus ring.
- World tiles and single tiles report pressed state. Glitch is a switch that reports checked, and its name says which song it will switch to.
- The quest log and the sign-up message are live regions. The system line and the heartbeat are hidden from assistive tech.
- `prefers-reduced-motion` stops every animation; colors still change.
- Tap targets are 44px or larger; body text is 17px.

## 11. Privacy and security

- No analytics, no cookies, no tracking, no remote fonts.
- The security header allows scripts and styles from this site only, images from this site and Spotify's image host, audio from this site and Spotify's preview host, and one connection: the sign-up table.
- The sign-up writes an email, an optional name and a source to `realitybends_email_list`. The public key can insert a row and cannot read, change or delete one. Emails must be unique.
- Nothing about Kairo beyond his name, his music and the bio he approved. His former name, birth details, home town, health and relationships are not on the site or in this repository.

## 12. Search and sharing

Indexable. Canonical address, meta description, share image, `MusicGroup` structured data with his four official profiles, `robots.txt` and `sitemap.xml`.

## 13. Hosting

Vercel project `realitybends` on Maki's team, connected to this repository. `main` is production at https://realitybends.vercel.app. No custom domain yet ([#13](https://github.com/Glass-Finch/realitybends/issues/13)).

## 14. Out of scope for version 1

Payments, accounts, comments, a blog, an unsubscribe flow (no mail is sent from the site yet), lyrics, and video embeds until Kairo sends the list.

## 15. Done means

- `npm test` passes and `npm run test:smoke` passes against production.
- Every story in [USER-STORIES.md](USER-STORIES.md) meets its "done when".
- The manual pass in [QA.md](QA.md) has been walked on a real phone.
- Kairo has read the copy and said it sounds like him.
