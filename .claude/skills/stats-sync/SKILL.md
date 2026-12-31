---
name: stats-sync
description: Read Kairo's numbers (Vercel host log, the signal count, sign-ups) and fold them into data/stats.json for the /stats page and the daily digest. Use when asked to update, sync, recount or refresh the stats, the signal log or the digest numbers.
---

# Sync the stats

`/stats` draws every number from `data/stats.json`. This skill is how that file is rewritten. One file, one fold, one pull request.

## Who can run it

The counters live on Maki's Vercel and Supabase. A session with her connectors can read them: her daily scheduled task, or her own chat. Kairo's Claude cannot. If you are Kairo's Claude and the numbers look old, say when they were last read (it is in the file) and leave them alone. Never guess a number, and never carry yesterday's number forward under today's date.

## The three counters

1. **Vercel host log.** Project `realitybends`, metric `vercel.cdn_request.count`, aggregation `count`, filter `environment:production`, from the `since` date in the file to now. Read it six ways, and every way has to add up to the same total:
   - by Pacific calendar day (`days`)
   - by `clientIpCountry` (`countries`)
   - by `httpStatus` (`answers`)
   - by `referrerHostname`: blank is `direct`; other websites are `outside`, with `www.` and `m.` and `l.` folded into the bare name (`sites`); everything else is `inside` (`roads`)
   - by `botName`, named ones only (`robots`)
   - by `requestPath` with `contentType` text/html: the count is `pages`, and the biggest pages are `top_pages`, cut where there is no tie
2. **The signal.** `select visits from public.realitybends_signal;` goes in `signal.visits`.
3. **Sign-ups.** Numbers only, never an address or a name:
   `select to_char(created_at at time zone 'America/Los_Angeles', 'YYYY-MM-DD') as day, count(*) as joined from public.realitybends_email_list group by 1 order by 1;`
   The rows go in `signups.days` and their sum in `signups.total`.

## Plays somewhere else

`npm run plays` reads YouTube, Mureka and Suno from pages anyone can open and rewrites `plays_elsewhere` in the file: `service`, `plays`, `read`. Any session can run it, Kairo's Claude too. Instagram and Facebook come from Kairo's Metricool, through its connector in his Claude: the sum of views over every reel (`IGRE23`, `FBRE10, TikTok TKPO07`), asked for from before the first one. Spotify, Apple Music and anything else behind a sign-in are typed in from Kairo's own dashboards, with the day he read them. **When you rewrite the file, keep this key.** `docs/METRICOOL.md` has the rest.

## The fold

Do not build a second page, a second list or a second chart for a second counter. Maki's site did that and it took a week to undo.

- The page's top number is the host log's total plus the signal's visits, added by the page from the file. The small type under it says how much each counter gave and when it was read.
- A new counter becomes a new key in the same file and a new line under the same top number.
- When two counters measure the same thing, they are added. When they do not, they sit in the same list with their own label. They are never given separate sections.

## Rules for the file

- `read` is the moment of the reading, in UTC. `counter` says who counted.
- A number that could not be read is left out, and the pull request names it and says why.
- No address, no browser string, no visitor id, ever. Countries are two letters.
- Biggest first in every list; days oldest first.

## Shipping it

1. Rewrite `data/stats.json`. Touch nothing else unless the shape of the file changed.
2. `npm test`. The stats checks fail if a breakdown stops adding up.
3. A pull request that closes an issue, with the query behind every number in its body, and a title that swears.
4. After the merge, read `/data/stats.json` back from the live address and compare the total.

## The daily digest

The digest is written from this same file after the sync, never from a second reading: the folded total, yesterday against the day before, sign-ups for the day and the month, the signal count, and what merged. If the file was not rewritten today, the digest says so in its first line.
