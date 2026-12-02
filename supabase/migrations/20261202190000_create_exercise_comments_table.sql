-- A comment on one exercise in one logged session ("me costó, poca energía"), written while
-- training. Unlike exercise_notes (a permanent setup note per exercise), it belongs to that day,
-- so it can be read next to the cycle phase. Deleted with its session or its exercise.

create table public.exercise_comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_log_id uuid not null references public.workout_logs (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  comment text not null check (length(trim(comment)) > 0),
  created_at timestamptz not null default now(),
  unique (workout_log_id, exercise_id)
);

create index exercise_comments_user_id_idx on public.exercise_comments (user_id);
create index exercise_comments_exercise_id_idx on public.exercise_comments (exercise_id);

alter table public.exercise_comments enable row level security;

create policy "Users read their own exercise comments" on public.exercise_comments
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add comments to their own sessions" on public.exercise_comments
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.workout_logs l
      where l.id = workout_log_id and l.user_id = (select auth.uid())
    )
  );

create policy "Users edit their own exercise comments" on public.exercise_comments
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own exercise comments" on public.exercise_comments
  for delete to authenticated
  using ((select auth.uid()) = user_id);
