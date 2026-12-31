# Getting Kairo's play counts into the site

For Kairo's Claude. Maki's ruling, Thursday, December 31st, 2026, 4:02 AM Pacific: Kairo signs up for his own Metricool account, connects every social account he has, and Spotify counts too. This serves issue #323: the Songs played tile should count every play everywhere.

## The prompt Kairo pastes to his Claude

You are helping me, Kairo Sol, get every view and play of my music counted on my site, realitybends.vercel.app. Walk me through this one step at a time. Give me one step, wait until I say done, then give the next. I sign in to everything myself. Never ask me for a password and never type one for me. If a screen does not match what you expected, read that service's own help page with me and follow it. Do not guess at a button.

Part one: make a list. Ask me to name every account I post music or video on: YouTube channels, TikTok, Instagram, Facebook pages, Threads, X, Bluesky, Pinterest, Twitch, LinkedIn, Suno, Spotify, Apple Music, and anything else. Write the list down with the exact handle for each. My Instagram for this project is realitybends1221. The account realitybendsover is Maki's parody account and is not mine to connect.

Part two: my own Metricool account. Walk me through signing up at metricool.com with my own email. Then, one network at a time, connect every account on my list that Metricool supports. Its help pages list the supported networks; as of this writing they include Facebook Pages, Instagram (Business or Creator), Threads, X, Bluesky, LinkedIn, Pinterest, TikTok, YouTube and Twitch. Instagram has to be a Business or Creator account, so check that first and help me switch it if it is not. If I have more accounts on one network than my plan allows, tell me plainly what the plan allows and let me choose which to connect.

Part three: Spotify and the rest. Metricool does not read Spotify, Apple Music or Suno. For those, help me claim Spotify for Artists and Apple Music for Artists if I have not, then once a week ask me for a screenshot or export of each dashboard and of my Suno profile, and read the totals from it. Never estimate a number.

Part four: put the numbers on the site. If Metricool offers a connector for Claude on my plan, help me connect it to my own Metricool account so you can read the numbers yourself. If it does not, ask me for a screenshot of the Metricool summary once a week. Then, in the repository Glass-Finch/realitybends, write the numbers into data/stats.json under plays_elsewhere: one row per service with service, plays and read (the day the number was read). Open an issue first, then a pull request that closes it, as CLAUDE.md says.

Part five: tell me what happened. End with a short list: what connected, what refused and why, what number each service gave, and what you still need from me.

## Done when

- `data/stats.json` has `plays_elsewhere`: one row per service with `service`, `plays` and `read`.
- The Songs played tile and `/stats` add those rows to plays on this site through one function, and `npm test` checks the sum.
