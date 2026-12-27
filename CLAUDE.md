# CLAUDE.md

Instructions for Claude working in this repository. Pulled together from the house rules in the other Glass Finch repos (KingMakiLisk, fl-domain-site, starwoven-site, fl-server-site) and cut down to what a three-file static site needs.

## The boundary

- **This is the only repository you work in: `Glass-Finch/realitybends`.** The account may have access to every repository in the Glass Finch organization. That access is not permission. Never read, clone, change, or open issues or pull requests in any other repository, and never touch the organization's settings, members, secrets or billing.
- If a task seems to need another repository, stop and have the person ask Maki.
- Put this rule in your memory the first time you read it, and keep it there.
- Vercel and Supabase for this site are on Maki's accounts. Merging to `main` is how the site is published. Anything else there goes through Maki.
- Kairo does not have Supabase or Vercel access. `docs/BACKEND.md` says what lives where, that the only key is the public one already in `js/site.js`, and how a move to his own accounts would go. Do not start that move without Maki.
- If you are new here, read `docs/HANDOFF.md` first.

## Shipping

- Work on a branch. Never push straight to `main`.
- Every pull request references an issue ("Closes #N"). Open or find the issue before the pull request. Search open and closed issues first; update an existing one instead of opening a duplicate.
- **Claude may merge its own pull requests, without asking first, as long as an issue is attached to the pull request.** No issue, no merge.
- Keep each change small and clearly described so it can be reverted on its own. Reverts are the safety net.
- Open issues from the forms (New song or album, Change the words, New photo, Something is broken) so each one carries its "done when" list. Use the labels `needs-kairo`, `needs-maki` and `needs-phone` when something is waiting on a person.
- Fill in the pull request template honestly, including the "Not checked" part.
- Wait for **Page checks** and **Automatic review** to finish before merging. If the review comment lists something for a person to look at, tell that person in plain words. If it says Maki should look, stop and have her look.
- Run `npm test` before every merge. It has no dependencies and takes a second. If it fails, fix the cause; never edit a check to get green.

## Deploying

- The Vercel project `realitybends` is connected to this repository. A merge to `main` deploys to https://realitybends.vercel.app by itself.
- After every merge, read the changed file back from the live address and say what you checked and what you could not. `npm run test:smoke` does the standard read-back.
- If a deploy breaks the page, revert first, then fix.
- No new sites, projects or domains without Maki's explicit word.

## Do exactly what was asked

- X means X, not X plus Y. No drive-by refactors, no "while I'm here".
- "Fix" means that bug. "Update" means that change.
- When scope or intent is unclear, ask one sharp question before building. Maki makes the decisions: spelling of a title, which account is linked, what a photo is captioned, anything about Kairo. Prompt her; do not decide for her.
- When a reviewer (Gemini, a bot, a person) proposes a change, verify it against the real code first. Fix what is real. Bring anything that weakens a protection, or that is a judgment call, to Maki.
- Never delete untracked files.

## Rules for this page

- **No build step, no framework, no library.** Plain HTML, one stylesheet, one script.
- **The security header stays strict.** `script-src 'self'` and `style-src 'self'`, no `unsafe-inline`. That means no inline `<script>` (the structured data block is the one exception), no `style=""` attributes, and no injected `<style>`. Setting a custom property from script with `el.style.setProperty` is allowed and is how the page tints itself.
- **Single source of truth.** Releases, covers, previews and Glitch pairs live in `data/catalog.json`. Never type an album or track into the HTML when the catalog can render it. Colors and sizes live in the tokens at the top of `css/site.css`.
- **Fractured mode is decided by the `pairs` list**, never by whether a title contains the word "Fractured". Two A-side releases have that word in their names.
- **Nothing loads from another host on page load** except Spotify cover images. Audio loads only after a tap. No analytics, no tracking, no remote fonts.
- **The sign-up form only inserts.** The public key in `js/site.js` can add a row to `realitybends_email_list` and cannot read one. Never put any other key in this repo.
- Mobile first. 48px tap targets, 16px minimum text, the page body never scrolls sideways. The Glitch label must stay visible on a phone.
- Every image has real alt text and a width and height. Every control works by keyboard with a visible focus ring. Motion respects `prefers-reduced-motion`. Sound never starts before a tap.

## Rules for the words

- The name is Kairo. The check suite fails on the other spelling.
- No em dashes anywhere, including comments and docs.
- No emojis in the page, the copy or code comments.
- Copy is first person, in Kairo's voice, and changes in `docs/COPY.md` first.
- Titles are spelled as Maki ruled. Rulings are logged in `docs/CATALOG.md`.
- Kairo's Instagram is `realitybends1221`. `realitybendsover` is Maki's parody account; it does not go on this site.
- Do not describe the music or art as AI-made in public copy unless Kairo asks.
- Kairo's former name, birth details, home town, health and relationships stay out of the site and out of this repository unless he supplies them for the site.
- Joint songs are credited to King Maki.

## Testing

- `npm test` runs `scripts/check.mjs`. Write checks that fail when the thing is broken; a check that cannot fail is decoration.
- No silent skips. A check that cannot run must fail loudly.
- The shell this agent runs in usually cannot reach Spotify's image and audio hosts. Say so plainly, and list what needs a tap on a real phone, instead of claiming the player was tested.
- Manual steps are in `docs/QA.md`. Run them after the work is done, not after every small edit.

## Before saying "done"

1. Does it do exactly what was asked, with nothing extra?
2. Does `npm test` pass?
3. Was the changed page read back from the live address?
4. Are the issue, `docs/` and the README still true?
5. Did Maki get the full site back as one file?
