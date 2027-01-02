# User stories

Who shows up at realitybends.vercel.app, what they came for, and where the page hands it to them. The page is built to these. If a change breaks one, the change is wrong. Every story has a test in `scripts/stories.mjs`, and a browser walks them all on every pull request.

The rule for all of them: sound is one tap away from anywhere, because the bottom bar never leaves.

## Where the work is right now

The site is not finished until Kairo's actual music is on it, properly. These five come before any new feature, in this order. The rule is in `CLAUDE.md` under "What comes first".

| # | What | Where it stands on Thursday, December 31st, 2026 |
| --- | --- | --- |
| 1 | **His music, in full** | 144 songs play in full on the site. |
| 2 | **His lyrics** | 144 songs have a words file in `data/songs/`. Nineteen Fractured sheets match their A-sides word for word and several have transcript typos; Kairo rules on those in issue #254. |
| 3 | **The right links** | Spotify, Apple Music, YouTube, TikTok and Instagram are in, and the store is linked. The store's address still looks like a burner (issue #253). |
| 4 | **His graphics** | His paintings and his photos, across the photo pages. The tab icon and the home screen icon are his mirrored RB logo. Anything custom he wants made is his to ask for. |
| 5 | **A pass on a real phone** | Not done. Steps are in [QA.md](QA.md). |

New feature ideas go in [WISHLIST.md](WISHLIST.md), not into the build. Anything that needs a database change or Maki's hands is a no until she says yes; she has said yes once, to the one-number visit count.

Everything still open is an open issue. A story below that an open finding touches says so in its status, and loses the line when the finding is closed.

Status is as of Thursday, December 31st, 2026. **Built** means it is on the live page. **Needs a phone** means it is built and has not been tapped through on a real device yet. **Waiting** names what it is waiting on.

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
2. **Join the party.** The sign-up, within two screens on a phone, because hardly anybody reaches the foot of a long page. Moved up on December 31st, 2026.
3. **Player One speaks.** He says who he is and offers four doors, so nobody has to hunt for a menu.
4. **World select.** The albums, because a Listener came for one of them.
5. **Side quests.** The singles, where most of the Glitch pairs live.
6. **Co-op mode.** The hallway to Queen Maki's house.
7. **Journal.** The man, after you have heard him.
8. **Inventory.** Things to own, after you care.
9. **Footer.** The loop and the ticket, for whoever reads to the end.

## Stories

### 1. Hear him first
As the Scroller, I want sound right away, so I can decide whether to stay.
- Served by: Skip to music and Press start on the title screen; the bottom bar.
- Done when: a play control is on screen without scrolling at 375px wide; nothing plays before I tap; the title is on screen while it plays.
- Status: Built. Needs a phone.

### 2. Flip the song
As the Scroller or the Listener, I want to flip a song into its Fractured twin, so I can feel what "Reality Bends" means without reading about it.
- Served by: the Glitch switch on the bottom bar; the hint under Press start.
- Done when: Metatron's cube is on screen in the player on a phone; tapping it moves to the twin at the same moment, and a paused song stays paused; an album keeps to the side I chose when the next song starts; the page turns crimson; tapping it after a preview ends starts the twin from 0:00; it works by keyboard and tells a screen reader which song it switches to.
- Status: Built. Needs a phone. The sky follows the song now; that was fixed.

### 3. Know which songs have a twin
As the Listener, I want to see which songs can be flipped before I tap them.
- Served by: the Glitch badge on single tiles; the Glitch button on every song page that has a twin.
- Done when: every single with a pair carries the badge, and no single without one does.
- Status: Built.

### 4. Take it to my own app
As the Listener, I want the full song or album in the app I already use.
- Served by: Spotify and Apple Music on each album page; the Spotify link on the bottom bar, which follows the song that is playing.
- Done when: each link opens that exact release, not a search.
- Status: Built for Spotify and Apple Music. A single with no file and no preview no longer reaches the player; that was fixed.

### 5. Find the saga a song belongs to
As the Listener, I want the albums laid out as worlds, so I can see what else is in the story.
- Served by: World select and the album pages.
- Done when: every album and EP of his is a tile; a tile opens its album's page with every song in order, its length, and an icon that opens its lyrics; the page tint follows the world.
- Status: Built.

