# Reality Bends: site specification

Version 1. Written Saturday, December 26th, 2026.

Sources: the draft from Kairo's AI (sixteen sections), the tightened spec Maki sent the same day, and The Reality Bends Protocol, Kairo's own canon briefing of November 30th, 2026. Where they disagree, this document says which one wins and why, and anything still unsettled is in `OPEN-QUESTIONS.md`.

## 1. The job of the site

One visitor, one job: **hear Kairo, then find the world that song came from.**

Success looks like this on a phone, on cell data:

- Sound within three seconds of the first tap.
- One more tap to reach a full album on the visitor's own streaming service.
- The visitor leaves knowing three things: the artist is Reality Bends, the person is Kairo Sol, and songs here have Fractured twins.

The site is not a biography, a lore wiki or a store. Those exist as rooms off the main hall.

## 2. Audience

- People arriving from a TikTok, a YouTube video or a Spotify profile, on a phone, with about ten seconds of patience.
- Listeners who already love one saga and want the rest.
- Fans of King Maki and Hotel Deadland crossing over.
- Bookers, press and collaborators who need a bio, a photo and a way to reach him.
- Kairo himself, who needs to add a release without calling anyone.

## 3. Page structure: six stops

The first draft had nine sections and six interactive toys. This version has six stops and one instrument.

### Stop 1. Hero and the Fracture Player

- A split portrait: a real photo of Kairo on one side, Player One on the other.
- The headline and three lines of copy from `COPY.md`.
- The Fracture Player (section 5).
- Three doors: Play the Signal, Pick a Timeline, Enter the Carnival.

### Stop 2. Choose Your Reality

- One card per saga or album, drawn from `data/catalog.json`.
- Hovering, focusing or tapping a card sets the page's `--era` color.
- Each card opens to its tracklist and carries links to Spotify, Apple Music and YouTube.
- Planned and developing work is shown as locked doors, never as released albums.

### Stop 3. The Transmission Room

- Videos in three shelves: Canon Sagas, Standalone Transmissions, and Reality Bends and King Maki.
- Video embeds are tap-to-load. Until the tap, the visitor sees a poster image stored in this repository and no request goes to YouTube.
- The King Maki wing uses full titles with their bracketed subtitles and links to Hotel Deadland.

### Stop 4. Behind Player One

- One first-person piece. It replaces five overlapping bio sections in the draft.
- Three to five present-day photos Kairo likes. No childhood timeline.
- A drag mirror: slide the crack between Kairo and Player One, or Kairo and The Observer.
- No "AI art" warning labels. The mirror itself shows which image is the man and which is the avatar. This also follows Kairo's own rule that public descriptions leave out references to AI-made music unless he asks for them.

### Stop 5. Wear Your Reality

- Merch shown beside the saga it belongs to, with a link out to the store.
- The site takes no payments and holds no cart.

### Stop 6. Keep the Signal Alive, and the footer

- Streaming, social and store links.
- An optional way to support the music, if Kairo wants one.
- A ticket stub, `ADMIT ONE: #017`. Tapping it opens the hidden room and the door to Hotel Deadland. The number becomes #117 on the way through.
- Links to Maki's sites and socials, as on every Glass Finch page.

## 4. Design system

### The idea

A signal on a dark screen that cracks. The shell stays nearly colorless so that each saga can pour its own color into it, and so the one loud moment, the fracture, has room to land.

### Color

Shell tokens:

| Token | Value | Use |
| --- | --- | --- |
| `--void` | `#050509` | Page background |
| `--surface` | `#0B1020` | Cards and drawers |
| `--ink` | `#F2F5FF` | Text |
| `--muted` | `#9FB0C7` | Secondary text, metadata |
| `--signal` | `#36F5FF` | Portal Cyan. Links, focus rings, the player at rest |
| `--fracture` | `#FF304F` | Heartbeat Red. The player and page accent when fractured |

Era tokens. One variable, `--era`, set by the saga in view:

| Saga | `--era` |
| --- | --- |
| Parallax | `#008CFF` |
| Parallax: Fractured | `#DC163F` |
| The Fractured Carnival | `#AD50FF` |
| The Resonance Saga | `#F5BE61` |
| Luminous Paradox | `#32EBD0` |
| Reality Bends and King Maki | `#B6F24A` with `#FF6FB5` |

Rules: body text is always `--ink` on `--void` or `--surface`. Era colors are for glows, borders, large type and icons, and each is checked for contrast before it carries any text. The site is dark only, by choice, and sets `color-scheme: dark`.

In the King Maki wing, Maki is dressed in her own colors: blacklight violet, lime and kelp. Not pink over black.

### Type

Three families in the page, all stored in the repository as `woff2`:

