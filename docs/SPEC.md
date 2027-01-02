# Reality Bends: site specification

What the site is, how it behaves and how we know it is done. This describes the site as built. When the page changes, this changes in the same pull request.

## 1. The job of the site

Get a stranger from "who is this" to "I am hearing him" in one tap, and from there to the idea that makes the catalog different: every song has a twin from the timeline that went wrong. The site does not explain that. It hands you a switch.

Second job: be the one address Kairo owns, findable by search, that lists the whole catalog the way he hears it.

## 2. Audience

The Scroller, the Listener, the Carnival Kid, the Hotel Guest, the Booker, the Buyer, and Kairo himself. They are described, with what each needs, in [USER-STORIES.md](USER-STORIES.md).

## What comes first

Before any new feature: his music in full, his lyrics, the right links, his graphics, and a pass on a real phone. Ideas for later go in [WISHLIST.md](WISHLIST.md). There are no accounts and no visitor data beyond the email list; anything like a player number lives in the browser.

## 3. The idea: a carnival at the edge of the multiverse

Kairo is Player One inside his own music, and his horrorcore album is a haunted carnival, so the site is a tent pitched in a violet cosmos, lit in gold, with Player One at the flap talking to you. The look is taken from his own poster art. The form is taken from visual novels: a character speaks in a dialogue box and you choose where to go. When you hit Glitch, the velvet and gold give way to the neon arcade behind the tent wall.

What was studied before building, and what each one taught, is in [DESIGN-NOTES.md](DESIGN-NOTES.md): Doja Cat's playable album site, Andrew Huang's bands of color, the visual novel The Freak Circus, and Maki's own sites.

This section describes the site today. It is meant to be built on. See "Room to grow" in the [brand kit](../BRAND-KIT.md).

## 4. Page structure

One scroll. A level meter is fixed in the bottom left corner of every page, above the player on the home page: level, XP and how far to the next level. A tap on it opens the achievements. Kairo's call, December 28th, 2026, and again on December 31st after it had moved to the header: it stays in that corner, small, on every page.

| Section | What it does |
| --- | --- |
| **The stage** | Curtains, valance, the gilded wordmark, the A-side question, Press start, the system line, and Player One painted in the spotlight. |
| **Player One speaks** | The first dialogue box: who he is, then four choices that lead to the music, the doors, the Carnival and the Journal. |
| **World select** | Covers hung like posters. Each is a link to its album's own page: every song, the story, Spotify, Apple Music, its shelf in the store and its merch. |
| **Signal reach** | The visit count, drawn as how far the signal has travelled past real places in space. One visit is one light-year. Hidden until the count answers. |
| **The hunt** | The visitor's save file: level, XP, clues, the Easter egg log, achievements and the songs they have opened. |
| **The map** | The painted RB Multiverse map, one poster for The First Reality, art for Singularity, Reality Breaks and The Observer, the Guardian of the Cosmic Eye, Cosmic Eye Encounter (Player One and Queen Maki, up with her okay), and three paintings of the worlds. No picture shows twice. |
| **Side quests** | The singles in a sideways strip. Singles with a twin carry a Glitch mark. |
| **Manifesto** | The Infinite Within the Infinite, Kairo's full manifesto. Manifesto in the top menu of every page leads straight to it. His call, December 30th, 2026. |
| **Co-op mode** | Reality Bends & Maki: the Elephant in the Mainframe cover, the joint songs, the poster wall, three photos, the door to Hotel Deadland. Her colors. |
| **Journal** | The wolf in the stars (the dragon on the Fractured side), the bio, the character sheet, Player One in other timelines (six paintings), in this one (nine photos), and four pictures he took (Through my eyes). |
| **The Road So Far** | Its own page, `/timeline`: his years and every album as stops on a spiral, then the same stops as a list. Written by `npm run pages` from `data/timeline.json` and the catalog. |
| **The House of Mirrors** | Its own page, `/mirrors`: a drag mirror between Kairo and Player One, a map where every album song is a light and every theme lights its worlds, every song facing its twin, and the character sheet as counts. Written by `npm run pages` from `data/themes.json` and the catalog, with no library. The map is a picture to a screen reader, and the same themes and songs sit under it as a list. |
| **Inventory** | Three merch artifacts and the door to the store. |
| **Join the party** | Email sign-up, right after the stage and the counts, within two screens on a phone. The official links stay near the foot of the page. |
| **Every song** | A fold-out list linking each song to its own page, grouped by album, so no page is an orphan. |
| **Heartbeat and footer** | An ECG line, Continue?, Run the loop again, and the ADMIT ONE ticket. |
| **Now playing bar** | Fixed to the bottom on every screen: cover, play, title, seek, time, Glitch, Spotify. |

