# Song notes

One file per song, named after the song's short link: the notes for realitybends.vercel.app/false-reality go in `false-reality.md`. The links are listed in `docs/LINKS.md`.

A song page works with no file here. It shows the art, the song (or its preview), where to hear it, its twin and the share links. A file adds the words, the story and the video.

Copy `_template.md`, rename it, fill in what you have and delete what you do not. Then run `npm run pages` and commit.

```
---
video: https://youtu.be/XXXXXXXXXXX
credit: Reality Bends & Maki
---

## Behind the music

Why the song exists. A blank line starts a new paragraph.

## Lyrics

One line per line.
A blank line starts a new verse.
```

- Videos are normally typed in `data/videos.json`. A `video` line here wins over it.
- `video` must be a full YouTube address (youtu.be or youtube.com). Anything else is ignored. It loads only after the visitor taps Play the video.
- `credit` replaces the line under the title. Leave it out and it says Reality Bends. Joint songs say `Reality Bends & Maki`, exactly.
- Only post lyrics Kairo has approved for the site.
- Every song has a lock that opens with one word from a lyric. When a sheet with a lock line in it changes, `npm test` says so; set the lock again with `npm run lock` in the same pull request.
