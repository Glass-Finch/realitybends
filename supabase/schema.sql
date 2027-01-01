-- The whole database for this site: the email sign-up list, one number that counts visits, and one number per song that counts plays.
-- Both run on Maki's Supabase project. She allowed the visit count on Thursday, December 31st, 2026.
-- To set the list up on a different Supabase project, paste this file into that project's SQL editor and run it once.
-- It is safe to run twice.

create table if not exists public.realitybends_email_list (
  id bigint generated always as identity primary key,
  email text not null,
  name text,
  source text,
  created_at timestamptz not null default now(),
  constraint realitybends_email_list_email_check
    check (char_length(email) between 5 and 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint realitybends_email_list_name_check
    check (name is null or char_length(name) <= 120),
  constraint realitybends_email_list_source_check
    check (source is null or char_length(source) <= 60)
);

-- One sign-up per address, whatever the capital letters.
create unique index if not exists realitybends_email_list_email_key
  on public.realitybends_email_list (lower(email));

-- Row level security on, and the only thing the public may do is add a row.
alter table public.realitybends_email_list enable row level security;

revoke all on public.realitybends_email_list from anon, authenticated;
grant insert (email, name, source) on public.realitybends_email_list to anon, authenticated;

drop policy if exists "anyone can sign up" on public.realitybends_email_list;
create policy "anyone can sign up"
  on public.realitybends_email_list
  for insert
  to anon, authenticated
  with check (true);

-- There is deliberately no select, update or delete policy.
-- The page can add a sign-up and can never read the list.
-- The owner of the Supabase project reads the list in the dashboard's table editor.

-- The visit count: one row with one number. It holds nothing about who visited, when or from where.
create table if not exists public.realitybends_signal (
  id boolean primary key default true check (id),
  visits bigint not null default 0 check (visits >= 0)
);
insert into public.realitybends_signal default values on conflict do nothing;

-- The public cannot read or change the table. It can only call this function, which adds one visit
-- (or none, for a page that only wants to show the number) and answers with the total.
alter table public.realitybends_signal enable row level security;
revoke all on public.realitybends_signal from anon, authenticated;

create or replace function public.realitybends_visit(arrive boolean default true)
returns bigint
language sql
security definer
set search_path = ''
as $$
  -- Supabase refuses an update from the public that has no WHERE, even one on a single row.
  update public.realitybends_signal set visits = visits + arrive::int where id returning visits;
$$;
revoke all on function public.realitybends_visit(boolean) from public;
grant execute on function public.realitybends_visit(boolean) to anon, authenticated;

-- Play counts: one row per song with one number. It holds nothing about who played it, when or from where.
-- Maki allowed it on Thursday, December 31st, 2026.
create table if not exists public.realitybends_plays (
  slug text primary key check (char_length(slug) <= 60 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  plays bigint not null default 0 check (plays >= 0)
);
alter table public.realitybends_plays enable row level security;
revoke all on public.realitybends_plays from anon, authenticated;

-- Every song is listed here once, at zero. `npm test` fails if a song in data/links.json is missing from this list.
insert into public.realitybends_plays (slug) values
  ('infinity'),
  ('feels-home'),
  ('feels-home-fractured'),
  ('feels-home-0'),
  ('observers-laugh'),
  ('freakshow'),
  ('ringmaster'),
  ('carousel'),
  ('milenko'),
  ('clown'),
  ('static'),
  ('find-you'),
  ('whos-dreaming'),
  ('parallax'),
  ('parallax-fractured'),
  ('echoes-tomorrow'),
  ('echoes-tomorrow-fractured'),
  ('static-gods'),
  ('dead-gods'),
  ('zero-point'),
  ('ghost-frequency'),
  ('observer'),
  ('observed'),
  ('event-horizon'),
  ('false-dawn'),
  ('quantum-heart'),
  ('ghost-heart'),
  ('reality-bends'),
  ('reality-breaks'),
  ('ascension-protocol'),
  ('descent-protocol'),
  ('last-parallax'),
  ('loop'),
  ('fracture-theory'),
  ('parallel-self'),
  ('hostages'),
  ('first-signal'),
  ('second-heartbeat'),
  ('gates-open'),
  ('carnival-fractures'),
  ('riddle-dead'),
  ('laughing-static'),
  ('cotton-candy'),
  ('midnight-massacre'),
  ('last-laugh'),
  ('admit-one'),
  ('false-reality'),
  ('false-reality-fractured'),
  ('timeline-remembers'),
  ('timeline-remembers-fractured'),
  ('destiny'),
  ('destiny-player'),
  ('destiny-player-fractured'),
  ('destiny-player-fractured-2'),
  ('destiny-player-fractured-3'),
  ('player-one'),
  ('carnival-awakens'),
  ('living-paradox'),
  ('whisper'),
  ('signal'),
  ('beyond-infinity'),
  ('unknown'),
  ('unknown-fractured'),
  ('reality-isnt-fixed'),
  ('tunnel-vision'),
  ('red-pill'),
  ('wake-up'),
  ('keep-moving'),
  ('unbreakable'),
  ('group-7'),
  ('gravity'),
  ('fractured-timeline'),
  ('fractured-timeline-fractured'),
  ('neon-souls'),
  ('beyond-veil'),
  ('singularity'),
  ('infinite'),
  ('electric-reverie'),
  ('neon-alchemy'),
  ('quantum-whispers'),
  ('fractal-mirage'),
  ('celestial-echo'),
  ('astral-crucible'),
  ('veil-echoes'),
  ('chrome-serpent'),
  ('hologram-heart'),
  ('infinite-dawn'),
  ('echo-chamber'),
  ('fragmented-reality'),
  ('fragmented-reality-fractured'),
  ('remembers-me'),
  ('remembers-me-fractured'),
  ('half-halo'),
  ('the-angle'),
  ('the-angle-fractured'),
  ('starforged'),
  ('super-saiyan'),
  ('my-way'),
  ('parallel-mirror'),
  ('parallel-mirror-fractured'),
  ('unknown-alternative'),
  ('leap-to-suite'),
  ('a-year-ago'),
  ('manifest'),
  ('rising-sun'),
  ('control'),
  ('fly'),
  ('change'),
  ('be-someone'),
  ('find-my-way'),
  ('free-me'),
  ('first-reality'),
  ('let-there-be-light'),
  ('big-bang'),
  ('building-blocks'),
  ('string-theory'),
  ('quantum-mechanics'),
  ('general-relativity'),
  ('evolution'),
  ('digital-creation'),
  ('computer-code'),
  ('original-equation'),
  ('genesis-protocol'),
  ('first-observer'),
  ('first-fracture'),
  ('first-prisoner'),
  ('forgotten-creator'),
  ('unwritten-contract'),
  ('gates-beyond'),
  ('never-left'),
  ('final-ticket'),
  ('seventeenth-heartbeat'),
  ('identity-theft'),
  ('reality-bleeds'),
  ('false-god'),
  ('autopsy'),
  ('original-sin'),
  ('beneath-static'),
  ('devil-in-my-code'),
  ('thump-thump'),
  ('bard'),
  ('programmer'),
  ('escape-paradox'),
  ('showdown'),
  ('elephant-in-the-mainframe'),
  ('nine-tits'),
  ('goddess-got-bored'),
  ('unbabysat'),
  ('structural-regret'),
  ('static-fractured'),
  ('big-bang-plus-one'),
  ('hoedown'),
  ('makimas'),
  ('immaculate-navel')
on conflict (slug) do nothing;

-- The public can only call this: it adds one play to a song already on the list and answers with that song's total.
-- Any other name changes nothing and answers with nothing, so nobody can add a row or fill the table.
create or replace function public.realitybends_play(song text)
returns bigint
language sql
security definer
set search_path = ''
as $$
  update public.realitybends_plays set plays = plays + 1 where slug = song returning plays;
$$;
revoke all on function public.realitybends_play(text) from public;
grant execute on function public.realitybends_play(text) to anon, authenticated;

-- Every count the site keeps, as numbers only: visits, sign-ups by day, plays by song.
-- It never answers with an address, a name or a row of the list.
create or replace function public.realitybends_counts()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'visits', (select visits from public.realitybends_signal where id),
    'signups', (select count(*) from public.realitybends_email_list),
    'signup_days', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d), '[]'::jsonb)
      from (select (created_at at time zone 'America/Los_Angeles')::date as d, count(*) as n
            from public.realitybends_email_list group by 1) x),
    'plays', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'plays', plays) order by plays desc, slug), '[]'::jsonb)
      from public.realitybends_plays)
  );
$$;
revoke all on function public.realitybends_counts() from public;
grant execute on function public.realitybends_counts() to anon, authenticated;
