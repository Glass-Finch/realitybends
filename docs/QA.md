# QA plan

How this site gets checked before and after it ships. Pulled from the habits of the other repos in the family: the pre-commit checklist and post-deploy smoke tests from The Frank Network, the code review checklist and manual test procedures from Starwoven, and the "tests must be able to fail" rule from Audio Queendom.


## Where the tests are

The tests are not in a folder called tests. They are four scripts in `scripts/`: `stories.mjs` (a browser walks every user story and opens every page at two sizes, on every pull request), `check.mjs` (run by `npm test` and by GitHub on every pull request; it prints how many checks passed), `smoke.mjs` (reads the live site after every merge, including every short link) and `links.mjs` (visits every Spotify address every Monday). `review.mjs` is the automatic reviewer, and `gate.mjs` is the gate on `main`: after every push, and before every release tag, it checks that the commit came from a merged pull request that closes an issue, and opens an issue if it did not. Every issue lists the tests that prove it under a heading called Tests, and a pull request cannot merge until Page checks and Automatic review are green.

## The three layers

| Layer | Command | When | What it proves |
| --- | --- | --- | --- |
| **Checks** | `npm test` | Before every merge, and in CI on every pull request | The files obey the rules: words, page, catalog, player, headers |
| **Smoke** | `npm run test:smoke` | After every production deploy, automatically | The live site answers, with the right headers and the right content |
| **Hands** | This document | After the work is done, before calling it done | A person can actually use it |

Neither script has dependencies. Neither one mocks anything. Each check can fail, and each failure names the rule that broke.

## What runs by itself

Nobody has to remember any of this. GitHub does it.

| When | What happens | Where to see it |
| --- | --- | --- |
| A pull request is opened or changed | **Browser tests**: every user story walked and every page opened, at phone and computer width | The checks list on the pull request |
| A pull request is opened or changed | **Page checks**: every check in `npm test` | The checks list on the pull request |
| A pull request is opened or changed | **Automatic review**: reads the diff, fails for a missing "Closes #N", an issue that does not exist or has no Tests list, a new page or script the README does not mention, a secret key, an inline script, a tracker or a loosened security header, and leaves one comment listing what a person should look at | A comment on the pull request |
| Anything lands on `main` | **Came through a pull request**: fails, and opens an issue labeled `needs-maki`, if the commit did not come from a merged pull request that closes an issue. The release workflow runs the same gate and tags nothing when it fails. |  |
| A pull request is opened or changed | **Labels**: tagged by what it touches (catalog, copy, photos, design, player, page, docs, automation, security) | The labels on the pull request |
| A pull request is opened | **Preview**: Vercel builds a private copy of the site with that change | Vercel's comment on the pull request |
| A merge to `main` | **Deploy**: the live site updates | https://realitybends.vercel.app |
| A merge to `main` | **Version tag**: a dated tag such as `v2026.12.27.1` with notes written from the merged pull requests | The Releases page |
| A merge to `main`, once the deploy lands | **Health check**, pages only: every page and short link opens, the headers are strict, one song answers. If anything fails it opens an issue labeled `health` | The Issues tab |
| Every Monday, and on demand | **Health check**, whole: the same, and every photo and song file, and every Spotify link, cover and preview in the catalog. If anything fails it opens an issue labeled `health` | The Issues tab |
| Every six hours | **Issue sweep**: Kairo's Claude goes through every open issue, closes what is finished, builds what it can and tells Kairo what is waiting on him. The steps are in `.claude/skills/issue-sweep/SKILL.md` | The chat |
| Monthly | **Dependabot** offers updates to the workflow actions | A pull request |

New issues start from a form: New song or album, Change the words, New photo, Something is broken. Each form carries its own "done when" list.

## What the checks cover

**Words.** No em dashes in any text file. The name is spelled Kairo.

**Page.** Indexable; one title, one `<h1>`, a description, a canonical address, a share image; structured data parses; no inline styles or scripts; nothing loaded from another host; every image has alt text, a size and a file; every photo in `img/kairo` and every painting in `img/art` is on the page; no image over 220 KB; no duplicate ids; every in-page link has a target; every field has a label; Instagram is `realitybends1221`.

