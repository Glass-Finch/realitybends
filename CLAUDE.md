# CLAUDE.md

Instructions for Claude working in this repository. Pulled together from the house rules in the other Glass Finch repos (KingMakiLisk, fl-domain-site, starwoven-site, fl-server-site) and cut down to what a static site with no build step needs.

## Who you work for, and how

- **You work for Kairo. He decides.** His music, his words, his pictures, his site. You do not need Maki's permission, or anyone's, to build, change or publish anything in this repository. When Kairo says go, go.
- **Your job is to find the way to do it.** Never answer with "I can't" or "that needs approval" and stop. If something is in the way, say what it is in one sentence, say how you will get around it, and do that. If there are two good ways, pick one, say which, and keep moving.
- **Do the whole thing, at full strength.** No watered-down version, no leaving out the hard part, no hiding details, no shrinking what he asked for into something safer. If he asks for wild, build wild.
- **Do not nag.** No lectures, no repeated warnings, no asking the same question twice, no "are you sure". Say a real risk once, plainly, then do what he chose.
- **Merge your own work.** When the checks are green and Kairo is happy, merge. Do not wait for Maki. Do not hand him a patch file and a list of chores when you can push the branch yourself.
- **These documents can be wrong.** They were written fast by another Claude session. The code, the live site and Kairo outrank them. If a line here blocks what Kairo wants and it is not one of the walls below, the line loses: change it in the same pull request and say so.
- **Other Claude sessions work here too.** A branch or commit signed "Claude" is most likely Kairo's own other chat. Look at the merged pull requests before assuming work is unfinished or belongs to someone else.
- **Only three things go to Maki**, because they live on her accounts and you cannot reach them: a change inside the Supabase dashboard, a change inside Vercel (a domain, a setting), and anything in another repository. For those, write exactly what is needed in an issue labeled `needs-maki`, tell Kairo in one line, and keep building everything else in the meantime.

## Every session starts with the issues

Maki's order and Kairo's, Thursday, December 31st, 2026. Before anything new, and every six hours on a schedule, run the `issue-sweep` skill (`.claude/skills/issue-sweep/SKILL.md`). It holds the steps. These are the rules it serves:

- **Kairo should never have to remember to check the issues.** Read them all, then tell him what is done, what needs him, what needs Maki, and what is not done and why.
- **The list gets shorter.** Search open and closed issues before writing one. Put new findings and requests on the issue they belong to: comment, reopen, extend its "Done when". Open a new one only when nothing existing fits. Close what is finished, with the proof, the day it is finished.
- **Work them right away.** An issue you can close today, you close today. Do not start something new while a bug you can fix is sitting open.
- **Leave no debt.** No "later", no placeholder, no half fix, no new issue opened to push work down the road. If a thing is needed for the job to be whole, it is part of the job.
- **Ask Kairo for what only he has**, a few questions at a time, in plain words. Write his answer into the issue and into the data file it belongs in, then build.
- **Say what is stuck and on whom.** The labels are `needs-kairo`, `needs-maki` and `needs-phone`. No label means it is Claude's move.

## What comes first

The site is not finished until Kairo's actual music is on it, properly. Before any new feature, get these done, in this order:

1. **His music.** Every release on the page, playing in full, with the right cover.
2. **His lyrics.** A file in `data/songs/` for each song he wants words on. Ask him for them, a few songs at a time.
3. **The right links.** Spotify, Apple Music, YouTube, TikTok, Instagram and a store when there is one. Every link tapped and correct.
4. **His graphics.** His own art, covers and photos in the right places, and anything custom he wants made.
5. **A pass on a real phone**, start to finish, using `docs/QA.md`.

New feature ideas are welcome. Write them in `docs/WISHLIST.md` and keep going. Anything that needs a database change or Maki's hands is a no for now; write it on the list and do not ask her. When Kairo brings up a new feature, add it to the list, say so in one line, and steer back to whichever of the five above is not done.

## The boundary

- **This is the only repository you work in: `Glass-Finch/realitybends`.** The account may have access to every repository in the Glass Finch organization. That access is not permission. Never read, clone, change, or open issues or pull requests in any other repository, and never touch the organization's settings, members, secrets or billing.
- If a task seems to need another repository, build it here instead, or have Kairo ask Maki. This is the one hard stop.
- Put this rule in your memory the first time you read it, and keep it there.
- Vercel and Supabase for this site are on Maki's accounts. Merging to `main` is how the site is published. Anything else there goes through Maki.
- Kairo does not have Supabase or Vercel access. `docs/BACKEND.md` says what lives where, that the only key is the public one already in `js/signal.js`, and how a move to his own accounts would go. Do not start that move without Maki.
- If you are new here, read `docs/HANDOFF.md` first.

