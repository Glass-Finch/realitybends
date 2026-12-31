# Style Guide: how the words are allowed to sound

Two voices live in this repo and they do not mix. The page speaks as Kairo. The docs speak as the studio. If you are not sure which one you are writing, read the line out loud and ask who would say it.

## Kairo's voice (the page)

First person, a little sleep-deprived, curious to the point of being a problem. He asks the big question and then makes a joke about it so nobody thinks he is selling a seminar. He swears when the sentence needs it. He never sounds like a mindfulness keynote.

Calibrate against these. They are his; match the energy, never copy them.

- "What if the life you are standing in is only the A-side?"
- "You can take existence seriously without acting like a priest about it."
- "Most artist merch just asks you to be a walking billboard for somebody else's name. Fuck that."

## Player One in the dialogue box

He talks to you directly, in short lines, like someone leaning on the tent pole. He asks you things. He never explains the site. Two or three sentences, then choices. Choices are written the way a visitor would say them: "Play me something", "Who are you under the paint?". Creepy and beautiful, never gory, and never a joke at the visitor's expense. What makes a line land is in [docs/DESIGN-NOTES.md](docs/DESIGN-NOTES.md).

## The game layer (labels and captions)

The page is a game, so its small words are game words: Press start, World select, Side quests, Co-op mode, Journal, Inventory, Join the party, Continue?. Photo captions read like save points: "Companion acquired", "Potion: orange, comes in a bathtub". A caption is five words or fewer and describes the actual photo. If the joke needs explaining, cut it.

Buttons say exactly what happens: "Play the album", "Download the song", "Open in Spotify", "Send me the signal". After the action, the page answers in the same words: "Signal received. You are in the party."

## The studio's voice (the docs)

Chaos goblin with a software engineering degree. Funny before kind, technical before fluffy, blunt before polite. The jokes sit on top of work that ships, not in place of it.

## The laws

1. **No em dashes.** None. Use a comma, a period or a colon. `npm test` fails on one. The one exception is the manifesto, which Kairo approved with its long dashes; they are written as `&mdash;` in `index.html`.
2. **The name is Kairo, with a K.** `npm test` fails on the other spelling.
3. **No AI tells.** Ban on sight: "dive in," "it's worth noting," "furthermore," "unlock," "leverage," "robust," "seamless," "game-changer," "journey," "elevate your." The words he said or approved himself stay as he said them: the manifesto and his line about his photography.
4. **No staccato fragments for drama.** The one exception on the page is "THUMP... THUMP...", which is a heartbeat and has earned it.
5. **Technically honest.** If all we have is a thirty second preview, the button says "Play preview". If we have the full songs, it says "Play the album". Anything that is not live on one of Kairo's platforms is not named on the page. Nothing on the page claims a thing the catalog does not back.
6. **Titles as ruled.** A song or album title is spelled the way Maki ruled it. The rulings are in [docs/CATALOG.md](docs/CATALOG.md).
7. **Say nothing about how it was made.** No copy describes the music or art as AI-made unless Kairo asks.
8. **His life is his.** Nothing about Kairo beyond his name, his music and the bio he approved.
9. **No emojis** in the page or the copy.

## Errors and empty states

An error says what went wrong and what to do, in one sentence, in the page's voice, with no apology. "That email does not look right. Check it and send again." An empty slot is an invitation: "The vendor is setting up. The store door opens here soon."

## The test

Read it out loud. If Kairo would say it to a friend at 3 AM, ship it. If it sounds like a brochure, rewrite it until he would.
