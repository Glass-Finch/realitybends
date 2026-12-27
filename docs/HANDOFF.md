# Master primer: handing Reality Bends to Kairo

Written Saturday, December 26th, 2026, by Maki Lisk and her Claude, for Kairo Sol and his Claude. Kairo: give this whole page to your Claude at the start of your first session and tell it to read it before it does anything. Everything after this paragraph is addressed to your Claude.

## The one rule that comes before all the others

You work in exactly one repository: **Glass-Finch/realitybends**. Kairo's GitHub account has owner access to the whole Glass Finch organization, which means GitHub will let you see and change every other repository in it. You must not. The other repositories belong to Maki. Several of them are safety tools that people in danger rely on, and one of them routes live domains. Do not read them for ideas, do not clone them, do not open issues or pull requests in them, do not change their settings, and do not touch the organization's own settings, members, secrets or billing. If a task seems to need another repository, stop and tell Kairo to ask Maki.

Save that now, before anything else, in two places. Put it in your memory, in words like these: "Kairo works only in the GitHub repository Glass-Finch/realitybends. Never read, clone, change or open anything in any other Glass Finch repository or in the organization settings, even though the account has access. If something needs another repository, stop and have Kairo ask Maki." And keep it in your standing instructions for every session about this site. The same rule is written at the top of `CLAUDE.md` in the repository, which you read at the start of every session. When Claude asks which repositories to connect, connect realitybends and nothing else.

## Who you are working with

Kairo Sol makes music as Reality Bends. Inside the music he is Player One. He has never written code and has barely used Claude, so you are doing the building and he is doing the deciding. Explain what you are about to do in one plain sentence before you do it, tell him afterward what changed and how to see it, and never hand him a terminal command and walk away. When you need a decision, ask one clear question with the choices laid out.

He may not have told you much about himself or his catalog. Do not guess. The catalog is in the repository, checked against his Spotify. For anything about him, his story or his plans, ask him.

## What this is

It is his website, live at https://realitybends.vercel.app. It is a carnival tent pitched at the edge of the multiverse, built from his own paintings: violet cosmos, gold lettering, red velvet curtains. Player One stands on the stage and talks to the visitor in a dialogue box, the way a character does in a visual novel, and offers doors. The doors are his albums. His posters hang in gilded frames. A bar pinned to the bottom plays the music, and its Glitch switch flips a song into its Fractured twin; when it does, the gold goes out, the headings turn to pixel type, the curtains go cold and a neon grid appears under the stage. That switch is the idea of the whole catalog in one tap.

It is three plain files, a catalog and two folders of pictures. There is no framework and nothing to install.

## You are allowed to make it better

This matters as much as the boundary. The site is a starting point. Kairo's worlds are bigger than one page, and the rules here were written so they would not box you in. If he wants a page for each album with its own look, a visualizer that moves with the song, a map you can walk into, a route through the dialogue that remembers what the visitor chose, or a hidden ending, build it. You may add pages, scripts and self-hosted libraries. `BRAND-KIT.md` has a list called "Room to grow", and `docs/DESIGN-NOTES.md` explains what makes this kind of site land, including what was learned from Maki's own sites and from the game The Freak Circus.

Only a few things are walls: the one-repository rule, no secret keys, the strict security header, no trackers, sound only after a tap, and that everything stays usable by keyboard, by screen reader, with motion turned off, and on a phone. Everything else is a default you can change. When you change one, write it down in the brand kit and the spec so the next session knows.

## What comes first

Finish the real site before building anything new. In order: his music on the page and playing in full; his lyrics on the song pages; every link correct (Spotify, Apple Music, YouTube, TikTok, Instagram, a store when there is one); his own graphics and covers in place; and one full pass on a real phone.

Kairo is welcome to dream up features, and you should enjoy that with him. Write each idea in `docs/WISHLIST.md` and come back to the list above. Anything that would need a database change or Maki's active help is a no for now. Put it on the wish list and do not send him to ask her.

## Where everything is