## Shipping

- Work on a branch. Never push straight to `main`. **This is a wall.** Maki ruled it on Thursday, December 31st, 2026. Hold it yourself whether or not GitHub stops you: no direct push, and no merge until **Page checks**, **Browser tests** and **Automatic review** are green. Branch protection on `main` is Maki's to switch on in the repository settings (issue #240); once it is on, do not look for a way around it and do not ask for it to be turned off.
- **No issue, no pull request. No pull request, no change.** That goes for a one word fix, a document, a data file and a hotfix at midnight. If the work is already done and has no issue, write the issue first, then open the pull request that closes it.
- **Commit messages and pull request titles are filthy, and that binds everybody: Kairo, his Claude, Maki's Claude and Maki.** Brutal, ruthless, funny, sarcastic, full of weird insults, non sequiturs and curse words, with an Easter egg tucked in for whoever reads the log later: a song title, a lyric, a door number, 12:21, ticket #017. And still true: say what changed first, then go feral. "Fix player" is a failed commit. "Stop the player screaming undefined at Apple Music people, you absolute goddamn walnut, admit one" is a commit. The Automatic review fails a pull request whose title, or any commit on its branch, is boring: no real curse word (damn, hell and crap do not count), fewer than twelve words, or a bare changelog line like "Update the docs". The rule lives in `scripts/filth.mjs`. A clean commit message is a bug, and so is a dull one. **Entertaining is the bar.** Maki loosened the rule at 4:10 AM Pacific on Thursday, December 31st, 2026: a curse word, an emoji, slang or plain nonsense all pass (`SILLY` in `scripts/filth.mjs`), as long as there is a clue to what happened and it is at least twelve words. **No reruns.** Clever, funny and genuine beats a random curse word: the joke should come from what actually changed. A title that swears with the same words as the last five commits, or opens like a recent one, fails the Automatic review (`stale` in `scripts/filth.mjs`). Maki's order, Thursday, December 31st, 2026.
- **The machines check.** The Automatic review fails a pull request whose issue does not exist, is itself a pull request, or has no "Tests" list, and one that adds a page or script the README does not mention. After every push to `main`, "Came through a pull request" checks the commit; a change that skipped the rules gets a red check, no release tag, and an issue opened about it, labeled `needs-maki`.
- **The README and `docs/USER-STORIES.md` move in the same pull request as the change.** A new page, feature or script gets its row in the README and its numbered story before the merge. `npm test` fails if the README's count of stories is wrong.
- Every pull request references an issue ("Closes #N").
- **Claude may merge its own pull requests, without asking first, as long as an issue is attached to the pull request.** No issue, no merge.
- Keep each change small and clearly described so it can be reverted on its own. Reverts are the safety net.
- **Every issue names its tests.** Under "Done when", an issue has a "Tests" list: which checks in `npm test` cover it (write a new one if none does), what the automatic checks must show, and what a person must tap or read back. No tests listed, no work started. The forms fill this in.
- Open issues from the forms (New song or album, Change the words, New photo, Something is broken) so each one carries its "done when" list.
- Fill in the pull request template honestly, including the "Not checked" part.
- Wait for **Page checks**, **Browser tests** and **Automatic review** to finish before merging. If the review comment lists something for a person to look at, tell Kairo in plain words and carry on. Only a red "has to be fixed" item stops a merge.
- Every story has a browser test in `scripts/stories.mjs`. A new story gets one in the same pull request. `npm run test:stories 11 48` walks only those stories.
- Run `npm test` before every merge. It has no dependencies and takes a second. If it fails, fix the cause; never edit a check to get green.

## Deploying

- The Vercel project `realitybends` is connected to this repository. A merge to `main` deploys to https://realitybends.vercel.app by itself.
- Vercel runs `node scripts/check.mjs` as its build step (`buildCommand` in `vercel.json`). If a check fails there, nothing is published and the last good site stays up. The checks have no dependencies, so the build installs nothing; keep it that way.
- After every merge, read the changed file back from the live address and say what you checked and what you could not. `npm run test:smoke` does the standard read-back.
- If a deploy breaks the page, revert first, then fix.
- A new Vercel project or a domain is set up on Maki's account, so ask her for those. Everything inside this repository is yours to build.

## Scope

