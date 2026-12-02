-- One row per user and calendar day for the cycle calendar: whether it was a period day,
-- energy (1-5) and symptoms. A row exists only for days with something logged; the app
-- deletes it when everything is cleared. Phases are estimated in the app from period days.
-- Health data: only the owner can ever read or change it.

create table public.cycle_days (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  period boolean not null default false,
  energy smallint check (energy between 1 and 5),
  symptoms text[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

alter table public.cycle_days enable row level security;

create policy "Users read their own cycle days" on public.cycle_days
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add their own cycle days" on public.cycle_days
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users edit their own cycle days" on public.cycle_days
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own cycle days" on public.cycle_days
  for delete to authenticated
  using ((select auth.uid()) = user_id);
