# How changes ship

## The loop

1. Find or open an issue. The issue is the spec. It has acceptance criteria written as checkboxes.
2. Work on a branch. Never push straight to `main`.
3. Open a pull request that says `Closes #N`.
4. Check the work against the acceptance criteria, on a phone-width screen, before merging.
5. Merge with a squash. Keep each change small enough to revert on its own.

One piece of work is one issue. Search open and closed issues before opening a new one, and add to an existing issue instead of making a duplicate.

## Rules for the page

- No build step. The page is plain files and runs from any static server.
- No third-party request on page load. No analytics, no tracking pixels, no fonts or scripts from another host. Embeds load only after a tap.
- Three font families in the page, no more. See `docs/SPEC.md`.
- Colors come from the tokens in `docs/SPEC.md`. No one-off hex values in components.
- Catalog facts come from `data/catalog.json`. Do not type album or track names into the HTML by hand.
- Every image has real alt text. Every control works by keyboard and has a visible focus ring.
- Motion respects `prefers-reduced-motion`. Sound never plays before a tap.

## Rules for the words

- First person, Kairo's voice. The copy lives in `docs/COPY.md` and changes there first.
- No em dashes anywhere: not in copy, titles, alt text, comments or docs.
- Song and album titles are written exactly as released, brackets and all.
- The name is Kairo. Not Cairo.
- Do not describe the music or the art as AI-made in public copy unless Kairo asks for that.
- Nothing about Kairo's private life goes on the site unless he supplied it for the site. See the privacy section of `docs/SPEC.md`.

## What needs a person first

- Anything that goes live: creating a hosting project, attaching a domain, a first production deploy.
- Any photo of Kairo, and any line of his bio.
- Store links, prices and anything that takes money.