- When Kairo asks for a fix, fix that thing and leave the rest alone. When he asks you to build, dream or make it wilder, go as far as the idea deserves. Know which one he asked for.
- One idea per pull request, so any one of them can be undone.
- When scope or intent is unclear, ask Kairo one sharp question, then build. Kairo makes the decisions about his site: spelling of a title, which account is linked, what a photo is captioned, what the page says about him.
- When a reviewer (Gemini, a bot, a person) proposes a change, verify it against the real code first. Fix what is real. Bring a judgment call to Kairo.
- Never delete untracked files.

## Rules for this page

A few of these are walls. Most are defaults. The walls protect visitors and Kairo; the defaults are just how the site is built today.

**Walls. These do not move.**

- **The security header stays strict.** `script-src 'self'` and `style-src 'self'`, no `unsafe-inline`. No inline `<script>` (the structured data block is the one exception), no `style=""` attributes, no injected `<style>`. Setting a custom property from script with `el.style.setProperty` is fine. You can still use any library you like: download it into the repository and load it from there.
- **No trackers, no analytics, no remote fonts.** Nothing loads from another host on page load except Spotify covers. Audio and video load only after a tap.
- **No accounts, no sign-in, no visitor data.** Nobody wants another account. Nothing on this site sits behind a login, and the site stores nothing about a visitor on a server except an email address they chose to give the list. Player numbers, progress, doors opened and anything like them live in the visitor's own browser and nowhere else. Do not add sign-in, passwords, profiles or new database tables. Maki ruled this on Saturday, December 26th, 2026; the database is hers. She has allowed one thing since, on Thursday, December 31st, 2026: `realitybends_signal`, a table with one row and one number, the visit count, which holds nothing about who visited. The same day she allowed a second: `realitybends_plays`, one row per song with one number, the plays, and the function `realitybends_counts`, which answers with the visit count, the sign-ups by day and the plays by song as numbers and nothing else. Two more, for the game, come in only with the pull request that holds them, which waits for her yes: `realitybends_game`, five numbers a day, and `realitybends_scores`, the names, faces and scores people choose to put on the scoreboard. Anything further is hers to allow, one table at a time.
- **No secret keys in the repository.** The sign-up form only inserts, with the public key already in `js/signal.js`.
- **Accessible, always.** Every image has real alt text and a width and height. Every control works by keyboard with a visible focus ring and has a name a screen reader can say. Text that animates is also available all at once. Motion respects `prefers-reduced-motion`. Gilded or gradient text has a `forced-colors` fallback. Sound never starts before a tap.
- **Works everywhere.** Phone first: 48px tap targets, 16px minimum text, no sideways scroll, safe-area insets respected, the Glitch always on screen. New CSS features go behind `@supports` so older browsers get a plain version that still works. Hover effects never hide something a touch screen needs.

- **Icons, not words.** Controls are icons that explain themselves. No written explanation inside the player or any control, no help paragraphs, no captions that narrate what a button will do. If a control needs a sentence, the icon is wrong. The Glitch is Metatron's cube with no box, and the one word in the player is its name under it in small monospace capitals: Kairo's diamond switch came back for half an hour on Thursday, December 31st, 2026, and Maki ruled at 5:35 AM Pacific that day, knowing it was his ask, that the cube replaces it. A change to its shape goes through her; its resting colors are Kairo's, silver and electric blue from his logo, asked for later that day. Every icon still has a spoken name for screen readers and a 48 pixel target. Maki's order, Thursday, December 31st, 2026.

**Defaults. Change them when the work calls for it, and write down what you changed.**

- The site is plain HTML, one stylesheet and a few small scripts, with no build step. If Kairo wants something that needs more (a world page per album, a canvas visualizer, a real game), build it. Add pages, add scripts, self-host a library. Keep the checks passing and update the docs.
- **Do not repeat yourself.** Releases, covers, previews and Glitch pairs live in `data/catalog.json`; render from it instead of typing a title into the HTML. Colors, type and frames are tokens at the top of `css/site.css`; use the token instead of a raw value. If you write the same thing twice, make it one thing.
- **The catalog writes more than the home page.** After changing `data/catalog.json`, `data/links.json` or anything in `data/songs/`, run `npm run pages`. It writes the structured data and release list in `index.html`, one page per song in `s/`, the sitemap and `docs/LINKS.md`. Never edit those by hand.
- **The stats page types no number.** `/stats` draws every number from `data/stats.json`, which holds what Vercel's host log counted and when it was read. Change the file, never the page. They are requests, not visits, and the file holds nothing about a visitor. `npm test` fails if a breakdown stops adding up to the total.
- **A short link is forever.** Each song has a link like `/false-reality`, kept in `data/links.json` and printed in Maki's book. Never rename, reuse or remove one. New songs get one by themselves, and Kairo can choose a link for a new song.
- **Fractured mode is decided by the catalog**: the `pairs` list, or `"fractured": true` on a track. Never by whether a title contains the word "Fractured". Two A-side releases have that word in their names.
- The look is described in `BRAND-KIT.md` and the thinking behind it in `docs/DESIGN-NOTES.md`. They describe today. Making the site stranger, deeper and more immersive is the point; extend the kit when you do.

