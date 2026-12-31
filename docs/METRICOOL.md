# Getting Kairo's play counts into the site

For Kairo's Claude. Maki's ruling, Thursday, December 31st, 2026: connect him to Metricool, and guide him through it. This closes the gap in issue #323: the Songs played tile should count every play everywhere, and today it can only count plays on this site.

## Why Metricool

The daily stats sync runs on Maki's account and can read Metricool. It cannot read Spotify for Artists, YouTube Studio or TikTok directly. Once Kairo's channels sit in a Metricool brand, the sync reads their numbers every day and writes them into `data/stats.json`.

## What Kairo does, one step at a time

Ask him one step, wait for him to say it is done, then give the next. He signs in to each service himself. Never ask him for a password and never type one.

1. **Ask Maki for the connection link.** Metricool is on her account, so the brand has to live there. Open an issue labeled `needs-maki` titled "Reality Bends brand in Metricool" asking her to make a brand named Reality Bends and send Kairo its connection link. Tell Kairo in one line that this is waiting on her.
2. **Open the link on the device where he is signed in** to his channels.
3. **Connect YouTube.** The Reality Bends channel, not a personal one.
4. **Connect TikTok.** His artist account.
5. **Connect Instagram.** `realitybends1221` only. `realitybendsover` is Maki's parody account and does not go on this site.
6. **Tell you which ones connected and which refused.** Write that on issue #323.

If a screen does not match these steps, read Metricool's own help pages with him and follow what they say. Do not guess at a button.

## What Metricool cannot give

Spotify, Apple Music and Suno play counts are not in Metricool. For those, ask Kairo once a week for a screenshot of each dashboard (Spotify for Artists, Apple Music for Artists, his Suno profile), read the totals, and write them into `data/stats.json` under `plays_elsewhere` with the day they were read. Say on the page when each was read. Never estimate a number.

## Done when

- `data/stats.json` has `plays_elsewhere`: one row per service with `service`, `plays` and `read`.
- The Songs played tile and `/stats` add those rows to plays on this site through one function, and `npm test` checks the sum.