| Role | Family | Notes |
| --- | --- | --- |
| Display and controls | Space Grotesk, 700 and 800 | Headlines, buttons, door labels |
| Prose | Plus Jakarta Sans, 400 and 600 | Body copy, 65 characters wide at most |
| Signal | IBM Plex Mono, 400 and 500 | Track numbers, times, coordinates, the ticket |

Cinzel, Creepster, Permanent Marker and Orbitron stay inside album artwork. They are never loaded by the page.

### Motion and sound

- One heartbeat line, an SVG pulse at 60 beats per minute, between major stops.
- One orchestrated moment: the fracture. Everything else is still.
- `prefers-reduced-motion` removes the pulse and turns the fracture into a plain color change.
- Nothing plays until the visitor taps.

## 5. The Fracture Player

The one instrument on the page.

**What it does.** Plays a song. A toggle labeled Normal and Fractured switches to the song's Fractured counterpart at the same position in time, and flips the page accent from `--signal` to `--fracture`.

**Launch pairs,** subject to what Kairo has ready:

- The Observer and The Observed
- Quantum Heart and Ghost Heart
- Reality Bends and Reality Breaks
- I Found You in the Static and its Fractured version
- Hologram Heart and its Fractured version

**Audio source.** This is an open decision. Two ways to build it:

1. **Preview clips in the repository.** Kairo supplies 30 to 60 second clips of each pair. The crossfade is exact, it works offline, and no outside request is made. This is the version that matches the spec.
2. **Streaming embeds.** No files needed, but two embeds cannot be crossfaded or kept in time, and each one calls another company's servers.

**Decided December 26th, 2026:** full songs stored in the repository, under `audio/`. The flip keeps its place in the song. Until a song's file is added, the player shows the pair, the switch still cracks the page, and the play button waits.

**Requirements.**

- A real `<audio>` element with visible play, pause, seek and volume.
- The toggle is a switch control with a text label, operable by keyboard, and announces its state to a screen reader.
- Shows title, saga and a link to the full song on Spotify, Apple Music and YouTube.
- Under 15 KB of script, no libraries.

## 6. Content and data

- `data/catalog.json` is the single list of sagas, albums, tracks, pairs, links and era colors. Pages render from it.
- Every track entry may carry a `fracturedOf` or `fracturedBy` reference, which is how the player finds a twin.
- Every album carries a `status`: `released`, `developing` or `planned`. Only `released` albums get streaming links.
- Spotify is the reference for what is released and how titles are spelled.
- `docs/CATALOG.md` is the human-readable version and records what is confirmed.

## 7. Performance budget

| Measure | Budget |
| --- | --- |
| Page weight on first load, without audio | 400 KB |
| Fonts | 150 KB total |
| Hero image | 120 KB, WebP or AVIF, with width and height set |
| JavaScript | 40 KB total, no framework |
| Largest Contentful Paint on a mid-range phone on 4G | under 2.5 seconds |
| Third-party requests before a tap | zero |

Album covers and photos are lazy-loaded below the hero.

## 8. Accessibility

- Works at 320 pixels wide with no sideways scroll.
- All controls reachable and usable by keyboard, with a visible focus ring in `--signal`.
- Text contrast of at least 4.5 to 1.
- The drag mirror also works with arrow keys and has a text alternative.
- Videos carry captions where Kairo has them. Lyrics are offered as text where he wants them shown.
- Tap targets are at least 44 pixels.

## 9. Privacy and what stays off the site

- No analytics, cookies or tracking in version 1.
- One sign-up form. It asks for an email and an optional name, sends them to a table in Maki's Supabase project only when the visitor presses the button, and the public key can add a row but cannot read the list.
- Kairo's former name, his birth details, his home town, his health history and his relationships do not appear anywhere on the site or in this repository's public files unless he supplies them for the site himself.
- Photos of Kairo are used only when he sends them for this purpose.
- No contact form in version 1. A contact address is shown as text only if Kairo provides one for bookings.

## 10. Search and sharing

- One `<title>` and description per page, written by hand.
- Open Graph and Twitter card images at 1200 by 630.
- `MusicGroup` structured data with `sameAs` links to his Spotify, YouTube, TikTok and Instagram.
- `sitemap.xml`, `robots.txt` and a canonical URL once the domain is known.

## 11. Hosting

Vercel, on Maki's team, connected to this repository so a merge to `main` publishes. The page carries `noindex` until Kairo has approved the copy and the photos; removing it is part of launch.

## 12. Out of scope for version 1

- The six-archetype personality quiz, the constellation graph, nested mirror portals and the portrait switcher from the first draft. They can come back one at a time if the site earns them.
- A store, cart or checkout.
- A blog, a newsletter or accounts.
- Any album marked developing or planned, beyond a locked door.

## 13. Done means

Version 1 is done when every issue under the launch tracker is closed, the page passes the budgets in section 7 and the checks in section 8 on a real phone, and Kairo has read every word of copy and looked at every photo.
