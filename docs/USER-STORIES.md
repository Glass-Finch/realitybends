# User stories

Each story names who is visiting, what they are trying to do, and how we will know it works. The acceptance checks here are the ones the issues point back to.

## The people

| Who | Where they come from | What they have |
| --- | --- | --- |
| **The Scroller** | A TikTok or a YouTube short | A phone, cell data, ten seconds |
| **The Listener** | Spotify or Apple Music, already a fan of one album | A favorite saga and curiosity |
| **The Carnival Kid** | Horrorcore circles, The Fractured Carnival | A taste for the dark and the funny |
| **The Hotel Guest** | King Maki's site or Hotel Deadland | Knows Kairo as a character first |
| **The Booker** | An email, a gala, a playlist pitch | A deadline and a need for facts |
| **The Buyer** | A link in a bio | A wish to own the hoodie |
| **Kairo** | His own phone | New music, no patience for code |

## Stories

### 1. Hear him first
As the Scroller, I want sound right away, so I can decide whether to stay.

- [ ] A play control is visible without scrolling on a 375 pixel wide screen.
- [ ] Sound starts within three seconds of the tap on a 4G connection.
- [ ] Nothing plays before I tap.
- [ ] The song title and artist name are on screen while it plays.

### 2. Flip the song
As the Scroller or the Listener, I want to flip a song into its Fractured twin, so I can feel what "Reality Bends" means without reading about it.

- [ ] A switch labeled Normal and Fractured sits on the player.
- [ ] Flipping it changes the song and the page accent from cyan to crimson.
- [ ] With preview clips, the twin picks up at the same moment in the song.
- [ ] The switch works by keyboard and tells a screen reader which side is on.
- [ ] With reduced motion on, the color changes with no animation.

### 3. Take it to my own app
As the Listener, I want the full song or album in the app I already use.

- [ ] Every released album has links to Spotify, Apple Music and YouTube.
- [ ] Links open the album itself, not a search.
- [ ] One tap from the player reaches the full version of the song that is playing.

### 4. Find the saga a song belongs to
As the Listener, I want to see how the albums fit together, so I know what to play next.

- [ ] Every saga and album has a card with its name, a line about it and its cover.
- [ ] Opening a card shows the tracklist in order, with titles exactly as released.
- [ ] Songs with a Fractured twin show a link to it.
- [ ] Work that is not released shows as a locked door and is not called an album that exists.

### 5. Walk into the Carnival
As the Carnival Kid, I want a way straight into The Fractured Carnival, so I am not made to read about quantum physics first.

- [ ] "Enter the Carnival" is one of the three doors in the hero.
- [ ] The Carnival card turns the page violet.
- [ ] The Carnival's tracklist and videos are reachable in two taps from the top.

### 6. Watch
As any visitor, I want to watch the videos without the page crawling.

- [ ] Videos are grouped as Canon Sagas, Standalone Transmissions, and Reality Bends and King Maki.
- [ ] Each video shows a poster and loads the player only when tapped.
- [ ] Before a tap, the page has made no request to a video host.

### 7. Cross between the two worlds
As the Hotel Guest, I want to find the songs Kairo made with King Maki, and get back to the hotel.

- [ ] The King Maki wing lists the joint songs with their full bracketed titles.
- [ ] A door links to Hotel Deadland on Maki's site.
- [ ] Maki appears in her own colors: blacklight violet, lime and kelp.

### 8. Meet the man
As the Booker or a curious Listener, I want to know who Kairo is in a minute.

- [ ] One bio, in first person, under 350 words.
- [ ] Three to five present-day photos he chose.
- [ ] The drag mirror between Kairo and Player One works by touch, mouse and arrow keys.
- [ ] Nothing about his private life appears that he did not supply for the site.

### 9. Get the facts fast
As the Booker, I want a name, a short description, links and a way to reach him.

- [ ] The artist name, the person's name and one sentence about the music are in the first screen.
- [ ] Links to Spotify, YouTube, TikTok and Instagram are in the footer and work.
- [ ] If Kairo gives a booking address, it is shown as selectable text.

### 10. Buy the thing
As the Buyer, I want to get from a piece of merch to its store page.

- [ ] Each item shows a photo, a name and the saga it belongs to.
- [ ] Each item links to its own page in the store.
- [ ] The site never asks for payment details.

### 11. Find the ticket
As a visitor who reads to the very bottom, I want a reward for it.

- [ ] A ticket stub reading `ADMIT ONE: #017` sits in the footer.
- [ ] Tapping it opens a hidden room and the number becomes #117.
- [ ] The hidden room links to Hotel Deadland.
- [ ] The stub is a real button, reachable by keyboard.

### 12. Add a release without a developer
As Kairo, I want to add a new album by editing one file.

- [ ] A new entry in `data/catalog.json` appears on the page with no other change.
- [ ] `docs/CATALOG.md` explains each field in plain words, with one filled-in example.
- [ ] A missing or misspelled field fails a check with a message that names the field.

### 13. Use it without a mouse, or without sight
As a visitor using a keyboard or a screen reader, I want everything on the page.

- [ ] Every control can be reached and used by keyboard, in a sensible order.
- [ ] Every image has alt text that says what it shows.
- [ ] Headings are in order and each stop is a landmark.
- [ ] Text contrast is at least 4.5 to 1 everywhere.

### 14. Share it
As a fan, I want the link to look right when I post it.

- [ ] A shared link shows the title, one line and an image.
- [ ] A link to a saga opens the page at that saga.
