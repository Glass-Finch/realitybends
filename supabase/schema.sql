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

-- The public can only call this: it adds one play to one song and answers with that song's total.
-- A name that is not shaped like a short link is refused, and the table stops taking new names at four hundred.
create or replace function public.realitybends_play(song text)
returns bigint
language sql
security definer
set search_path = ''
as $$
  insert into public.realitybends_plays (slug, plays)
  select song, 1
  where char_length(song) <= 60 and song ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and ((select count(*) from public.realitybends_plays) < 400
      or exists (select 1 from public.realitybends_plays p where p.slug = song))
  on conflict (slug) do update set plays = public.realitybends_plays.plays + 1
  returning plays;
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