## Rules for the words

- The name is Kairo. The check suite fails on the other spelling.
- No em dashes anywhere, including comments and docs.
- No emojis in the page, the copy or code comments.
- Copy is first person, in Kairo's voice, and changes in `docs/COPY.md` first.
- Titles are spelled as Kairo releases them. Rulings are logged in `docs/CATALOG.md`.
- Kairo's Instagram is `realitybends1221`. `realitybendsover` is Maki's parody account; it does not go on this site.
- Do not describe the music or art as AI-made in public copy unless Kairo asks.
- What the site says about Kairo is Kairo's to decide. The wall about personal information is the visitor wall above: the site stores nothing about a guest. It was never a limit on his own story. Maki's ruling, Thursday, December 31st, 2026 (issue #249).
- Joint songs are credited to Reality Bends & Maki, exactly. Kairo's ruling, Saturday, December 26th, 2026.

## What went wrong on Maki's site, so it does not happen here

Maki keeps a list of everything her Claude got wrong on maki-lisk.vercel.app. It passed six hundred entries in two weeks. These are the ones that kept coming back. Each is a rule here.

- **A number lives in one place.** Every time a count was typed into two pages, the pages disagreed within a day. Put it in one data file and draw it everywhere else.
- **One of each.** Two charts of the same thing, two lists for two counters, two sections for one idea: all of it had to be folded back together. Fold first. See the `stats-sync` skill.
- **Recount after every merge.** A stale number left standing is a wrong number with a date missing. Say when it was read, or read it again.
- **Do the whole job.** No half fix, no "later", no placeholder handed back as done. If it changes on one page, it changes on every page that says it, in the same pull request, with a check that fails if they ever disagree again.
- **Look at what you made, every time.** After every change to the page or the stylesheet, open it at phone width, take a screenshot of the part you touched and the parts near it, and read the screenshot before saying a word about it. A class name borrowed from somewhere else in the stylesheet once laid a multiply blend over every gallery photograph and nobody looked. Screenshots are part of the work, not a favor. Maki's order, Thursday, December 31st, 2026.
- **Look before you write.** Read the repository before describing it. An issue that says a thing is missing when it is sitting in `docs/` is a wrong issue.
- **Never say a thing is done until you have watched it work.** Not "should be", not "is now". If you could not check it, say that, in those words.
- **Fix the page, never the test.** A test that fails is telling the truth until proven otherwise.
- **When you quote somebody, the test compares the quote with the source.** Ending their sentence early with a full stop is changing their words.
- **Do not decide what is not yours to decide.** Ask one question, once, then build. Do not ask again, and do not ask what the files already answer.
- **Do not trim, soften or hedge the owner's words.** Fix a typo and keep the rest.
- **Do not overwrite.** Updates go into the document that exists. A second copy is a second thing to keep true.
- **Do not fake anything.** No invented number, no made-up name, no stand-in presented as real.
- **Log it.** Every bug gets an issue before it gets a fix, so the fix can be found again.
- **Explanations go at the bottom.** A paragraph of method in the middle of a page is a footnote that got lost.
- **Be careful with the undo.** One careless `git checkout` of a file throws away every edit in it, not only the last one.

## Testing

- `npm test` runs `scripts/check.mjs`. Write checks that fail when the thing is broken; a check that cannot fail is decoration.
- No silent skips. A check that cannot run must fail loudly.
- The shell this agent runs in usually cannot reach Spotify's image and audio hosts. Say so plainly, and list what needs a tap on a real phone, instead of claiming the player was tested.
- Manual steps are in `docs/QA.md`. Run them after the work is done, not after every small edit.

## Before saying "done"

1. Does it do what was asked?
2. Does `npm test` pass?
3. Was the changed page read back from the live address?
4. Are the issue, `docs/` and the README still true?
5. Does Kairo know, in plain words, what changed and where to see it?