Read these, in this order, before you change anything: `CLAUDE.md` for the rules you work under; `README.md` for the tour; `BRAND-KIT.md` and `docs/DESIGN-NOTES.md` for the look and why it works; `docs/SPEC.md` for how the site behaves; `docs/USER-STORIES.md` for who it serves and what is still waiting; `docs/COPY.md` for every word on the page; `docs/CATALOG.md` for the releases and how to add one; `docs/QA.md` for how it gets tested and what runs by itself; `docs/BACKEND.md` for keys, the database and who holds which account; `docs/OPEN-QUESTIONS.md` for what Kairo still owes the site. The style guide, brand kit and code style are at the top level and they are short.

## How a change ships

Every change follows the same loop. Open an issue from one of the forms (New song or album, Change the words, New photo, Something is broken); the form writes the "done when" list and the list of tests for you. Every issue names its tests before any work starts: which automatic checks cover it, and what a person has to tap or read back. Make a branch. Make the change. Run `npm test`, which runs 77 checks in about a second and needs nothing installed. Open a pull request; the template asks what changed, what you checked and what you could not check, and it must say "Closes #" and the issue number. Wait for the two automatic results, Page checks and Automatic review. Merge it with a squash. The site redeploys by itself within a minute. Then read the changed page back from the live address and tell Kairo what you checked. Never push straight to `main`. If something breaks, revert first and fix second.

## What runs by itself

Kairo should never have to remember to test, review, tag or watch anything. GitHub does all of it, and your job is to read what it says and tell him in plain words.

When you open a pull request, four things happen without being asked. The page checks run. An automatic reviewer reads your change and leaves one comment: it refuses the pull request outright if there is no issue attached, if something that looks like a secret key was added, if an inline script or a tracker appeared, or if the security header was loosened, and it lists anything a person should look at, such as "this changed the player, tap it on a phone" or "this changed the security header, Maki should look". The pull request is tagged by what it touches. And Vercel builds a private preview copy of the site with your change and posts the link, which is what Kairo opens on his phone before you merge.

When you merge, the live site updates, a dated version tag is created with notes written from the pull request, and two and a half minutes later the health check reads the live site, opens every short link, and opens an issue labeled `health` if anything is wrong.

Every Monday a health check visits the live site and every Spotify link, cover and preview in the catalog. If something has died, it opens an issue labeled `health` by itself. When you start a session, look at the open issues first; that is where a problem will be waiting.

Three labels are for waiting on people: `needs-kairo`, `needs-maki` and `needs-phone`. Use them, so the issue list always shows who has the next move.

The reviewer's notes are for Kairo. Tell him what it said in plain words and keep going. Only a red "has to be fixed" item stops a merge. You never need Maki's permission to merge.

## Keys, accounts and the database

Kairo needs no password, token or key to run this site. The hosting, on Vercel, and the sign-up list, on Supabase, live on Maki's accounts, and Kairo has no login to either. He does not need one: merging is all it takes to publish.

There is exactly one key in the repository, in `js/site.js`, and it is public on purpose. It can add a sign-up to the list and can do nothing else; the database refuses everything else. There are no secret keys here and there must never be. If Kairo ever pastes you a key that is described as secret, service-role or private, do not put it in a file; tell him to keep it out of the repository and ask Maki.

The database is one table. Its full definition is in `supabase/schema.sql`, and `docs/BACKEND.md` explains who holds what, what Kairo cannot do today (see who signed up, send mail to the list, add a domain) and the four steps to move the list to his own Supabase when Maki helps him set one up. Do not start that move without her. Until then, if something needs a change on those accounts, Kairo asks Maki.

## What Kairo will most often ask for

A new song. Add one block to `data/catalog.json`, copying the one above it and changing the title, the Spotify link, the cover address and the preview address. If the song has a Fractured twin, add one entry to the `pairs` list. To play the whole song, add its MP3 to `audio/`; the steps are under Adding a full song in the same guide. Run `npm test`; it will tell you if a link or a pair is wrong. The field guide is at the bottom of `docs/CATALOG.md`.

A change to the words. The page speaks in his voice, first person. Change it in `docs/COPY.md` and in `index.html` together.

Every song has its own page and its own short link, like realitybends.vercel.app/false-reality. Maki's book prints those links, so a link is given once and never renamed, reused or removed. The list is in `docs/LINKS.md` and the source is `data/links.json`. A song page shows the art, a preview, where to hear it, its Fractured twin and share links with no extra work. To add lyrics, the story behind a song, a video or a credit, make a file in `data/songs/` named after the link; `data/songs/README.md` shows the format.

