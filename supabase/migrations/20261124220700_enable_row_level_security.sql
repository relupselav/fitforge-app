-- Every row is visible only to its owner; the exercise catalogue is shared read-only.
-- `(select auth.uid())` is evaluated once per query instead of once per row.

-- Profiles are created by the sync trigger, not by the client.
drop policy "Allow insert for authenticated users" on public.users;

create policy "Users can read their own profile" on public.users
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile" on public.users
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

alter table public.plans enable row level security;

create policy "Users manage their own plans" on public.plans
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

alter table public.workouts enable row level security;

create policy "Users manage their own workouts" on public.workouts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      plan_id is null
      or exists (
        select 1 from public.plans p
        where p.id = plan_id and p.user_id = (select auth.uid())
      )
    )
  );

alter table public.exercises enable row level security;

create policy "Signed-in users can read exercises" on public.exercises
  for select to authenticated
  using (true);

alter table public.workout_exercises enable row level security;

create policy "Users manage exercises of their own workouts" on public.workout_exercises
  for all to authenticated
  using (exists (
    select 1 from public.workouts w
    where w.id = workout_id and w.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.workouts w
    where w.id = workout_id and w.user_id = (select auth.uid())
  ));

alter table public.workout_logs enable row level security;

create policy "Users manage their own logs" on public.workout_logs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

alter table public.sets enable row level security;

create policy "Users manage sets of their own logs" on public.sets
  for all to authenticated
  using (exists (
    select 1 from public.workout_logs l
    where l.id = workout_log_id and l.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.workout_logs l
    where l.id = workout_log_id and l.user_id = (select auth.uid())
  ));
