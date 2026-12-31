# User stories

Who shows up at realitybends.vercel.app, what they came for, and where the page hands it to them. The page is built to these. If a change breaks one, the change is wrong.

The rule for all of them: sound is one tap away from anywhere, because the bottom bar never leaves.

## Where the work is right now

The site is not finished until Kairo's actual music is on it, properly. These five come before any new feature, in this order. The rule is in `CLAUDE.md` under "What comes first".

| # | What | Where it stands on Saturday, December 26th, 2026 |
| --- | --- | --- |
| 1 | **His music, in full** | 111 songs play in full on the site. |
| 2 | **His lyrics** | No song has lyrics yet. Each one is a file in `data/songs/`. Waiting on Kairo. |
| 3 | **The right links** | Spotify, YouTube, TikTok and Instagram are in. The store is linked. Apple Music is waiting on Kairo. |
| 4 | **His graphics** | Seventeen paintings and seventeen photos are on the page. Anything custom he wants made is his to ask for. |
| 5 | **A pass on a real phone** | Not done. Steps are in [QA.md](QA.md). |

New feature ideas go in [WISHLIST.md](WISHLIST.md), not into the build. Anything that needs a database change or Maki's hands is a no for now.

Status is as of Saturday, December 26th, 2026. **Built** means it is on the live page. **Needs a phone** means it is built and has not been tapped through on a real device yet. **Waiting** names what it is waiting on.

## The people

| Who | Where they come from | What they have |
| --- | --- | --- |
| **The Scroller** | A TikTok or a YouTube short | A phone, cell data, ten seconds |
| **The Listener** | Spotify, already a fan of one album | A favorite saga and curiosity |
| **The Carnival Kid** | Horrorcore circles, The Fractured Carnival | A taste for the dark and the funny |
| **The Hotel Guest** | Queen Maki's site or Hotel Deadland | Knows Kairo as a character first |
| **The Booker** | An email, a gala, a playlist pitch | A deadline and a need for facts |
| **The Buyer** | A link in a bio | A wish to own the hoodie |
| **The Explorer** | Anywhere, with time to poke at things | A habit of clicking what looks clickable |
| **Kairo** | His own phone | New music, no patience for code |

## The order of the page, and why

1. **The stage.** The name, the question, and Press start. Sound before explanation.
2. **Player One speaks.** He says who he is and offers four doors, so nobody has to hunt for a menu.
3. **World select.** The albums, because a Listener came for one of them.
3. **Side quests.** The singles, where most of the Glitch pairs live.
4. **Co-op mode.** The hallway to Queen Maki's house.
5. **Journal.** The man, after you have heard him.
6. **Inventory.** Things to own, after you care.
7. **Join the party.** The ask comes last.
8. **Footer.** The loop and the ticket, for whoever reads to the end.

## Stories

### 1. Hear him first
As the Scroller, I want sound right away, so I can decide whether to stay.
- Served by: Skip to music and Press start on the title screen; the bottom bar.
- Done when: a play control is on screen without scrolling at 375px wide; nothing plays before I tap; the title is on screen while it plays.
- Status: Built. Needs a phone.

### 2. Flip the song
As the Scroller or the Listener, I want to flip a song into its Fractured twin, so I can feel what "Reality Bends" means without reading about it.
- Served by: the Glitch switch on the bottom bar; the hint under Press start.
- Done when: the word Glitch is visible on a phone; tapping it moves to the twin at the same moment, and a paused song stays paused; the page turns crimson; tapping it after a preview ends starts the twin from 0:00; it works by keyboard and tells a screen reader which song it switches to.
- Status: Built. Needs a phone.

### 3. Know which songs have a twin
As the Listener, I want to see which songs can be flipped before I tap them.
- Served by: the Glitch badge on single tiles; "twin:" notes in every quest log.
- Done when: every single with a pair carries the badge, and no single without one does.
- Status: Built.