### Song pages and short links

Every song has a page at a short link off the main address, for example `/false-reality`, so the book and anyone else can point at one song. A page carries the cover in a frame, the title and credit, the full song (or a preview if we have no file), a Glitch button to each other version right under the player (it works like the home page: the same player carries on from the same moment and the page changes around it; without JavaScript it is a plain link), the lyrics in a scrolling box under that, the video (loaded on tap), behind the music, where to hear it, share links, and the songs before and after it on the album. Pages for B-sides are drawn in the Fractured look. The pages are plain HTML written by `scripts/pages.mjs` from the catalog, `data/links.json` and `data/songs/`, so each has its own title, description and share card for search engines and link previews. `vercel.json` sends `/anything` to `/s/anything`; real files win first. The links and their rules are in [LINKS.md](LINKS.md).

### Album pages

An album with a `bio` in `data/catalog.json` gets a page at `/album/` and its id, written by `npm run pages`. It needs a `released` date too. The page holds the cover, the tagline, the bio, one player and every song as a ticket. `js/album.js` starts each song when the one before it ends, counts a song heard to the end for the hunt, and never plays before a tap. The player sticks to the top so it stays clear of the level meter. The address starts with `/album/` because some albums share a name with a song, and the song has the short link. Each album can have its own scene: the curtains and the Ticket 17 painting belong to the Carnival.

### Photo pages

`/photography`, `/wildlife`, `/fishing`, `/work`, `/off-the-map`, `/pets` and `/kairo-and-maki` are written by `npm run pages` from `data/galleries.json`. Each has a spot on the home page with a line from Player One and a button. A page can also carry an `about` list in that file: short sections under the photos, each with a title, a description and, if it leads somewhere, one link. A `story` list is the same thing above the photos; `/work` has one. `/photography`, `/wildlife`, `/work` and `/off-the-map` are sorted: their `sections` list names each section, every photo carries the `section` it belongs to, and the page writes a row of links that jump to each one. To add a photo: put the WebP in `img/photos/`, `img/fishing/`, `img/work/`, `img/quests/` or `img/pets/` (800 wide if tall, 1200 if wide, no location data, under 220 KB), add a block to `data/galleries.json`, and run `npm run pages`. Those folders are for the photo pages, so a photo there does not have to be on the home page. Leave out other people (on `/fishing` too: photos of Kairo, or of Kairo with family who said yes, never of somebody else alone), house numbers, plates and papers. On `/work`, no customers, coworkers or addresses either. A photo on `/photography` or `/wildlife` can carry a `place`, city and state only, shown under its caption; the other photo pages never do, and the picture files themselves carry no location.

## 5. The player

