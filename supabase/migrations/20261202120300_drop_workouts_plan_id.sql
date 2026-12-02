-- Plan membership now lives in plan_workouts, so workouts.plan_id goes.
-- The workouts policy checked plan_id, so it is recreated without that check first.
-- Dropping the column also drops its foreign key and index.

drop policy "Users manage their own workouts" on public.workouts;

create policy "Users manage their own workouts" on public.workouts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

alter table public.workouts drop column plan_id;