### 6. Walk into the Carnival
As the Carnival Kid, I want a straight door to The Fractured Carnival.
- Served by: Enter the Carnival on the title screen.
- Done when: one tap lands on the Carnival's own page, in violet.
- Status: Built.

### 7. Cross between the two houses
As the Hotel Guest, I want to get from Hotel Deadland to Kairo and back.
- Served by: Co-op mode; the door on Hotel Deadland's page; the hidden room behind the ticket.
- Done when: Hotel Deadland links here; this page links to Hotel Deadland in two places; the joint songs are listed with their full bracketed titles; every one plays from the list.
- Status: Built.

### 8. Meet the man
As anyone who liked what they heard, I want to know who made it, in his own words.
- Served by: the character sheet; the Journal.
- Done when: the bio is first person and reads like him; there are real photos with alt text; nothing private is on the page.
- Status: Built. Waiting on Kairo's read of the copy. The length of the home page is issue #250.

### 9. Get the facts fast
As the Booker, I want the artist name, the links and the catalog without asking for a PDF.
- Served by: the title screen, World select, the links row, and the structured data search engines read.
- Done when: a search for "Reality Bends Kairo Sol" can find the page; the four official profiles are one tap from the links row.
- Status: Built. Waiting on Google to index it, and on Kairo for a booking address if he wants one shown.

### 10. Buy the thing
As the Buyer, I want to own the artifact from my favorite album.
- Served by: Inventory.
- Done when: each artifact links to its store page.
- Status: The store opens from four places on the page. Each artifact opens its product and each world opens its collection. The CDs are linked too. Every one shows its picture: Kairo said yes to them on Thursday, December 31st, 2026, after leaving them off on Sunday, December 27th.

### 11. Stay in the party
As a new fan, I want to hear about the next release without following five accounts.
- Served by: Join the party.
- Done when: I can sign up with an email alone; a bad email is caught with a plain message; a repeat sign-up says I am already in; the list cannot be read from the page.
- Status: Built. Kairo joined from his own phone on Thursday, December 31st, 2026, was told he was in, and the count went up by one.

### 12. Poke at the weird stuff
As the Explorer, I want the page to reward curiosity.
- Served by: the dialogue choices; the doors counter; the system line and its clock; the Observer; the mirrored Player One; the paintings; the heartbeat; Run the loop again; the ADMIT ONE ticket.
- Done when: flipping Glitch changes at least five things I can see; the clock runs backward; the doors counter climbs; the loop counts up, and its second press is on the same button as its first; the ticket turns to #117 and opens the room.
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
- Done when: every painting in `img/art/` is on the page in a frame, each opens full size, each has a description.
- Status: Built.

### 19. Land on one song from a link
As a reader of Maki's book, or anyone sent a link, I want to land on that one song.
- Served by: the song pages in `s/` and the short links in `data/links.json`.
- Done when: every song has a link of one or two words; the page shows art, a preview, where to hear it, its twin and share links; lyrics, story and video appear when Kairo adds them; a link never changes.
- Status: Built, with words on 144 songs and videos on twenty-one. Stories are waiting on Kairo. Glitch on a song page fetches one song and waits for it; that was fixed.

### 20. Hear the whole song
As a fan, I want the full song, not a clip.
- Served by: the MP3s in `audio/`, the player bar, and the player on each song page.
- Done when: every song Kairo has a finished file for plays in full from the page, and the page does not offer it as a download.
- Status: Built for 144 songs. Needs a phone.

### 21. Never be asked to make an account
As anyone, I want to listen, read and wander without signing up for anything.
- Served by: the whole site. Nothing sits behind a login. The only thing kept on a server is an email address someone chose to give the list.
- Done when: there is no sign-in, no password and no profile anywhere; a player number, progress and doors opened live in the visitor's own browser; `npm test` fails if a login is wired in.
- Status: Built, and held by a check. Ruled by Maki on Saturday, December 26th, 2026.

