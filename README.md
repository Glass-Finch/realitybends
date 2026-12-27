# Reality Bends

The home of Reality Bends, the music and worlds of Kairo Sol. Inside the music he is Player One.

This repository holds the website: one fast static page where a visitor hears Kairo within three seconds, picks a saga, and can flip a song into its Fractured twin while it plays.

**Status:** planning. No pages are built yet and nothing is deployed. The work is tracked in [Issues](https://github.com/Glass-Finch/realitybends/issues), starting from the [launch tracker](https://github.com/Glass-Finch/realitybends/issues/15).

## What the site is

Six stops, top to bottom:

1. **Hero and the Fracture Player.** A real photo of Kairo split against Player One, and an A/B player that cracks the page from cyan to crimson when a song flips to its Fractured version.
2. **Choose Your Reality.** The sagas and albums. Each one changes the glow of the page.
3. **The Transmission Room.** Videos, standalone songs, and the Reality Bends and King Maki wing.
4. **Behind Player One.** One first-person piece, a few real photos, and a drag mirror between Kairo, Player One and The Observer.
5. **Wear Your Reality.** Merch placed beside the saga it belongs to.
6. **Keep the Signal Alive.** Streaming, social and store links, and a ticket stub in the footer that opens a hidden room.

## How it is built

- Plain HTML, CSS and JavaScript. No build step, no framework, no trackers.
- Fonts are stored in this repository. The page makes no request to another site until a visitor taps play on an embed.
- The catalog lives in one data file, so adding an album is one edit and no code.
- Phone first. Every page works with a keyboard and a screen reader, and honors reduced motion.

## Where things are

| File | What it holds |
| --- | --- |
| [docs/SPEC.md](docs/SPEC.md) | What we are building: structure, design tokens, the Fracture Player, budgets, privacy rules |
| [docs/USER-STORIES.md](docs/USER-STORIES.md) | Who visits and what each of them must be able to do |
| [docs/COPY.md](docs/COPY.md) | The words on the page, in Kairo's first person |
| [docs/CATALOG.md](docs/CATALOG.md) | Sagas, albums and tracklists as known today, with what is confirmed and what is not |
| [docs/OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md) | What we still need from Kairo and from Maki |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How changes ship: branch, issue, pull request |

## Running it

Once pages exist, open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Who made it

Music, lyrics, worlds and characters: Kairo Sol (Reality Bends).
Site: Glass Finch Studios, with King Maki Lisk.

## License

The code is under the MIT license in [LICENSE](LICENSE). The music, lyrics, artwork, photographs, names and characters belong to Kairo Sol and are not covered by that license.
