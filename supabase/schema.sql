-- The whole database for this site: one table, the email sign-up list.
-- This is the schema as it runs today on Maki's Supabase project.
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