### 22. Keep the ideas without building them yet
As Kairo, I want somewhere to put every wild idea so it is not lost while the real site gets finished.
- Served by: [WISHLIST.md](WISHLIST.md).
- Done when: every idea raised has a row saying what it would need; nothing on it is built ahead of the five things above.
- Status: Built. Fourteen ideas on it.

### 23. Choose the story or the music
As a first-time visitor, I want to enter the story or go straight to a song, so I can explore at my own pace.
- Served by: Press start, the entrance, and Skip to music on every step of it.
- Done when: two answer paths open two worlds; skipping stops the story for good; a shared song link never meets it; it works with motion off.
- Status: Built. Kairo approved the questions. Needs a phone.

### 24. Find it from half a name
As a returning fan, I want to find one song, version or video from the bit I remember.
- Served by: the magnifying glass on every page (`js/way.js`, `js/find.js`).
- Done when: "player 1" finds every Player One version; one line of the words finds the song; a world shows in album order; no results offers a way to clear; the whole list is there without scripts.
- Status: Built. Needs a phone.

### 14. Use it without a mouse, without sight, or without motion
As someone on a keyboard, a screen reader or with motion turned off, I want everything the page does.
- Served by: semantic headings, real buttons, the skip link, live regions, the focus ring, the reduced-motion rule.
- Done when: every control is reachable and named; the switch reports its state; with reduced motion on, nothing animates and the colors still change.
- Status: Built. Needs a screen reader pass. Open finding: #251.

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
- Served by: the lock on each song page, the forty Easter eggs, Page 17, the log, the achievements and the save file on the home page.
- Done when: every lock opens with a word from the lyrics; every secret opens a song; XP and levels survive a reload; it all works by keyboard and with motion off.
- Status: Built. The lines Player One says need Kairo's read, and it needs a real phone. Start over clears the points and found pictures stop being buttons; both were fixed.

### 26. See how far it got
As a visitor or as Kairo, I want the real numbers for this site, so I know how far the signal travelled without anyone being tracked to find out.
- Served by: `/stats`, linked as "Signal log" in every footer. Requests by day, page, country and road, each with who counted it and when it was read.
- Done when: every number on the page comes from `data/stats.json`; each breakdown adds up to the total; requests are never called visits; the page read back from the live address shows the same total as the file.
- Status: Built on Thursday, December 31st, 2026. Every counter is folded into one number at the top. The words need Kairo's read, the daily reading is issue #239, and it needs a real phone.

### 27. Count the party every day
As Kairo, I want to know each morning how many people joined and how far the signal got, so I am not guessing and I am not asking Maki.
- Served by: the sign-up count for each day in `data/stats.json`, shown on `/stats` as "Joined the party", and the daily digest.
- Done when: sign-ups are counted by day as numbers only, with no address or name anywhere; the digest arrives once a day from the same file the page draws from.
- Status: The count is on `/stats`, and each day's row in Day by day says how many joined that day, read live. The daily reading is issue #239 and the digest is issue #231, which is waiting on Maki for where to send it.

### 28. Know which road brought them
As Kairo, I want to see which link, which of my socials and which of Maki's pages sent somebody, and whether they flipped the player or tapped out to Spotify, so I know what is working.
- Served by: nothing yet beyond the websites my host's log names on `/stats`.
- Done when: links I hand out carry a tag; roads in, player flips and taps out are counted; all of it shows on `/stats` under the same folded number.
- Status: Waiting on Maki in issue #236 for how it is kept: counts only, or a row for each visit like her own site.

### 29. See the visit count on the page
As a visitor, I want to see how far the signal has travelled, counted honestly, so the number means something.
- Served by: the one-number visit count on Maki's database, and the signal section of the home page.
- Done when: the home page shows the real count; one sitting counts once; the count is added into the folded number on `/stats`.
- Status: Live. The count leads the home page and `/stats`.

### 30. Change the site without breaking the house
As Kairo, as his Claude, or as anybody Maki sends, I want the rules to be the same for everyone and held by the machine, so nobody's change slips in sideways.
- Served by: `CLAUDE.md`, the Automatic review on every pull request, and the gate that runs on every push to `main` and before every release.
- Done when: a change with no real issue, a clean title, a new page the README does not mention, or a push that skipped the pull request is stopped or flagged without a person having to notice.
- Status: Built on Thursday, December 31st, 2026, and held by checks. Branch protection, which would refuse the push outright, is Maki's switch (issue #240).

