-- Titiwangsa RSVP — Supabase schema
-- Run this in the Supabase SQL Editor on a fresh project.

-- gen_random_uuid() lives in pgcrypto.
create extension if not exists "pgcrypto";

-- The rsvps table — one row per RSVP submission.
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  coming boolean not null,
  threads_username text not null,
  food text,
  knows_frisbee boolean not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: this is a fun public RSVP wall, so anyone can read & insert.
-- Updates and deletes are NOT allowed from the public anon role (no policy = no access).
alter table public.rsvps enable row level security;

drop policy if exists "Anyone can read rsvps" on public.rsvps;
create policy "Anyone can read rsvps"
  on public.rsvps for select
  using (true);

drop policy if exists "Anyone can submit an rsvp" on public.rsvps;
create policy "Anyone can submit an rsvp"
  on public.rsvps for insert
  with check (
    -- Sanity checks at the DB level too, in addition to the client.
    length(trim(threads_username)) > 0
    and length(threads_username) <= 80
    and (food is null or length(food) <= 200)
  );

-- Make the table broadcast realtime INSERTs so the grass field updates live.
alter publication supabase_realtime add table public.rsvps;