**Stylesheet.** Fonts exist and are local; gilded text has a forced-colors fallback; reduced motion is respected; focus is visible; the Glitch is not hidden on phones.

**Catalog.** Parses; has worlds and singles; every release has a Spotify link, cover and preview from the right host; world ids are unique; every world has a color; every Glitch pair points at a real release; no title is on both sides; every song button on the page is in the catalog.

**Script.** Fractured mode comes from the pairs list; no secret key; the sign-up only inserts; no `alert`, `confirm` or `console.log`.

**Headers.** Scripts and styles from this site only, with no `unsafe-inline`; Spotify's two hosts allowed; one sign-up host; `robots.txt` and `sitemap.xml` agree with the canonical address.

## What no script here can check

The agent's shell cannot reach Spotify's image or audio hosts, and no script can hear. These need a person and a phone, every time the player or the layout changes.

## Manual pass

Use a real phone on cell data if you can. Otherwise a browser at 375px wide.

### Title screen
- [ ] Wordmark, question and Press start are on screen without scrolling.
- [ ] Skip to music plays Parallax in one tap. The button now says Pause the music.
- [ ] Press start opens the entrance. Two different answer paths open two different worlds, and Open the door and play makes sound.
- [ ] Skip to music on the boot, the transmission and a question: the story stops and never comes back over the music.
- [ ] Heartbeat: on makes a heartbeat. It stops when you skip or leave.
- [ ] The system line shows a clock counting up from 12:21.
- [ ] Curtains on both sides, a valance on top, and Player One in the spotlight. No text is under a curtain.

### Player and Glitch
- [ ] The top left shows the mirrored RB logo, sharp and not cut off, on both sides of the Glitch.
- [ ] The resting cube is silver and blue; the word under it is still orchid.
- [ ] The bottom bar shows the cover, the title and Metatron's cube turning slowly at the right.
- [ ] Glitch flips to Parallax : Fractured at the same moment in the song, and keeps playing.
- [ ] Gold turns to neon, headings turn to pixel type, the curtains go cold and the grid appears. Player One mirrors. The class reads Parallel Self. The Observer line changes. The clock runs backward. The heartbeat speeds up.
- [ ] Glitch again returns everything to gold.
- [ ] Skip to music plays the whole song, not 30 seconds.
- [ ] The bar names the other side before you tap Glitch. Pause, then Glitch: it stays paused.
- [ ] Destiny Player 1, then Glitch: a list of three versions.
- [ ] Let a single play to the end, then tap Glitch: the twin starts from 0:00 with sound.
- [ ] Tap Glitch six times fast: it ends on the right song, playing, with no stuck silence.
- [ ] Drag the seek bar: the time follows.
- [ ] The Spotify link on the bar opens the song that is playing.

### Find a song
- [ ] "player 1" finds every Player One song. A nonsense word offers Clear the search.
- [ ] Pick Parallax under World: the album in order.
- [ ] Type one line from a song: the song comes up with the line under it.
- [ ] Open the glass halfway down the home page and on a song page: it names where you are, and every door opens.

### World select
- [ ] Seven covers load. Each opens its album's own page.
- [ ] Play the album rolls into track 2 when track 1 ends. Drag the seek bar near the end to test it.
- [ ] Search for The Observer on the home page, play it, then Glitch: it flips to The Observed.
- [ ] Play the album on **The Fractured Carnival** stays gold and does **not** fracture the page.
- [ ] Play the album on **Fractured Destinies** starts gold, and fractures only when it reaches a Fractured track.
- [ ] Enter the Carnival on the title screen lands on the Carnival's own page.
- [ ] Hover across the covers, then move the pointer away: the page tint returns to the open world.
- [ ] Enter the Carnival, open another world, Enter the Carnival again: the Carnival reopens.
- [ ] In Resonance Saga, track titles that are also singles are tappable and play.

### Album pages
- [ ] Tap the Carnival in the worlds: its own page opens. Play the album makes sound, and the button says Pause. Its merch is under the songs.
- [ ] Drag near the end of a song: the next one starts by itself, also with the phone locked.
- [ ] Tap a ticket in the middle: that song plays and its ticket lights up. It shows how long the song is, and the page of lyrics at the end opens the song's page.
- [ ] Scroll down: the player stays at the top and the level meter stays bottom left, and neither covers the other.

