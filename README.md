<!-- Hero -->
<p align="center">
  <img src="img/og.jpg" alt="Poster art for The First Reality: two hooded figures on either side of a shattering infinity symbol" width="640">
</p>

<h1 align="center">Reality Bends</h1>

<p align="center">
  <strong>Kairo Sol's front door: a carnival tent at the edge of the multiverse, with Player One at the flap.</strong><br>
  Press start. Open a door. Hit Glitch and watch the gold go out.
</p>

<p align="center">
  <a href="https://realitybends.vercel.app"><img alt="Live site" src="https://img.shields.io/badge/live-realitybends.vercel.app-36f5ff?style=flat-square"></a>
  <img alt="Build step" src="https://img.shields.io/badge/build_step-zero-b6f24a?style=flat-square">
  <img alt="Trackers" src="https://img.shields.io/badge/trackers-also_zero-ff304f?style=flat-square">
  <img alt="Checks" src="https://img.shields.io/badge/checks-every_one_can_fail-f5be61?style=flat-square">
  <img alt="License" src="https://img.shields.io/badge/code-MIT-ad50ff?style=flat-square">
</p>

<p align="center"><img src="docs/screens/desktop-straight.webp" alt="The straight side on a computer: purple velvet curtains, the name Reality Bends in gold over a river at dusk, and a gold Press start button." width="100%"></p>
<p align="center"><em>The straight side: the wolf.</em></p>

<p align="center"><img src="docs/screens/desktop-fractured.webp" alt="The fractured side of the same screen: red curtains, the name in split cyan and red pixels, and a button that says Pull the lever." width="100%"></p>
<p align="center"><em>The fractured side, one tap later: the dragon.</em></p>

---

Most musician websites are a press kit wearing a trench coat: a giant photo, a paragraph in the third person, and a row of logos begging you to leave. Kairo writes concept albums where every song has an evil twin, so his site got a stage with velvet curtains, a dialogue box where Player One talks to you and offers you doors, his paintings in gilded frames, and a switch on the bottom bar that flips the song you are hearing into its Fractured version and lets the neon through the tent wall. If the site explained that to you in a paragraph, it would have failed. It makes you do it instead.

