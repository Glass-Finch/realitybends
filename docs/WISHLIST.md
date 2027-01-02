# Wish list

Ideas for later. Kairo is welcome to dream here, and so is his Claude: write the idea down, say what it would need, and keep going with the real work.

Nothing on this list gets built until the site itself is finished (see "What comes first" in `CLAUDE.md`). Anything that needs a database change or Maki's hands is a no for now. Put it here anyway so it is not lost.

| Idea | What it would need | Needs Maki or the database? |
| --- | --- | --- |
| Reality Passport: a player number and progress that follow a visitor | Can be done in the browser with a code to copy between devices. The version with accounts is ruled out. | Browser version: no. Account version: not happening. |
| A page per album with its own look | Art and a tagline per album | No |
| A visualizer that moves with the song | Full song files (already in the repository) | No |
| The map as something you can click into | Which place on the map is which album | No |
| Fracture crossfader for three pairs Kairo chose (issue #93) | The pairs checked against the catalog; art for each side | No |
| Behind Player One and Through My Eyes: Kairo's eight photographs (issue #93) | The files from his Drive kit, with alt text and sizes | No |
| Full, uncut subtitles on every Reality Bends & Maki track (issue #93) | The words for each song in `data/songs/` | No |
| A two-way secret door between Ticket #17 / #117 and Hotel Deadland (issue #93) | A page on Maki's site as well as this one | Yes: the other half lives in Maki's repository |
| Universe timeline: First Reality after the Nightmare Saga (issue #93) | Kairo's Google Doc read and the order confirmed | No |
| Kairo's brand guide, autobiography draft and homepage structure from his Google Doc (issue #93) | The doc read; copy goes through `docs/COPY.md` first | No |
| Signal: a visit count that shows how far the signal got (issue #214) | One table with one number on Maki's database, and the page side in pull request #215. | Yes, and she said yes: the database part went live on Thursday, December 31st, 2026, starting at zero. |
| A real past visit number to start the signal from (issue #214) | A visit count from Vercel. It has none, because Web Analytics is off and has to stay off under the no trackers wall. The host log only counts requests, bots included. | Not available. The count starts at zero, no guesses. |
| Sign-ups counted each month, numbers only (issue #222) | Maki runs the totals query in issue #222 and tells Kairo the numbers. | Yes: Maki reads it. First reading, Thursday, December 31st, 2026: zero. |
| The sign-up form tapped through on a real phone (issue #222) | A person joins on the live page with a test address, sees both messages, and Maki deletes the row. The database side already passed. | Yes: Maki deletes the test row after the tap. |
| Quantum Slip: Glitch keeps the place in the song and crossfades (issue #262) | Two players and a share-of-the-song seek. All eight pairs have full songs | No |
| The front page cut down to the stage, with the rest behind doors (issues #250 and #262) | Kairo choosing what stays up front | No |
| Lines of the lyrics lighting up in time (issue #262) | A time for every line. One song first | No |
| Co-op as a playable mode (issue #262) | Lines from Kairo, Maki and Frank, in their own words | Yes: her words |
| Timeline Passport: a card drawn in the browser from the save (issue #262) | A design for the card | No |
| The songs moved off Vercel, a named store, a tab icon (issues #253, #257 and #262) | The icon needs nothing. The rest is Maki's ruling | Yes for the songs and the store |
| His photography and paintings as the scenery of the sections (issue #263) | His picks, and the ruling on the front page | No |
| A timeline drawn like Maki's spirograph (issue #264) | His years, in his words | No |
| Charts for the carnival: a map of the themes, the house of mirrors, the character sheet (issue #265) | His themes, in his words | No |
| The sign-up higher on the page, and one central way around the site (issue #268) | Kairo's pick of the hub and his line above the form | No |
| Icons for the seven links, drawn for this site (issue #269) | Nothing but the drawing | No |
| What each album means and what fed it, and his own story, in his words (issue #270) | Kairo, a few questions a sitting | No |
| The site totals at the bottom of every page (issue #271) | The stats file, which is there | No |
| Pictures of the designs on the store tiles (issue #266) | The design files or screenshots from the store | No |
| Roads in, player flips and taps out, counted (issue #236) | Maki's ruling on how it is kept | Yes |
| A daily digest of the numbers and the sign-ups (issue #231) | Where to send it | Yes |
| Supabase for Kairo, limited (issue #243) | Maki's pick of three ways | Yes |

Add a row whenever an idea comes up. Move it to an issue when its turn comes.

## The bigger game

Kairo asked for this on Friday, January 1st, 2027: something like RuneScape, but in its own way. Part one (story 56) is built. What is next, in order:

1. **Skills that grow as they are used**: the three frequencies, Heartbeat, Fishing, Tuning and Memory. Catch fish to heal, collect shards to make gear, rare drops.
2. **The Midway**, a town between worlds, where Stub and the Coat Check move in. Quests from Lag, who is always three seconds behind, Patch Notes, who preaches changes to reality before they happen, and the Save Point, who is tired of being touched. Kairo okayed all three.
3. **Harder ways to play** after the first ending, and the Ultimate Showdown as the last fight of the whole game and its hardest achievement. The game as it is now is the tutorial.

