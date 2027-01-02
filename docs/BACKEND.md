# The backend: keys, schema and where things live

Everything this site depends on outside the repository, who holds it today, and what Kairo would need to run it on his own accounts later. The short version: today Kairo needs **nothing** beyond this repository. There is no password, token or key for him to keep.

## What exists

| Thing | What it does | Who holds it today |
| --- | --- | --- |
| **GitHub repository** `Glass-Finch/realitybends` | The site's files, issues, checks and history | Glass Finch. Kairo has access |
| **Vercel project** `realitybends` | Publishes the site. Watches this repository and deploys every merge to `main` | Maki's Vercel team |
| **Supabase table** `realitybends_email_list` | Stores email sign-ups from the Join the party form | Maki's Supabase project |
| **Supabase table** `realitybends_signal` | One row with one number: the visit count. Nothing about who visited. The page can only call `realitybends_visit`, which adds one and answers with the total. Set up Thursday, December 31st, 2026; the page has called it since pull request #215 | Maki's Supabase project |
| **Supabase table** `realitybends_plays` | One row per song with one number: how many times it was played on this site. Nothing about who played it. The page can only call `realitybends_play`, which adds one to one song. Set up Thursday, December 31st, 2026 | Maki's Supabase project |
| **Supabase table** `realitybends_game` | One row a day with five numbers for the game at `/game`: new players, times played, minutes, fights lost, endings reached. Nothing about who played. The page can only call `realitybends_game_tick`, which adds one to one of today's numbers | Maki's Supabase project, once she allows it |
| **Supabase table** `realitybends_scores` | The scoreboard of the game: a made-up name up to 24 characters, a face of 24 by 24 dots and a score, each typed in by choice. The page can only call `realitybends_board`, which reads the best 50, and `realitybends_score`, which adds one run. Links, tags, impossible scores and floods are refused. To take a run off the page, put its number in `hidden` in `data/board.json` | Maki's Supabase project, once she allows it |
| **Supabase function** `realitybends_counts` | Answers with every count the site keeps, as numbers only: visits, sign-ups by day, plays by song. This is how the page, the stats page and Kairo's Claude read the numbers without anybody opening the database. It never answers with an address or a name | Maki's Supabase project |
| **Spotify** | Serves the covers and 30-second previews. No account or key is involved; they are public addresses in `data/catalog.json` | Spotify |

## Keys

There is exactly one key, and it is not a secret.

- **The public sign-up key** is in `js/signal.js` as `KEY`, next to `HOST`, the address of the database. Supabase calls it the anon or publishable key. It is meant to be seen by every visitor's browser. The only thing it can do is add one row to the sign-up table. It cannot read the list, change it or delete from it, because the database refuses.
- **There are no secret keys in this repository and there must never be.** No service-role key, no access token, no password. The automatic review fails any pull request that adds something shaped like one.
- **GitHub Actions needs no secrets.** The workflows use the token GitHub hands them for each run.
- **Vercel needs no environment variables.** The site is plain files.

## The schema

The whole database is the tables and functions in `supabase/schema.sql`: the sign-up list, the one-number visit count, the plays by song, and the functions the page may call. `npm test` checks this page names every one of them. The sign-up list first. Its exact definition is in [`supabase/schema.sql`](../supabase/schema.sql): the columns (`email`, optional `name`, `source`, `created_at`), a format check on the email, one sign-up per address, row level security on, and a single rule that lets the public insert and nothing else.

The weekly health check asks for the list with the public key and raises an issue if anything comes back.

## What Kairo cannot do today, and who to ask

- **See who signed up.** The list is in Maki's Supabase. Ask Maki for an export.
- **Send email to the list.** Nothing sends mail yet. That is a future piece of work and needs a mail service.
- **Add a custom domain, or change hosting settings.** Those are in Maki's Vercel. Ask Maki.

None of these block ordinary work on the site: songs, words, photos and design all ship by merging.

## Moving the sign-up list to Kairo's own Supabase, later

When Kairo has his own Supabase account, the move is four steps, and Maki has said she will help set it up.

1. In the new Supabase project, open the SQL editor, paste `supabase/schema.sql` and run it.
2. In the project's API settings, copy two things: the **project URL** and the **anon (publishable) key**. Never the service-role key.
3. In this repository, change three places and nothing else:
   - `js/signal.js`: `HOST` becomes `<project URL>/rest/v1/`, and `KEY` becomes the new anon key.
   - `vercel.json`: in the security header, the address after `connect-src 'self'` becomes the new project URL.
   - `docs/SPEC.md` and this file: say where the list now lives.
4. Ask Maki to export the existing sign-ups so they can be imported into the new table, then run `npm test` and send a test sign-up from the live page.

Do not start this move without Maki. Until it is done, sign-ups keep landing safely where they are.

## Moving the hosting, later

Kairo would create his own Vercel project, connect it to this repository with production branch `main`, no build command and no output directory, and Maki would disconnect hers. `vercel.json` already carries every setting the site needs. The address in `index.html` (canonical link, share image, structured data), `robots.txt`, `sitemap.xml` and `scripts/smoke.mjs` changes if the domain changes.

## No accounts, no new tables

Maki ruled on Saturday, December 26th, 2026 that this site has no sign-in and stores nothing about visitors beyond the email list. Features like a player number, a passport or saved progress are built in the browser (local storage), with a way to carry them to another device that needs no server, such as a code the visitor copies. No new tables and no login settings are added to the database.

Kairo asked for a visit count on Wednesday, December 30th, 2026. It needs one exception to that ruling: a table with one row and one number. It keeps nothing about a visitor, no address, no time and no place, and the page adds to it once per sitting. The code hides the section until the database answers. It goes live only when Maki says yes and runs that part of `supabase/schema.sql`.

Kairo asked for two more things on Friday, January 1st, 2027: how much his game gets played, and one scoreboard for everybody. They need `realitybends_game` and `realitybends_scores`. The pull request that adds them is merged only on Maki's yes. The game asks the database for nothing until `realitybends_counts` answers with a `game` list, so the page is the same before she runs the file as it is today. A score is worked out in the visitor's browser, so somebody who knows how can send a fake one; the limits keep it under five million and the hidden list takes it down.

**Visits from before the count.** The site never recorded them, so the page starts from zero unless Maki finds a real number in Vercel. If she does, she sets it once: `update public.realitybends_signal set visits = visits + <that number>;`. Never put a guess there.

## Visits are one folded number

The Visits tile on the home page, the signal's route of stars and the Visits tile on `/stats` all call `visits(log, live)` in `js/signal.js`: the pages my host's log counted at its last reading (`data/stats.json`, `pages`) plus what the counter on the page has counted since. If the database does not answer, the host's reading still stands, so the number is never a bare zero. `realitybends_visit` names its row (`where id`); Supabase refuses a public update with no WHERE, and that is what held the counter at zero until Thursday, December 31st, 2026.