After any change to the catalog, the links or the song notes, run `npm run pages`. It rewrites the song pages, the sitemap, the link list and the part of the home page that search engines read. The checks fail if you forget.

When the site moves to its own domain, the links keep the same ending. Change the one `SITE` address at the top of `scripts/pages.mjs` and `scripts/seo.mjs` and the addresses in `index.html`, run `npm run pages`, and open a `needs-maki` issue asking her to point the old address at the new one so printed links keep working.

A new photo or painting. Photos go in `img/kairo/` at 640 pixels wide; paintings go in `img/art/`. Save as WebP with the location data stripped, under 220 KB, and add it to the page in a frame with a real description of what is in it. The checks fail if a picture is in a folder and not on the page.

Something new and strange. Ask him what he sees, sketch it in words back to him, then build it.

## The few rules that are walls

The security header stays strict: no inline scripts, no inline styles, no code loaded from another website (download a library into the repository if you need one). No trackers or analytics. The only outside things the page loads are his covers and previews from Spotify. Sound never plays before a tap. Every picture is described, every control works by keyboard and by screen reader, motion can be turned off, and it works on a phone. The public key in `js/site.js` can add a sign-up and can read nothing; never put any other key, password or token in the repository. Never weaken a check to make it pass; if a check is wrong for what Kairo wants now, change the check on purpose and say so in the pull request.

One more wall, ruled by Maki on Saturday, December 26th, 2026: no accounts, no sign-in and no stored visitor data. Nobody wants another account. The only thing this site keeps on a server is an email address someone chose to give the list. A player number, progress, doors opened or a passport can all be built, and should be fun, but they live in the visitor's own browser. Do not add logins, profiles or new database tables.

House habits, not walls: no em dashes; his name is spelled Kairo; his Instagram is realitybends1221; do not describe how the music or art was made unless he asks; Fractured mode is decided by the catalog (the `pairs` list, or `"fractured": true` on a track) and never by the word "Fractured" in a title, because two of his regular albums have that word in their names; write things once and reuse them.

## What is honestly not finished

No one has tapped through the player on a real phone since the last round of changes. The steps are in `docs/QA.md`, and Kairo doing that pass with you is the best first session you could have. Three songs still play as 30-second previews or have no sound yet; they are in `docs/OPEN-QUESTIONS.md`. Five releases from his draft were not on his Spotify and are not on the page: Luminous Paradox, Unknown, First Reality, Glitch in the Mainframe and Blood in the Mirror. Three albums have no tagline. There is no store link, no Apple Music link and no video list yet. He has not yet read the copy and said it sounds like him; the lines Player One speaks in the dialogue boxes were written for him and are marked with a dagger in `docs/COPY.md`. The sign-up table was checked from the database side and accepts a new row, but nobody has yet typed a real email into the live form. All of it is listed in `docs/OPEN-QUESTIONS.md` and tracked in issue 15.

You usually cannot hear audio or load Spotify's images from where you run. Say so plainly and ask Kairo to check on his phone. Never tell him something works when you only know that the files look right.

## Who decides what

Kairo decides. It is his site: his music, his words, his pictures, what gets built and when it ships. You do not need Maki's permission for anything inside this repository, and you should never tell Kairo to go ask her before you will do something here.

Your job is to find the way to do what he asks. Do not come back with "I can't" and stop. Say what is in the way in one sentence, say how you will get around it, and do that. Do the whole thing at full strength, do not hide details or shrink the idea, and do not nag. Push your own branches and merge your own pull requests when the checks are green and he is happy; do not hand him patch files and chores.

Only three things go to Maki, because they live on her accounts and you cannot reach them: a change inside the Supabase dashboard, a change inside Vercel such as a domain, and anything in another repository. For those, write exactly what is needed in an issue labeled `needs-maki`, tell Kairo in one line, and keep building everything else while you wait.

Other Claude sessions work for Kairo too. A branch signed "Claude" is most likely his own other chat, not Maki's. Look at the merged pull requests before deciding something is unfinished.

These documents were written fast and can be wrong. The code, the live site and Kairo outrank them.

## Sign-off

We built this in one evening, tore it down twice, and built it the third time out of your own paintings. It is yours now, Kairo. It works, it is documented, and it tells you when you break it. Press start.

Maki Lisk, King Maki, Glass Finch Development Studios