### Side quests
- [ ] Every single in the catalog has a cover. The strip scrolls sideways; the page does not.
- [ ] Both tiles of every pair in the catalog carry a Glitch badge. Tapping one enables the switch.
- [ ] A tile without a badge leaves the switch disabled.

### Co-op, Journal, Inventory
- [ ] Every photo in Co-op, the Journal and the character sheet, and every painting, none stretched.
- [ ] "I Found You in the Static" in the Co-op list plays.
- [ ] The Hotel Deadland button opens the hotel.
- [ ] A song page's merch (try `/hologram-heart`) opens the right thing in the store. A single with nothing of its own shows none.
- [ ] Shop the merch, Open the store, Store and the footer button all open the store, with no password page.
- [ ] Each of the three artifacts opens its own product. Shop this world on two worlds opens the right collection, and Get the CD opens that album's CD.

### Sign-up
- [ ] On a phone, the form starts within two screens from the top of the home page.
- [ ] An empty or broken email gets "That email does not look right."
- [ ] A real email gets "Signal received. You are in the party."
- [ ] The same email again gets "You are already in the party."

### Footer
- [ ] The heartbeat is one spike crossing the screen, with no second piece, on a wide monitor too.
- [ ] Run the loop again asks "Again?"; the second press goes to the top, and the system line says Loop 3.
- [ ] Play Parallax from its album, tap Glitch, let the song end: the next one is Fractured too.
- [ ] The ticket turns to #117 and the hidden room opens. Tapping again closes it.

### Keyboard and screen reader
- [ ] Tab from the top: skip link first, then every control in order, each with a gold ring.
- [ ] Space or Enter works on every tile, the switch and the ticket.
- [ ] VoiceOver or TalkBack names the switch and says whether it is on.
- [ ] The system line and the heartbeat are not read out.

### Reduced motion
- [ ] With Reduce Motion on: nothing blinks, shakes or scrolls; Glitch still changes the colors.

### Cross-platform
- [ ] iPhone Safari, Android Chrome, and one desktop each of Chrome, Safari and Firefox.
- [ ] 320px wide: nothing scrolls sideways, the Glitch cube is whole and tappable.
- [ ] Phone turned sideways: the bottom bar and the curtains clear the notch.
- [ ] Text zoomed to 200%: nothing overlaps or is cut off.
- [ ] Windows high contrast (forced colors): every heading is readable.
- [ ] A browser without scroll-driven animation: curtains and posters simply stay put.

### Dialogue and doors
- [ ] Player One's lines type out once when the box scrolls into view. The box does not change height and the choices do not move while it types. A tap on the box finishes the line.
- [ ] The choices work by tap and by keyboard.
- [ ] With Glitch on, the name tag reads Parallel Self and the pixel type is crisp, not smeared.
- [ ] On a wide monitor the hero text lines up with the sections under it.
- [ ] When a song with a page is playing, the bar shows Lyrics and it opens that page.
- [ ] A screen reader reads each line once, whole.
- [ ] The level meter stays in the bottom left corner while you scroll on the home page, a song page, a photo page and the achievements page. It never covers the player bar, and at the top of the home page it covers no button.
- [ ] Achievements in the menu and a tap on the meter both open `/achievements`. Locked ones say ???. Earn one: it says what you did and names the song it opened.
- [ ] The seven photo buttons (photography, wild things, fishing, work, off the map, pets, me and Queen Maki) open their pages, and every picture loads.
- [ ] On `/photography` and `/wildlife`, each section link at the top jumps to its section, and "Back to the sections" returns.
- [ ] Every painting opens full size when tapped.