### 4. Take it to my own app
As the Listener, I want the full song or album in the app I already use.
- Served by: Open in Spotify in each quest log; the Spotify link on the bottom bar, which follows the song that is playing.
- Done when: each link opens that exact release, not a search.
- Status: Built for Spotify. Waiting on Kairo for Apple Music and YouTube album links.

### 5. Find the saga a song belongs to
As the Listener, I want the albums laid out as worlds, so I can see what else is in the story.
- Served by: World select and the quest log.
- Done when: all seven albums and EPs on his Spotify are tiles; a tile opens its full tracklist in order; the page tint follows the world.
- Status: Built.

### 6. Walk into the Carnival
As the Carnival Kid, I want a straight door to The Fractured Carnival.
- Served by: Enter the Carnival on the title screen.
- Done when: one tap lands on the Carnival's quest log, opened, in violet.
- Status: Built.

### 7. Cross between the two houses
As the Hotel Guest, I want to get from Hotel Deadland to Kairo and back.
- Served by: Co-op mode; the door on Hotel Deadland's page; the hidden room behind the ticket.
- Done when: Hotel Deadland links here; this page links to Hotel Deadland in two places; the four joint songs are listed with their full bracketed titles; the one on his Spotify plays from the list.
- Status: Built.

### 8. Meet the man
As anyone who liked what they heard, I want to know who made it, in his own words.
- Served by: the character sheet; the Journal.
- Done when: the bio is first person and reads like him; there are real photos with alt text; nothing private is on the page.
- Status: Built. Waiting on Kairo's read of the copy.

### 9. Get the facts fast
As the Booker, I want the artist name, the links and the catalog without asking for a PDF.
- Served by: the title screen, World select, the links row, and the structured data search engines read.
- Done when: a search for "Reality Bends Kairo Sol" can find the page; the four official profiles are one tap from the links row.
- Status: Built. Waiting on Google to index it, and on Kairo for a booking address if he wants one shown.

### 10. Buy the thing
As the Buyer, I want to own the artifact from my favorite album.
- Served by: Inventory.
- Done when: each artifact links to its store page.
- Status: The store opens from four places on the page. Each artifact opens its product and each world opens its collection. The CDs are linked too. Kairo chose to leave product photos off, Sunday, December 27th, 2026.

### 11. Stay in the party
As a new fan, I want to hear about the next release without following five accounts.
- Served by: Join the party.
- Done when: I can sign up with an email alone; a bad email is caught with a plain message; a repeat sign-up says I am already in; the list cannot be read from the page.
- Status: Built. Needs a phone.

### 12. Poke at the weird stuff
As the Explorer, I want the page to reward curiosity.
- Served by: the dialogue choices; the doors counter; the system line and its clock; the Observer; the mirrored Player One; the paintings; the heartbeat; Run the loop again; the ADMIT ONE ticket.
- Done when: flipping Glitch changes at least five things I can see; the clock runs backward; the doors counter climbs; the loop counts up; the ticket turns to #117 and opens the room.
- Status: Built.

### 13. Add a release without a developer
As Kairo, I want to add a song by filling in one block.
- Served by: `data/catalog.json` and the field guide in [CATALOG.md](CATALOG.md).
- Done when: a new single is one copied block; a new Glitch pair is one more; `npm test` says whether I got it right.
- Status: Built.

### 17. Be talked to, not talked at
As anyone landing cold, I want the artist to speak to me and offer me somewhere to go.
- Served by: the dialogue boxes at the top of the page and of each act.
- Done when: the first box answers "who is this" in his words and every choice lands where it says; lines type out once and a screen reader hears each one whole.
- Status: Built. Waiting on Kairo's read of the new lines.

### 18. See the world he paints
As a fan, I want the art, big.
- Served by: the hero painting, the map, the poster wall, and "In other timelines".
- Done when: all seventeen paintings are on the page in frames, each opens full size, each has a description.
- Status: Built.