### 31. Trust that the numbers were not made up
As anybody reading `/stats` or the digest, I want every number to say who counted it and when, so I can tell a fresh number from a stale one.
- Served by: `data/stats.json`, which carries the counter and the time of the reading, the `stats-sync` skill that rewrites it, and `js/tally.js`, which puts the total and the day it was read at the foot of every page.
- Done when: no number is typed into a page; each breakdown adds up to its total; a number that could not be read is left out and named.
- Status: Built, and held by checks.

### 32. Find my way from anywhere
As a visitor halfway down the page, I want one place that shows me everything there is and where I am, so I am not scrolling to find out.
- Served by: the map under the search, in the same dialog, from the magnifying glass or Find in the menu on every page.
- Done when: a hub opens from every page by touch and by keyboard, names where I am, reaches every world, side page, the stats, the achievements and the sign-up in one tap, and the sign-up sits within the first two screens.
- Status: Built, and held by checks. Kairo chose the map, Thursday, December 31st, 2026. Needs a phone.

### 33. Know a link by its picture
As a visitor, I want the links to his music and his socials to have a picture beside the word, so I find the one I use at a glance.
- Served by: seven words in a row under the sign-up form.
- Done when: each link has an icon drawn for this site, in both looks, with the word still beside it and the tap target still full size.
- Status: Not built. Issue #269.

### 34. Hear it from him
As a fan, I want to read what each album means to Kairo, what fed it, and his own story in his own words, so I know the person behind Player One.
- Served by: the bio and the manifesto on the home page, and a tagline on each world.
- Done when: every world carries its meaning and its influences as he told them, and his story is on the site in the first person.
- Status: Waiting on Kairo. Issue #270 holds the questions his Claude asks him.

### 35. Walk his road
As a fan, I want to see his years laid out as a figure I can move through, with his photographs where a year has one, so the work and the music read as one life.
- Served by: the list of jobs on `/work`.
- Done when: a timeline drawn from `data/timeline.json` works by touch and keyboard, reads as a list to a screen reader, and holds still with motion off.
- Status: Built as `/timeline` (story 47). The years are his to correct.

### 36. See how it all connects
As a fan, I want a map of the themes, the twins facing each other and the character sheet as real stats, so I can see the shape of the whole multiverse.
- Served by: The House of Mirrors at `/mirrors`, linked from the Journal and the map.
- Done when: the map of the themes, the house of mirrors and the character sheet are drawn from the data files, light, and work without a mouse.
- Status: Live. The themes are Kairo's, one list of worlds each. Songs that belong to a theme their world does not are his to add, in `data/themes.json`.

### 37. See the count wherever I am
As a visitor, I want the site's totals at the bottom of every page, so I do not have to go looking for them.
- Served by: the "Signal log" link in every footer.
- Done when: every footer shows the folded total and when it was read, drawn from `data/stats.json`.
- Status: Not built. Issue #271.

### 38. See what I am buying
As a fan, I want to see the design before I tap through to the store.
- Served by: three tiles with a shape and a name.
- Done when: each tile shows its design, with a size and real alt text.
- Status: Waiting on Kairo. He chose to leave product photos off on Sunday, December 27th, 2026, and Maki has asked for them. Issue #266.

### 39. Have his pictures be the place
As a visitor, I want his photographs and paintings to be the scenery of the sections, so the site looks like nobody else's.
- Served by: thirty-two of his photographs, one for the straight side and one for the fractured side of each of sixteen sections (`.scene` in `css/site.css`), plus the thumbnails and the photo pages.
- Done when: the sections named carry a picture of his with the chosen effect, still readable, still there with motion off.
- Status: Built. Maki chose the pictures to be picked from his own on Thursday, December 31st, 2026. Needs a phone.