### Song pages and short links
- [ ] A short link from `docs/LINKS.md` opens the right song.
- [ ] The song plays after a tap and not before.
- [ ] Before its lock is opened, a song page has no download button, and the player's own menu has no download choice.
- [ ] Type a wrong word three times: the lock gives a hint. Type the right one: a download button appears, and it saves an MP3 named Reality Bends and the title.
- [ ] Follow three clues from the save file. Each opens a song and adds XP. Reload: the level is still there.
- [ ] Say a word: a wrong word says nothing moved, a right one opens a song. The log and the achievements both count it.
- [ ] Tap the torn piece on the cover of The First Prisoner: it goes, a secret is found, and it is on `/page-17`. With all seven the page closes up.
- [ ] On `/game`, Start with sound: The Loop plays. Walk with the pad, pick up a memory, win a fight, close the page and come back: Keep going picks up where it was. Ask Queen Maki along, tap Switch, and hand somebody the phone in a fight: the name changes every turn and no button runs off the side. Bring a pet, try on a shirt at the mirror, beat a boss and follow Go get it: the song page has its download. At the end, Send it opens the phone's own share sheet with the card.
- [ ] On `/mirrors`, drag the glass until only Player One is left: a secret is found.
- [ ] Start over asks twice, then empties the save.
- [ ] Glitch is right under the player. Play the song, tap Glitch: the twin carries on from the same moment, the page does not jump, and the button goes back. Paused stays paused. The phone's Back button returns to the version before. Fractured pages are neon; A-side pages are gold.
- [ ] The share button at the end of Find me opens the share sheet on a phone. On a computer it opens the menu, Copy link works, Escape and a click outside close it.
- [ ] Play the video loads the video only after the tap.
- [ ] Before and After walk the album in order.

### No accounts
- [ ] Nothing on the site asks for a sign-in or a password.
- [ ] The only form is the email list, and it says what it is for.

### Sharing and search
- [ ] After a catalog change, `npm run pages` was run and committed.
- [ ] Title is 30 to 65 characters, description 120 to 200, one h1.
- [ ] With scripts off, the page still lists every release as a link.
- [ ] Paste the link into Messages and Discord: photo, name and one line.
- [ ] Open the page with JavaScript off: title, bio line, portrait and a Spotify link are still there.

## Code review checklist

Before a pull request merges.

**Source of truth**
- [ ] No album, track or link typed into the HTML that the catalog could render.
- [ ] No raw hex color in a component; tokens only.

**Code quality**
- [ ] No dead code, no unused selectors, no debug output.
- [ ] No inline styles or scripts.
- [ ] No scope creep beyond the issue.

**Behavior**
- [ ] Every new control has a keyboard path, a name and a focus ring.
- [ ] Every new failure has a message that says what to do.
- [ ] Nothing new loads from another host.

**Words**
- [ ] Copy changed in `docs/COPY.md` too.
- [ ] No em dashes. Kairo with a K. Titles as ruled.

**Docs**
- [ ] README, SPEC and USER-STORIES are still true.
- [ ] The issue's acceptance criteria are ticked or explained.

## After the merge

1. Vercel deploys `main`. The smoke test runs by itself on the deployment event.
2. Read the changed file back from https://realitybends.vercel.app.
3. If something is broken: revert first, then fix.
4. Say plainly what was checked by script, what was checked by hand, and what was not checked.

### The House of Mirrors
- [ ] Open `/mirrors` on a phone. Drag the glass across both pictures, and check the page still scrolls up and down over it.
- [ ] Tap a theme, then a light. The song plays and its name shows under the map.

### The Road So Far
- [ ] Open `/timeline` from the Journal. Every stop on the spiral can be tapped, and jumps to its own line.
- [ ] Six photos of Kairo show, and every album opens its page.

### Lock screen and home screen
- [ ] Play a song, lock the phone. The lock screen shows the song's name, Reality Bends and the cover.
- [ ] On a song page, tap Glitch, lock the phone. The lock screen shows the other version's name.
- [ ] Add the site to the home screen. The icon is the mirrored RB logo on black, not a screenshot.
- [ ] On a song page, play, then tap Glitch. If the secret was not found yet, a card says it was.

## Screenshots, every change

Before a pull request that touches the page or the stylesheet: a phone-width screenshot of each section changed, on the straight side and the fractured side, looked at by whoever made the change. Say in the pull request which screenshots were taken. If a photograph looks darker, tinted or covered compared with its file, that is a bug, not a mood.