- **Press start** opens the entrance: a short boot, a transmission from Player One and one question that leads to one of three worlds. It asks for nothing. The only thing it saves is a random six-digit player number, kept in the visitor's browser. If any part of it does not load, Press start plays music instead.
- **Skip to music** is beside Press start and on every step of the entrance. It stops the story and plays Parallax. Until a tap, nothing has loaded any audio.
- **The arrows of the game** (`js/game-pad.js`): a tap is one step and is never lost, a held thumb walks, the newest thumb leads, a thumb may slide between arrows, and the gaps between them count as the nearest one. Nothing that appears during play sits above the pad, so it never moves under a thumb.
- **Sing along** (Kairo, January 1st, 2027): the line being sung lights up wherever a song plays. `js/sing.js` does it for all three players, and the words come from the song's own page, so they are written once. On the home page the lit line sits above the bar between the level meter and the magnifying glass; a tap on it or on the lyrics icon opens the sheet over the bar. A 30-second preview has no light, because it starts in the middle of the song.
- **The magnifying glass** floats at the bottom right of every page, across from the level meter. It opens one dialog (`js/way.js`) over one of his photographs: the search on top, and under it the map, with every album, every page and the sign-up, and where you are now. Typing puts the map away. Escape, the close button, a tap outside the panel or a link within the page shuts it. The search (`js/find.js`) covers titles, other spellings, worlds, versions, videos, pages and every line of every lyric sheet. `npm run pages` writes what it reads (`data/find.json`, `data/lines.json`), and the lyrics are only fetched once somebody types. On the home page a result plays in the bar; elsewhere it opens the song's page.
- A song page shows the merch that matches it, under Where to hear it: its own things first, then its album's, then the CD. The list is `data/merch.json`. Only things live in the store go in it, and only when the name or the art is that song's or that album's. A single with nothing of its own shows no merch.
- While a song plays, its cover drifts behind the bar, blurred. With motion off it holds still. A song with a music video (`songs` in `data/videos.json`) also shows a round video button above the magnifying glass; one tap plays it in the Transmission Room.
- A video stops the song. On a song page, playing the song puts the video away.
- Any single's tile or a song in the search loads into the bar and plays. A song from an album carries on through the rest of that album in order.
- **Glitch** is enabled only when the loaded song has a twin: a track marked `twin` in the catalog where both halves have a full file, or a pair in `pairs`. The bar names the other side before you tap. Tapping it loads the twin and keeps your place; a playing song keeps playing and a paused one stays paused. A song with several versions opens a list to pick from. If the song had ended or was within a second and a half of ending, or the twin is shorter than your place in the song, the twin starts from 0:00.
- **Fractured mode** is on when the loaded song is the B-side of a pair, is on an album that is one, or is marked `"fractured": true`. It is decided by the catalog and never by the words in a title, because The Fractured Carnival and Fractured Destinies are A-sides.
- Songs play in full from the MP3s in `audio/`, and the site does not offer them as downloads: no button, no download choice in the song page's player, and no file address in the structured data. That is Kairo's call, made on Monday, December 28th, 2026. It replaces his call of December 27th to let anyone download them. The one way to a download button is the hunt, below. A file a browser can play can still be saved by someone who knows how. A song with no file plays Spotify's 30-second preview.
- The song files carry a title, artist, album and track number, and nothing else.
- If a song fails to load or start, the bar says so, play tries again, and the Spotify link shows on every screen size.

### The hunt

Kairo asked for it on Monday, December 28th, 2026: each song is unlocked on its own, with clues in the lyrics, the pictures and the rest of the page, and experience for every find.