### 40. See how many times a song has been played
As a fan, I want to see the play count on every song, so I know what other people are listening to.
- Served by: a line under the title on every song page, a count on every row in a track list and in search, and "Most played here" on the signal log.
- Done when: thirty seconds of a full song heard on this site adds one play to that song, once a sitting; a preview copy of the site adds nothing; the count shows wherever the song is named; the database keeps one number per song and nothing about the listener.
- Status: Built Thursday, December 31st, 2026. Counting starts from zero that day. The Songs played tile adds plays on YouTube, Mureka and Suno, read from their public pages. Reel views on Instagram and Facebook come from Kairo's Metricool. Spotify and Apple Music join when Kairo reads them off his own dashboards. Not yet heard counting on a real phone.

### 41. Watch every video without leaving
As a visitor, I want every music video to play on the page, so I do not lose the site to watch one.
- Served by: the screen at the top of The Transmission Room, and the video section of a song page.
- Done when: tapping any title in The Transmission Room plays it on the screen in the page; nothing loads from YouTube before the tap; the music stops when a video starts and the video goes away when the music starts; Kairo's own description of the video opens under the screen when there is one; with scripts off the link still goes to the video.
- Status: Built Thursday, December 31st, 2026. Kairo watched one on his phone the same day and the music stopped. Fourteen of the twenty-six descriptions are in; the rest are on issue #284.

### 42. See the numbers the moment I arrive
As a visitor, I want the visits, the plays and the total reach at the top of the home page, so I know this place is alive.
- Served by: the strip under the first screen, "The signal so far".
- Done when: visits and plays are read live, the total reach adds the host's last reading to both, each number links to its detail, and nothing shows until the numbers have been read.
- Status: Built Thursday, December 31st, 2026. Not yet seen on a real phone.

### 43. Share any page anywhere
As a fan, I want to send any page to any app I use, so I can pass a song on without hunting for a button.
- Served by: the one share button, at the end of the Find me row on the home page and under "Send it to someone" on a song or album page.
- Done when: every page has one share button; on a phone it opens the phone's share sheet; elsewhere, and with scripts off, it opens a menu with Copy link and a named link for X, Facebook, Threads, Bluesky, Reddit, LinkedIn, Pinterest, Tumblr, WhatsApp, Telegram, email and text message; nothing loads from any of them before a tap.
- Status: Built Thursday, December 31st, 2026. Not yet tapped on a real phone.

### 44. Walk into one album and stay there
As a fan, I want a page for the album I love that plays it front to back and tells me about it, so I can send somebody the whole thing with one link.
- Served by: `/album/fractured-carnival` and the other six album pages. Tapping an album in the worlds opens its page.
- Done when: every album has a page with its bio, one player that runs from the first song to the last, a link to every song's page, and its own merch.
- Status: Built for every album. Kairo said yes to the first seven bios on Thursday, December 31st, 2026; the words on First Reality and Blood In The Mirror are his own public ones. Not yet heard on a real phone.

### 45. Leave without stopping the music
As a listener, I want the store and Spotify to open beside the site, and a wrong address to lead me back, so the song never cuts off and I never hit a dead end.
- Served by: every link off the site, and the Wrong Door page.
- Done when: every link off the site opens in a new tab and a screen reader is told; a wrong address still answers 404 and offers the music; a retired short link says it moved for good.
- Status: Built Thursday, December 31st, 2026. Kairo chose always, not only while a song plays. Not yet tapped on a real phone.

### 46. Turn the page to the other side in one tap
As a visitor, I want to trigger the fractured, glitch, carnival side of the page easily, from the first second, so I am never left guessing how to get there.
- Served by: the Glitch switch on the bottom bar, which is never locked.
- Done when: the switch works before any song is chosen; with nothing playing, or a song with no twin, one tap turns the whole page and a second tap turns it back; with a twin, it still moves to the twin at the same moment; a screen reader hears what the tap will do.
- Status: Built Thursday, December 31st, 2026, on Maki's order. Not yet tapped on a real phone.

### 47. See the road he took
As someone who likes the music, I want to see how he got here, so the songs have a person behind them.
- Served by: The Road So Far at `/timeline`, linked from the Journal.
- Done when: his years and every album are stops on a spiral and in a plain list under it; each stop is a link that works by tap and keyboard; the albums take their dates from the catalog; nothing on it moves.
- Status: Built Thursday, December 31st, 2026. Kairo chose where it starts and said yes to the six photos. Not yet tapped on a real phone.

