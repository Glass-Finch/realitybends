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

Add a row whenever an idea comes up. Move it to an issue when its turn comes.