It is live at **[realitybends.vercel.app](https://realitybends.vercel.app)**. The repo is wired to Vercel, so every merge to `main` goes out by itself and gets read back, as [CLAUDE.md](CLAUDE.md) says. There is nothing to build. It is plain pages, one stylesheet, a handful of small scripts, a catalog, and folders of pictures.


## Who this is for

- **Somebody who just scrolled past a TikTok** and has ten seconds and a phone. They get sound in one tap.
- **A listener who already loves one album** and wants to know what else is in the universe. The world select is the map.
- **A Carnival kid** who came for the horrorcore. There is a door straight to The Fractured Carnival on the title screen.
- **A guest from Hotel Deadland** who met Kairo as a character first and wants to hear the real man. The Co-op panel is the hallway between the two houses.
- **A booker or a playlist editor** who needs the name, the links and the catalog without a PDF.
- **Kairo**, on his own phone, with a new song and no patience for code. A release is one block of JSON.

All fifty-seven stories, with where the page serves each and how we know it worked, are in **[docs/USER-STORIES.md](docs/USER-STORIES.md)**.

**How the work gets done here.** The open issues are the to-do list. Kairo's Claude reads them at the start of every session and works them right away, oldest first, before anything new. When an issue needs something only Kairo has (a file, a screenshot, a ruling, a look on his phone) it asks him, in plain words, and writes down what he said. Nothing is left half done and nothing is pushed down the road. Every change is a pull request that closes an issue, with a title that swears. The rules are in [CLAUDE.md](CLAUDE.md).

## What is actually in this repo

| Thing | What it is |
| --- | --- |
| `index.html` | The whole page. The stage, the sign-up, Player One's dialogue, world select, the map, side quests, Co-op, journal, inventory, and a ticket in the footer that is hiding something. |
| `css/site.css` | One stylesheet. Every color, face and frame is a token at the top. The page fractures by flipping one class. |
| `js/site.js` | The home page script: the player and its Glitch switch, the album cards, the ticket, the sign-up. |
| `js/signal.js` | The visit count and how far the signal got, and the one public database key. Used by every page. |
| `js/plays.js` | Play counts. A song counts once thirty seconds of the full file have been heard, once a sitting. Fills in the count on every song page, every row and the stats page. The database keeps one number per song. |
| `js/tally.js` | The site's total at the foot of every page: the same sum as the top of `/stats`, with the day it was read. |
| `js/share.js` | The one share button: the phone's own share sheet where there is one, otherwise a menu with Copy link and plain links to twelve places by name. |
| `js/shared.js`, `js/dialogue.js` | What every script shares (title matching, making an element), and the typing in the dialogue box. |
| `js/portrait.js` | The sparks rising from Player One's open hand, on a canvas over the painting. Rests off screen, never runs under reduced motion. |
| `js/hunt.js`, `js/song.js` | The locks, Easter eggs, achievements and level meter, and the small script on every page that is not the home page. |
| `js/stats.js`, `data/stats.json` | The signal log at `/stats`: what the host counted, by day, page, country and road. The file holds every number and the page holds none. Requests, not people, and nothing about a visitor. |
| `scripts/plays.mjs` | `npm run plays`: reads how many times his music got played on YouTube, Mureka and Suno and writes it into `data/stats.json`. |
| `data/carnival.json` | The fractured side's own words: each straight heading, label and line paired with its madhouse twin. The Glitch swaps them on the home page. A line with no twin stays as it is. |
| `data/mirror.json` | The fractured side's version of his own words: every dialogue line, Journal paragraph and photo caption paired with what his shadow says in his place. Read by `js/site.js`. Waiting for Kairo's read |
| `data/icons.json` | The drawn icons: seven for where Kairo is, the share button, and the copy and twelve named places in its menu. Read by `scripts/pages.mjs`. None is a company's logo |
| `data/site.json`, `scripts/store.mjs` | The store's address, the site's own address, Kairo's links and Maki's links, in one file. `npm run pages` writes the store address into every data file and page, so a move to a new store is one line. |
| `js/styles.js` | One stylesheet object for rules written at run time, such as the color of the world that is playing. |
| `img/ui/rb-logo.webp` | His mirrored RB logo, at the top left of every page. |
| `img/ui/rb-tab.png`, `img/ui/rb-home.png` | The tab icon, and the one a phone shows when somebody saves the site to the home screen. On every page. |
| `data/themes.json`, `js/mirrors.js` | The themes Kairo named and the worlds each one runs through, and what moves in [The House of Mirrors](https://realitybends.vercel.app/mirrors). |
| `js/game.js`, `js/game-rules.js`, `js/game-draw.js`, `js/game-card.js`, `data/game.json` | [Every Version of Me](https://realitybends.vercel.app/game), the game. The rules are on their own so the tests can play them, and the drawing is on its own too, and so is the card at the end; every word and map is in the data file. |
| `img/game/` | The pixel art for the game, cut from his own covers and paintings: a battle scene for every other self, a sheet of ground, walls and things for every reality, and the little people. |
| `data/timeline.json` | His own stops on [The Road So Far](https://realitybends.vercel.app/timeline). The albums come from the catalog. |
| `js/way.js`, `js/find.js` | The magnifying glass on every page: the dialog with the map in it, and the search it loads the first time it opens. |
| `js/entrance.js` | The story behind Press start, loaded when it can be (its words are in `data/entrance.json`). The page works without it. |
| `data/catalog.json` | Every release, checked against Kairo's Spotify, Apple Music and Suno: 9 worlds, 45 singles, real covers, real 30-second previews, and the list of A-side and Fractured pairs the Glitch switch runs on. |
| `img/art/` | His paintings and posters, in gilded frames on the page. |
| `img/kairo/` | Photos from his real camera roll, resized, with the location metadata stripped, captioned like save points. |
| `fonts/` | Five families, hosted here. Nobody gets pinged when the page loads. |
| `vercel.json` | The security headers. Scripts and styles from this site only. |
| `scripts/lengths.mjs`, `data/lengths.json` | How long every song is. Run `npm run lengths`, then `npm run pages`, after adding or swapping a song file. It needs `ffprobe`. |
| `img/covers/` | Covers for the singles that are not on Spotify |
| `scripts/thumbs.py`, `img/thumb/` | Small copies of every cover and album photograph, which is what the home page shows. Run `python3 scripts/thumbs.py` after a new cover goes in the catalog. |
| `audio/` | The full songs, one MP3 each, named after each song's short link. They play on the site and are not offered as downloads. |
| `s/` | One page per song: art, the full song, lyrics, the story, the video, where to hear it, share links and its Fractured twin. Written by a script; do not edit by hand. |
| `album/`, `js/album.js` | A page per album, like `/album/fractured-carnival` and `/album/parallax`: its bio, the whole album in one player from first song to last, every song's page, its merch. An album gets one when it has a `bio` in the catalog. Written by a script; do not edit by hand. |
| `data/links.json` | Each song's short link, like `/false-reality`. Given once and never changed. The full list is in `docs/LINKS.md`. |
| `data/game-items.json` | Everything you can carry or wear in the game, and every word Stub and the Coat Check say. |
| `js/game-bag.js` | The rules for tickets, pockets, what is worn, and carrying a game to another phone. |
| `js/game-skill.js`, `js/game-work.js` | The seven skills, fishing, what fights leave behind, and the bench. |
| `js/game-shop.js`, `js/game-menu.js` | Stub's booth and the Coat Check, and the Start menu. |
| `js/game-board.js`, `data/board.json` | The scoreboard of the game: names, scores, and faces of 24 by 24 dots in sixteen colors. |
| `js/game-count.js` | Counts how much the game gets played, as numbers and nothing about who. |
| `js/game-pad.js` | The arrows of the game: which way a tap, a held thumb or a key is asking to go. |
| `js/sing.js`, `data/times.json`, `scripts/sing.py` | Sing along: the script that lights the line being sung, the second each line starts, and the tool that measures it. The top of the tool says how to run it after a song with words is added or its lines change. |
| `data/find.json`, `data/lines.json` | What the search can find, and the words to every song. `npm run pages` writes both. |
| `data/audio.json`, `data/entrance.json` | Which songs have a full file to play, and the lines the entrance boots with. |
| `data/locks.json`, `data/secrets.json` | The lock on every song page and the Easter eggs: clues, answers, what each one opens, and the words on the seven pieces of Page 17. |
| `data/merch.json` | What is live in the store, matched to a song or an album. |
| `data/galleries.json` | The words, captions and order of every photo page. |
| `data/videos.json` | The music videos on YouTube, by song. No lyric videos. |
| `data/video-notes.json` | Kairo's own YouTube description of each video, shown under the screen while it plays. His words, without the emojis and link lists. |
| `img/merch/` | One picture of each thing for sale, copied from the store and named after its product. The words for each are in `data/merch.json`. |
| `data/songs/` | Optional notes per song: lyrics, behind the music, video, credit. |
| `scripts/seo.mjs`, `scripts/pages.mjs` | Write everything above, plus the structured data and sitemap, from the catalog. Run `npm run pages` after any change to the catalog or the notes. |
| `scripts/check.mjs` (the tests) | The checks that run before every merge. No dependencies. Each one can fail. |
| `scripts/stories.mjs` | `npm run test:stories`: a browser walks every user story and opens every page, on a phone and on a computer, against a local copy. It never reaches the real database. Runs on every pull request. |
| `scripts/smoke.mjs` | The same idea pointed at the live site after a deploy. |
| `scripts/links.mjs` | Checks every Spotify link, cover and preview. Runs weekly and opens an issue if one dies. |
| `.claude/skills/issue-sweep/` | The skill that goes through every open issue every six hours: closes what is finished, folds what repeats, builds what can be built, and tells Kairo what is waiting on him. |
| `.claude/skills/stats-sync/` | The skill that says how the numbers are read from Vercel and the database and folded into `data/stats.json`. One file, one fold, one pull request. |
| `scripts/filth.mjs` | The filth rule. Says why a title or commit message is too boring to ship: no real curse word, under twelve words, or a bare changelog line. The reviewer and the checks both read it. |
| `scripts/gate.mjs`, `scripts/review.mjs` | The two enforcers. The review fails a pull request that closes no real issue, adds a page or script the README does not mention, or breaks a wall. The gate runs on every push to `main` and before every release: a commit that did not come from a merged pull request with an issue gets a red check, no release, and an issue opened about it. |
| `.github/` | The workflows, the issue forms, the pull request template and the labels. What each one does is in [docs/QA.md](docs/QA.md). |
| `docs/WISHLIST.md` | Feature ideas for later. The real site comes first: music, lyrics, links, graphics, a phone pass. |
| `docs/` | The handoff primer, the design notes, the spec, the user stories, the copy deck, the catalog, the QA plan, the credits the open questions, and the guide for getting his play counts in through Metricool. |
| `supabase/schema.sql` | The whole database: the sign-up list the public can add to and never read, the visit count, the plays by song, and the functions the page may call. [docs/BACKEND.md](docs/BACKEND.md) explains the keys and who holds what. |
| `robots.txt` / `sitemap.xml` | The welcome mat. This site wants to be found. |

## The family

| Project | What it does | Why it belongs here |
| --- | --- | --- |
| **[King Maki Lisk](https://github.com/makijurowski/KingMakiLisk)** | The hub. One page that links to everything and answers to nobody. | The front door of the house this room is in. Hotel Deadland lives there, and Player One is on its guest list. |
| **[Deception Pass](https://github.com/Glass-Finch/DeceptionPass)** | A locked vault that lives only on your own phone. | Same rule, hardest case: nothing sits between a person and what is theirs. |
| **[TransTrackr](https://github.com/Glass-Finch/transtrackr)** | A map of the state laws that decide whether trans people are safe where they stand. | Plain files, no tracking, honest about its own age. The same bones. |
| **[Starwoven](https://github.com/Glass-Finch/starwoven-site)** | Five AI oracles answer one question and a sixth weaves the answers together. | The Cerebral Magic wing, where Kairo is a partner. |
| **[Audio Queendom](https://github.com/Glass-Finch/fl-server-site)** | Watches a Spotify playlist and registers a domain for the newest track. | The other repo in the family that talks to Spotify, and the unhinged one. |
| **[The Frank Network](https://github.com/Glass-Finch/fl-domain-site)** | A device-aware network of live domains and a blog that writes itself. | Where the test and smoke-test habits in this repo were learned. |

## House rules for the words

- The name is **Kairo**, with a K. The check suite fails the build on the other spelling.
- First person, his voice. It swears. The copy lives in [docs/COPY.md](docs/COPY.md) and changes there first.
- Song and album titles are spelled the way Maki ruled, which is usually the way Spotify has them. The rulings are written down in [docs/CATALOG.md](docs/CATALOG.md).
- His Instagram is **realitybends1221**. `realitybendsover` is Maki's parody account and belongs on Maki's own site, not his.
- No em dashes, anywhere, including this file. The check suite fails on one.
- Nothing about how the music or art was made goes in public copy unless Kairo asks for it.
- Nothing about his private life goes on the site unless he gave it to us for the site.
- The joint songs are credited to **Reality Bends & Maki**.

## Where the decisions are written down

Every change rides a pull request that closes an issue, and the issue carries the acceptance criteria. What is still open is in [the issues](https://github.com/Glass-Finch/realitybends/issues). What we are waiting on, and from whom, is in [docs/OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md).

## Changing it

```bash
npm start        # serves the folder at localhost:8080, that is the whole dev server
npm test         # every check: words, page, catalog, player, headers. It prints the count.
npm run test:smoke   # the live site, after a deploy
```

Edit the file, run the checks, open a pull request that closes an issue, merge. Vercel ships it. There is no `node_modules` and nothing to install. To add a release, add one block to `data/catalog.json`; to give it a Fractured twin, add one entry to `pairs`. The field guide is in [docs/CATALOG.md](docs/CATALOG.md), and what to test by hand is in **[docs/QA.md](docs/QA.md)**.

Before you touch anything, read **[CONTRIBUTING.md](CONTRIBUTING.md)**, **[STYLE-GUIDE.md](STYLE-GUIDE.md)** (how the words are allowed to sound), **[CODE-STYLE.md](CODE-STYLE.md)** (how the code is allowed to look) and **[BRAND-KIT.md](BRAND-KIT.md)** (the paint).

## Why contribute

It is plain files on purpose, so any musician can read all of it, copy all of it and put their own name on the title screen. The most useful things right now: test the player on a real cheap phone, check a tracklist against the record, and find the thing a screen reader trips on. Small and correct beats clever and sprawling.

## The bigger picture

An artist's own page, at an address they control, that plays the music without an account, a tracker or a feed deciding who gets to hear it, is the smallest version of everything else in this family. The streaming apps rent him a shelf. This is the one room where the catalog is arranged the way he hears it: every song next to its twin.

## Licence

The code is **MIT**. The music, the cover art, the photos and the writing belong to Kairo Sol. The full songs are in `audio/` so the site can play them. None of it is licensed for reuse. Covers are served from Spotify. The fonts are under the SIL Open Font License; credits are in [docs/CREDITS.md](docs/CREDITS.md).

## Who makes this

**Kairo Sol** makes the music as Reality Bends, and inside it he is Player One. The words on the site are his.

We are **Maki Lisk** (King Maki Lisk; on GitHub, makijurowski), a software and data engineer who came up through Apprenti at Microsoft and went on to Northwestern Mutual, the showrunner of Hotel Deadland, and the Architect in the Co-op panel. We design and direct everything in this repository.

**Glass Finch Development Studios** is our studio: one founder, no investors, and the work of whole teams shipped by one person.  
It makes proof that God exists and a way in for everyone, websites built around one person at a time, games, and tools for people who are being watched, controlled or erased.  
Every line is open source and free, so anyone can read exactly what it does: [github.com/Glass-Finch](https://github.com/Glass-Finch).

**Cerebral Magic** is the company we founded in 2026, where Kairo is a partner: [CerebralMagic.co](https://cerebralmagic.co).