### 48. Choose what happens when a song ends
As a listener, I want to repeat a song, play one and stop, or shuffle, so the music does what I am in the mood for.
- Served by: the repeat and shuffle icons on the player bar, and "Hop worlds" at the top of the home page.
- Done when: the bar prints no words but the song, who made it and Glitch; the repeat icon turns through play through, repeat one and play once; shuffle is a switch that picks any other full song; Hop worlds starts one from any world in one tap, leaves shuffle on, and brings nothing back until every song has had a turn; the bar has the same face at rest and playing and stays under 12 percent of a phone screen; every icon works by tap and keyboard and has a spoken name.
- Status: Built Thursday, December 31st, 2026. Not yet tapped on a real phone or heard with real sound.

### 49. Flip the whole place into the carnival
As a visitor, I want one obvious thing to tap that turns the site inside out, so the other side feels like another place and not a color change.
- Served by: the Glitch switch in the player on the home page, and `data/carnival.json`.
- Done when: the Glitch is in the player as Metatron's cube and its star shows on the other side; tapping it turns the colors, the skies and the words; every heading and label with a twin shows the twin; tapping again brings the straight words back exactly; it works by keyboard and has a spoken name.
- Status: Built Thursday, December 31st, 2026. The twins are waiting for Kairo's read. Not yet tapped on a real phone.

### 50. Get Kairo, and yourself, back out
As a visitor on the fractured side, I want to feel that somebody else has taken the place over and that there is a way out, so flipping back is an escape and not a setting.
- Served by: `data/mirror.json`, the name on every dialogue box, the photographs marked for each side, and the Glitch cube.
- The story: the straight side is the wolf. The fractured side is the dragon: another version of Kairo, his shadow self, who has hijacked the page and speaks as a copy of him. The hijacker is never named on the page. The box is signed with question marks. He says "he" where Kairo says "I", he tells the truth sideways, and now and then Kairo gets a line through from underneath. The visitor and Kairo are both inside. The cube is the way out.
- Done when: every dialogue line, every Journal paragraph and every personal caption changes on the fractured side and comes back word for word on the straight side; nothing on the fractured side names the hijacker; the fractured side shows the darker photographs with darker captions and the straight side the lighter ones; no color is laid over any photograph or product; fractured pictures sit in a dark vignette, and only the merchandise has blood on two corners; a screen reader hears the same words that are shown.
- Status: Built Thursday, December 31st, 2026. Every twin is waiting for Kairo's read. His Manifesto is never edited: on the fractured side the shadow recites its own creed over it, with his lyrics hidden inside, and flipping back restores his word for word. The wolf and the dragon are in the words, and in the stars beside the Journal's title. Not yet tapped on a real phone.

### 51. Play the game and work out who I am fighting
As someone who likes the music, I want to walk through his realities and face the other versions of him, so the songs become a place and the story is something I find out.
- Served by: Every Version of Me at `/game`, linked from the title screen and from the gold button that comes first in the menu on every page.
- Done when: it plays from the first tap to the ending by thumb, by keyboard and by screen reader; nothing makes a sound before a tap, and Sound turns it off; the save survives closing the page; every memory is a real line from a song and links to it; with motion off nothing slides or flickers; the art is his own.
- Status: Built Friday, January 1st, 2027. Kairo has played it on his phone and his save held. The arrows were rebuilt the same day after he found them dropping taps, and two levels were added so the three saga chapters on the site each have a way down. The story, the ending and every line are waiting for his read.

### 52. Play it with somebody, and find what is under it
As someone who already finished the game, I want a second player and something I missed, so there is a reason to go around again.
- Served by: `/game`. Queen Maki waits in The Loop and walks along as Player Two. Switch puts either one in front, and in a fight the two take turns. A trapdoor opens in the Carnival once the Ringmaster is beaten: Page 17, seven scraps, one more boss. On the second loop the last door has a fourth answer for anybody who read Page 17, and behind it is the Programmer.
- Done when: an older save still opens; the second player is never needed to finish; Page 17 survives the loop; the fourth answer shows only on a later loop with Page 17 read; the Programmer can be beaten by reading him and hardly ever by mashing; the other ending is kept in the save.
- Status: Built Friday, January 1st, 2027. Queen Maki has not read her lines yet, and Kairo has not read the other ending. The Programmer wears the art Kairo handed over, January 1st, 2027. Not yet played on a real phone.