- **Locks.** Every song page has a lock (`data/locks.json`). The clue is a lyric with one word missing. It comes from the same song, from its twin, or from a numbered track on another album. After three misses it gives the first letter and the length. The right word puts a download button on that page, for that song only.
- **Easter eggs.** Forty (`data/secrets.json`): twenty-one to touch or do, like the number on the ticket or dragging the mirror on `/mirrors` all the way to the paint; twelve words to type under Say a word, each found somewhere on the site; and the seven pieces of Page 17. Each opens one song without its lock. A hidden picture dims for a moment now and then; with motion off it does not. The save file lists the clues still open and keeps a log of what was found, in order. Everything works by keyboard.
- **XP.** Song 100, secret 50, a full song heard to the end 25, a world opened 10, an achievement 50, and 25 for a thing done in the game. Seventeen levels, each named after a song.
- **Page 17.** A page torn into seven pieces. Each piece is stuck to the cover on one of the Page 17 songs until it is tapped. `/page-17` shows ??? for a missing piece and its words for a found one, and closes up into one page when all seven are in. With motion off nothing changes, because nothing moves.
- **Achievements.** Twenty-five, in `BADGES` in `js/hunt.js`: for songs heard to the end, Easter eggs found, songs opened, a whole album, both sides of a pair, and eight for the game. Once earned, one is never taken back. They have their own page, `/achievements`, in the menu at the top of every page. Each says ??? until it is earned; then it says what was done and which song it opened. Every one but the last opens a song that no Easter egg opens.
- **The game.** `/game`, Every Version of Me (Kairo, January 1st, 2027: his own art, a handheld game, different realities, bosses, other versions of himself, and a question to work out). The Loop has nine doors, one per album, open in any order. Each reality has three memories (real lyric lines), two other selves and a boss who will not fight until all three memories are read. Fights are three frequencies in a circle, and a boss at half life turns the circle around. A beaten self walks with you and helps once a fight. The last door asks what the game was about, and the last fight is won by listening. Then it loops, harder. Queen Maki can walk along as Player Two, with Switch to trade places and turns in every fight. Under three of the albums there is one more level, found through the floor once the boss is beaten: Page 17, The First Fracture and The Original Sin(g)nal. Page 17, on a later loop, opens a second ending against the Programmer, who turns the circle around every other move (Kairo, January 1st, 2027: the secret boss, Page 17, the second player, a different ending and a Game Boy Advance look). The screen is 240 by 160. With motion off it holds still. The save is `rb-game` in the visitor's own browser.
- **The sagas in the game** (Kairo, January 1st, 2027: bring the new sagas in, and nothing that is not on his page yet). Five, in `sagas` in `data/game.json`: Resonance, Parallax, Nightmare Chapter I, Four Realities Chapter I and Counterfeit Chapter I. The saga's name hangs over the room when you walk in, The sagas under the controls keeps count, and beating everything in one closes it for good, loops included. A new chapter goes in when its album is on the site, and the tests refuse a name or a song that is not.
- **The score** (`scoreAfter` in `js/game-rules.js`, the board in `js/game-board.js`): a memory is 100, another self 250, a boss 1,000 plus up to 1,000 for the life left, a saga 2,000, the ending 10,000, the Programmer 20,000, and a loss takes 500. Every loop is worth half again as much. Stray fights pay nothing. A face is 576 hex digits, one for each dot, in the sixteen colors of `data/board.json`.
- **Tickets, pockets and the Start menu** (`js/game-bag.js`, `data/game-items.json`): a stray fight pays 2 tickets, another self 10, a boss 40, half again as much on every loop. Pockets hold ten things; what is worn takes no space, one in the hand, one on the face, one on the chain. Stub buys back at half price and never sells a second of anything to wear. The Coat Check holds any number. A save line is `RB1-` and the save in base64; everything in it is checked against the game before it is used.
- **Getting around the game** (Kairo, January 1st, 2027: "the pets arent showing when you first log in and its hard to navigate"): the screen is 240 by 208, so all of The Loop fits; a tap on the room walks there; whatever is right beside you has its name on it; whoever walks with you starts on a tile of their own. Pictures in `img/game/` are asked for again every time, and `ART` in `js/game-draw.js` goes up with `items.webp?` in `css/site.css` whenever one changes.
- **Skills, fishing and the bench** (`js/game-skill.js`): seven skills, level `1 + sqrt(practice / 12)`, never past 17. A level in a frequency is 3 percent more from that move, in Heartbeat 3 percent more life back, in Memory 3 percent more XP. A fish runs, rests or shakes, and each has one right answer; the line holds three wrong ones, one more for every five levels and one more with the Seventeen Hook. A stray fight leaves 1 shard, another self 2, a boss 4, of whatever it was about to do. Something rare falls out 1 time in 24, 10 or 4.
- **What the game gives back** (Kairo, January 1st, 2027: "let's run all 5"). A boss beaten opens his song for download on its own page, earns XP, and counts toward achievements; the game tells `js/hunt.js`, which keeps the one save file for the whole site. One pet can walk along, and each does one thing in a fight: Miko heals, Bella tells what is coming, Emiko bites, Nyx trips the other one, and Azura gets Player One back up once. None of them fights the last fight. The mirror in The Loop holds seven shirts from the store, drawn from the real products, one for each boss that wears it; once a shirt fits, it still fits after the loop. At an ending, `js/game-card.js` draws a picture to save or send, in the visitor's own browser. Notices sit under the words and never over the buttons.
- **The save** is `rb-hunt` in the visitor's own browser. There is no account and nothing is sent anywhere.
- **It is a game, not a security system.** The words are stored as fingerprints so the files do not spoil them, but the lyrics are public and so are the song files. Someone who knows how can go around it.
- The code is `js/hunt.js`. If it does not load, the music, the words and the rest of the page still work.

### What Fractured mode changes

| Thing | A-side | Fractured |
| --- | --- | --- |
| Accent | gold | neon cyan over ember red, orange and hot pink |
| Headings and labels | engraved serif | pixel type |
| Wordmark | gilded | torn into colored slices |
| Curtains, valance, diamonds | purple velvet and gold | ember velvet |
| Stage floor | spotlight | a neon grid driving away |
| Player One, hero and dialogue face | as painted | mirrored and hue-shifted |
| Character sheet | Player 1, class Player One | Player 1, mirrored; class Parallel Self |
| Dialogue name tag | Player One | Parallel Self |
| System line | Timeline 1221-A, The Observer is online | Timeline 1221-B, You are The Observed |
| Clock | forward from 12:21:00 | backward |
| Scanlines | off | rolling |
| Heartbeat | magenta, 2.6 seconds | cyan, 1.15 seconds |
| Bottom bar label | Now playing | Fractured |

## 6. The surreal layer

Each piece is taken from the music, and each one is small.

