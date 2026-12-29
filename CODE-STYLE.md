# Code Style: how the code is allowed to look

House rules for every Glass Finch repo, with the parts that are specific to this one marked. Where [CLAUDE.md](CLAUDE.md) says something different, that file wins.

## The two commandments

1. **No tech debt.** If a feature needs error handling, an empty state or a keyboard path, build it now. No "v2," no placeholder `TODO` graveyards. If a piece of plumbing is required for the feature to work, it is part of the feature.
2. **Ask first, do not fix later.** When intent or scope is unclear, ask one sharp question before you write a hundred lines in the wrong direction.

## Keep it lean

- **No dead code.** Unused means deleted.
- **No bloat.** No helper that is used once, no abstraction built to be admired.
- **Do not repeat yourself.** Two rules that draw the same frame become one token. Two functions that build the same element become one. Every written page gets its head, menu and footer from `frame()` in `scripts/pages.mjs`. A value that appears in the HTML and the catalog lives in the catalog.
- **Comments explain _why_, never _what_.**
- **One source of truth.** Releases live in `data/catalog.json`. Colors, type sizes and spacing live in the tokens at the top of `css/site.css`. Import, do not copy.

## This repo: HTML

- Semantic first: one `<h1>`, sections with headings, real `<button>` for anything that acts and real `<a>` for anything that goes somewhere.
- No `style=""` attributes and no inline `<script>`. The security header forbids both and `npm test` checks for them.
- Every `<img>` has `alt`, `width` and `height`. Everything below the title screen is `loading="lazy"`.
- Every form field has a `<label>` tied to it by `for` and `id`.

## This repo: CSS

- Tokens first. A component never carries a raw hex color; it uses `var(--signal)`, `var(--fracture)`, `var(--era)` and friends. The brand colors are in [BRAND-KIT.md](BRAND-KIT.md).
- The page changes mood by flipping one class (`.fractured` on the root) or one custom property (`--era`). Do not restyle components one by one.
- Mobile first: base rules are the phone, `min-width` queries add the desktop.
- Layout with grid and flex and `gap`. Every grid or flex child that holds text gets `min-width: 0`.
- Watch specificity. Two classes that both set padding on the same element is how spacing disappears.

## This repo: JavaScript

- Plain modules and no libraries, `const` by default. Anything two scripts need lives in `js/shared.js`. If a feature needs a library, self-host it and say why in the pull request.
- `camelCase` for variables and functions. Booleans read like questions: `isFrac`, `hasTwin`, `wasPlaying`. Functions are verb plus noun: `showQuest`, `load`.
- Build DOM with `createElement` and `textContent`. Never `innerHTML` with catalog data.
- Titles are compared through `key()` in `js/shared.js` (trimmed, lower case), so a capital letter never breaks a Glitch pair.
- Fractured mode comes from the `pairs` list. Never from a regular expression on the title.
- Every `fetch` and every `audio.play()` has a failure path that tells the person what happened and what to do, in the page's own voice.
- No `alert`, no `confirm`, no `console.log`.

## Accessibility

- Semantic elements first; ARIA only where an element cannot say it by itself.
- Every control has a name, a keyboard path and a visible focus ring.
- Text that types or animates is also present whole for a screen reader (see the `.sr` pattern in the dialogue box).
- Never rely on color alone: the Fractured state also changes words, shapes and the switch's reported state.
- `prefers-reduced-motion` stops motion. `forced-colors` gets plain text where there was a gradient.

## Cross-platform

- Phone first. Test at 320px, 390px and a wide desktop.
- New CSS goes behind `@supports` with a plain version underneath.
- Keep `-webkit-` prefixes for `background-clip`, `mask` and `backdrop-filter`.
- Touch has no hover: anything a hover reveals must be reachable another way. Hover-only decoration sits inside `@media (hover:hover)`.
- Respect `env(safe-area-inset-*)` on anything fixed to an edge.
- Audio starts inside the tap handler, or iPhones will refuse it.

## Errors

- Handle them where they happen and never swallow them silently.
- User-facing error copy follows the [style guide](STYLE-GUIDE.md): plain, specific, tells the person what to do next. "That preview did not load. Hear it on Spotify."

## Tests

- `npm test` runs `scripts/check.mjs`: no dependencies, real files, no mocks.
- A test that cannot fail is decoration. Each check names the rule it guards.
- Specific assertions. Count the worlds; do not just check that there are some.
- No silent skips.

## Git

- Work on a branch, open a pull request that closes an issue, merge with a squash. Never push to `main`.
- Stage the files you mean to stage.
- Commit messages say what changed and why, in plain words.
- Never commit a secret. The only key in this repo is the public sign-up key, which can insert one kind of row and read nothing.

## The look of the thing

Front end work follows the [brand kit](BRAND-KIT.md). Mobile first, 48px tap targets, 16px minimum font so phones do not zoom. Accessible by default: labels tied to inputs, visible focus, reduced motion respected. Pretty that a screen reader cannot use is not pretty, it is broken.