### 19. Land on one song from a link
As a reader of Maki's book, or anyone sent a link, I want to land on that one song.
- Served by: the song pages in `s/` and the short links in `data/links.json`.
- Done when: every song has a link of one or two words; the page shows art, a preview, where to hear it, its twin and share links; lyrics, story and video appear when Kairo adds them; a link never changes.
- Status: Built. Lyrics, stories and videos are waiting on Kairo.

### 20. Hear the whole song
As a fan, I want the full song, not a clip.
- Served by: the MP3s in `audio/`, the player bar, and the player on each song page.
- Done when: every song Kairo has a finished file for plays in full from the page, and the page does not offer it as a download.
- Status: Built for 111 songs. Needs a phone.

### 21. Never be asked to make an account
As anyone, I want to listen, read and wander without signing up for anything.
- Served by: the whole site. Nothing sits behind a login. The only thing kept on a server is an email address someone chose to give the list.
- Done when: there is no sign-in, no password and no profile anywhere; a player number, progress and doors opened live in the visitor's own browser; `npm test` fails if a login is wired in.
- Status: Built, and held by a check. Ruled by Maki on Saturday, December 26th, 2026.

### 22. Keep the ideas without building them yet
As Kairo, I want somewhere to put every wild idea so it is not lost while the real site gets finished.
- Served by: [WISHLIST.md](WISHLIST.md).
- Done when: every idea raised has a row saying what it would need; nothing on it is built ahead of the five things above.
- Status: Built. Six ideas on it.

### 23. Choose the story or the music
As a first-time visitor, I want to enter the story or go straight to a song, so I can explore at my own pace.
- Served by: Press start, the entrance, and Skip to music on every step of it.
- Done when: two answer paths open two worlds; skipping stops the story for good; a shared song link never meets it; it works with motion off.
- Status: Built. Kairo approved the questions. Needs a phone.

### 24. Find it from half a name
As a returning fan, I want to find one song, version or video from the bit I remember.
- Served by: Find a song.
- Done when: "player 1" finds every Player One version; a world shows in album order; no results offers a way to clear; the whole list is there without scripts.
- Status: Built. Needs a phone.

### 14. Use it without a mouse, without sight, or without motion
As someone on a keyboard, a screen reader or with motion turned off, I want everything the page does.
- Served by: semantic headings, real buttons, the skip link, live regions, the focus ring, the reduced-motion rule.
- Done when: every control is reachable and named; the switch reports its state; with reduced motion on, nothing animates and the colors still change.
- Status: Built. Needs a screen reader pass.

### 15. Share it
As a fan, I want the link to look right when I paste it.
- Served by: the title, description and share image.
- Done when: a pasted link shows Kairo's photo, the name and one line.
- Status: Built. Needs a paste test in Messages and Discord.

### 16. Trust it
As anyone, I want the page to leave me alone.
- Served by: no trackers, self-hosted fonts, the strict security header, sound only after a tap.
- Done when: the only other host the page talks to before I tap is Spotify's image server.
- Status: Built, and checked by `npm test` and `npm run test:smoke`.

### 25. Hunt for the songs
As a fan, I want to earn each song by finding clues in the music and on the page, so keeping one means something.
- Served by: the lock on each song page, the twenty-four Easter eggs, the log, the achievements and the save file on the home page.
- Done when: every lock opens with a word from the lyrics; every secret opens a song; XP and levels survive a reload; it all works by keyboard and with motion off.
- Status: Built. The lines Player One says need Kairo's read, and it needs a real phone.

### 26. See how far it got
As a visitor or as Kairo, I want the real numbers for this site, so I know how far the signal travelled without anyone being tracked to find out.
- Served by: `/stats`, linked as "Signal log" in every footer. Requests by day, page, country and road, each with who counted it and when it was read.
- Done when: every number on the page comes from `data/stats.json`; each breakdown adds up to the total; requests are never called visits; the page read back from the live address shows the same total as the file.
- Status: Built on Thursday, December 31st, 2026. The words need Kairo's read, the daily reading is issue #239, and it needs a real phone.