- **The system line.** A terminal readout under the title: signal, timeline, clock, loop count, Observer status. It is hidden from screen readers because it is atmosphere and it ticks.
- **The clock.** Starts at 12:21:00, his number. Forward on the A-side, backward when fractured. (The Timeline Remembers.)
- **The Observer.** Online until you fracture the timeline, and then you are the one being observed. (The Observer, The Observed.)
- **The mirror.** The portrait flips and the class reads Parallel Self. (Parallel Self, Ghost Heart.)
- **The grid.** A neon floor that only exists once the timeline fractures. (Event Horizon, Beyond the Grid.)
- **The doors.** Every world you open is counted, and the count is remembered in your browser.
- **The dialogue box.** Player One types his lines to you and offers you doors.
- **The heartbeat.** One ECG line before the footer, faster when fractured. (The Second Heartbeat.)
- **The loop.** "Run the loop again" counts the loop and asks "Again?" on the same button. The second press counts again and goes to the top. (The Loop.)
- **The ticket.** ADMIT ONE: #017 becomes #117 and opens a hidden room with stairs to Hotel Deadland. (Admit One: Eternity.)

## 7. Design system

Tokens, type, shapes and trim are in [BRAND-KIT.md](../BRAND-KIT.md). The short version: a violet-black night, gold gilding, purple velvet, and two neon colors held back for the fracture; Poiret One for headings, IM Fell English for Player One's voice, Figtree for reading, Jersey 25 for the glitch.

## 8. Content and data

- `data/catalog.json` is the single source for releases, covers, previews, world colors and Glitch pairs. Its shape and the steps to add a release are in [CATALOG.md](CATALOG.md).
- Every word on the page is in [COPY.md](COPY.md).
- Photos are Kairo's own, 640px WebP, location metadata stripped.

## 9. Performance budget

- Today: no build, no framework, no library. One HTML file, one stylesheet, a home page script with a few small modules, a few JSON files, six font files. That is a description, not a limit.
- No image over 220 KB. The check suite enforces it.
- Nothing from another host on first load except Spotify cover images, which are lazy below the title screen. Audio loads only after a tap.
- The first screen works with JavaScript off: title, bio line, portrait and a Spotify link.

## 10. Accessibility

- One `<h1>`, a heading per section, a skip link.
- Every control is a real button or link, reachable by keyboard, with a gold focus ring.
- Single tiles report pressed state. World tiles are links. Glitch is a switch that reports checked, and its name says which song it will switch to.
- The sign-up message is a live region. The system line and the heartbeat are hidden from assistive tech.
- `prefers-reduced-motion` stops every animation; colors still change.
- Tap targets are 48px or larger; body text is 17px.
- Dialogue lines that type themselves are also present whole for screen readers.
- In forced-colors mode the gilded text falls back to plain text and the decorative trim is removed.

### Cross-platform

- Built phone first and checked at 390px and 1280px.
- Scroll-driven touches (curtains parting, posters straightening) sit behind `@supports` and `prefers-reduced-motion`; without them the page is the same, just still.
- Hover decoration is limited to devices that hover.

## 11. Privacy and security

- No analytics, no cookies, no tracking, no remote fonts.
- The visit count is one total. One sitting counts once, on whichever page somebody comes in, remembered only in that browser tab. Preview copies of the site never add to it.
- The security header allows scripts and styles from this site only, images from this site and Spotify's image host, audio from this site and Spotify's preview host, and one connection: the sign-up table.
- Browsers keep pictures and songs for a day and fonts for a year, so a repeat visit asks the host for much less. A changed picture or song gets a new file name, or visitors may see the old one for up to a day.
- The sign-up writes an email, an optional name and a source to `realitybends_email_list`. The public key can insert a row and cannot read, change or delete one. Emails must be unique.
- What the site says about Kairo is his to decide. The site stores nothing about a visitor.

## 12. Search and sharing

Indexable. Canonical address, meta description, share image, `MusicGroup` structured data with his official profiles, `robots.txt` and `sitemap.xml`.

## 13. Hosting

Vercel project `realitybends` on Maki's team, connected to this repository. `main` is production at https://realitybends.vercel.app. No custom domain yet ([#13](https://github.com/Glass-Finch/realitybends/issues/13)).

## 14. Out of scope for version 1

Payments, accounts, comments, a blog, an unsubscribe flow (no mail is sent from the site yet).

## 15. Done means

- `npm test` passes and `npm run test:smoke` passes against production.
- Every story in [USER-STORIES.md](USER-STORIES.md) meets its "done when".
- The manual pass in [QA.md](QA.md) has been walked on a real phone.
- Kairo has read the copy and said it sounds like him.