### 53. Take something home from the game
As someone who beat a boss, I want what I did in there to count on the rest of the site, so the game and the music are one thing.
- Served by: `/game`. A boss beaten opens his song for download and lands in the save file, with eight achievements for the game. A pet can come along with a power of its own, the mirror holds seven shirts from the real store, and the end hands over a card to save or send.
- Done when: a boss's song page shows its download without its lock; a game played before this existed gets its credit; every pet helps and none is needed; every shirt is a real product and links to it; the card says which ending it was and is made without sending anything anywhere; no notice covers a button.
- Status: Built Friday, January 1st, 2027. The new lines are waiting for Kairo's read. Not yet played on a real phone.

### 54. Sing along
As somebody who wants to sing along, I want the words in front of me and the line that is being sung lit up, so I never lose my place.
- Served by: every player. On the home page the line being sung sits just above the bar, and a tap on it or on the lyrics icon opens the whole sheet while the song plays on. An album shows the words under its player. A song page lights them in the sheet it already had.
- Done when: every song with words lights its lines in time; the sheet follows the song and never moves the page; a visitor who scrolls the words is left alone for a few seconds; it works by keyboard and closes with Escape; the light does not depend on color alone.
- Status: Built Friday, January 1st, 2027, on Kairo's order. The times come from listening software. Nobody has sung along on a real phone yet.

### 55. Put my name up
As somebody who just got flattened by my own reflection, I want a number, a name and a face on a board, so there is something to beat next time.
- Served by: the scoreboard under the controls at `/game`. Losing a fight or reaching an ending offers it when the run beats what is already up, and Put my name up is always there. A name is up to 24 characters. A face is one of twelve from the game, or any picture turned into 24 by 24 dots on the visitor's own device.
- Done when: a score goes up for memories, selves, bosses, sagas and endings, down for a loss, and never for stray fights; an older save is paid for what it holds; a name can never be a link; the picture itself never leaves the device; the board is there tomorrow.
- Status: Built Friday, January 1st, 2027, at Kairo's ask. It keeps this browser's own best runs. One board for everybody, and the counts of the game on the stats page, turn on once Maki allows the two tables and runs the file.

### 56. Spend it somewhere
As somebody who keeps winning fights, I want tickets, things to buy with them, clothes that do something and a menu to keep it all in, so this feels like a life and not a hallway.
- Served by: Stub's booth and the Coat Check in The Loop, and Start at the top of the game. Fights pay tickets. Stub sells six things to use and four to wear, more of them as selves come home. The Coat Check holds what does not fit in ten pockets and hands over what other selves left. Start opens Selves, Pockets, Wearing, Echoes, Map and Save.
- Done when: a thing that is bought is there after a reload; what is worn changes a fight; using something in a fight spends it; a game from before the booth is owed its tickets; a game can be carried to another phone as one line of letters, and a broken line breaks nothing.
- Status: Built Friday, January 1st, 2027, the first part of the bigger game Kairo asked for. Songs unlocked by a game that was carried over stay with the browser that unlocked them.

### 57. Go fishing instead
As somebody who came here to fight and stayed for the water, I want to fish, get better at things by doing them, and build something out of what I beat, so I can lose an hour in here on purpose.
- Served by: a place to fish in The Loop and in every reality that has water, the bench in the corner of The Loop, and Skills in the Start menu.
- Done when: every place has a fish of its own; the fight with a fish has a right answer and no clock; a skill goes up by being used and makes that thing stronger, up to seventeen; shards come off every fight and the bench turns them into things; once in a while something rare falls out, and full pockets never lose it.
- Status: Built Friday, January 1st, 2027, part two of the bigger game. Kairo told Claude to pick the fish.
