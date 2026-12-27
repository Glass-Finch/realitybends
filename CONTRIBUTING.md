# Contributing

You want to help Kairo's front door work better. Good. Here is how to do it without making anyone's day worse.

## The short version

1. Find or open an issue. The issue is the spec and carries the acceptance criteria. Search open and closed issues first.
2. Branch off `main`. Make the change small and focused.
3. Match the house style: [CODE-STYLE.md](CODE-STYLE.md) for the code, [STYLE-GUIDE.md](STYLE-GUIDE.md) for any words, [BRAND-KIT.md](BRAND-KIT.md) for anything with a color.
4. Run `npm test`. Then walk the part you touched through [docs/QA.md](docs/QA.md) on a phone-width screen.
5. Open a pull request that says what changed and why, with `Closes #N`.
6. Merge with a squash. Vercel deploys `main` by itself. Read the page back from the live address.

## What a good contribution looks like

- **Small and correct** beats big and sprawling. A fixed alt text is a real contribution.
- **Finishes what it starts.** No `TODO` landmines, no "I'll add the empty state later."
- **Stays in scope.** If the issue is about the Glitch switch, do not also rename the files.

## What is especially welcome

- **A real cheap phone.** The player has been checked in a desktop browser at phone width. It has not been checked by enough thumbs.
- **Screen reader passes.** VoiceOver and TalkBack through the player, the world select and the sign-up.
- **Tracklist checks.** Open an album on Spotify, compare it to [docs/CATALOG.md](docs/CATALOG.md), and correct what is wrong. No code needed.
- **Anything that makes the first tap faster** on cell data.

## Rules for the page

- No build step. Plain files that run from any static server.
- Nothing from another host on page load except Spotify cover images. No analytics, no tracking, no remote fonts or scripts. Audio loads only after a tap.
- The security header stays strict. No inline scripts, no `style=""` attributes.
- Two font families. Colors come from tokens.
- Catalog facts come from `data/catalog.json`.
- Every image has real alt text. Every control works by keyboard and has a visible focus ring.
- Motion respects `prefers-reduced-motion`. Sound never plays before a tap.

## Rules for the words

- First person, Kairo's voice. Copy changes in [docs/COPY.md](docs/COPY.md) first.
- No em dashes anywhere.
- The name is Kairo, with a K.
- Titles are spelled as ruled in [docs/CATALOG.md](docs/CATALOG.md).
- Do not describe the music or the art as AI-made in public copy unless Kairo asks for that.
- Nothing about Kairo's private life goes on the site unless he supplied it for the site.

## What needs Maki or Kairo first

- A new site, hosting project or domain.
- Any photo of Kairo, and any line of his bio.
- Which accounts are linked, how a title is spelled, and anything a reviewer suggests that loosens a protection.
- Store links, prices and anything that takes money.

## Be a person about it

Disagreement is fine and often useful. Cruelty is not. Take the note, fix the thing, move on.

## Licence

Code is **MIT**, so your contribution ships under MIT too. The music, the art, the photos and the writing are Kairo's and are not up for reuse. By opening a pull request you are saying the code in it is yours to give.

## Who to thank

**Kairo Sol** makes the music. **King Maki Lisk** designs and directs the site. **Glass Finch Development Studios** gives the code away for free.
