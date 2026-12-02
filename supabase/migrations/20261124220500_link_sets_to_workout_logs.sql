-- Performed sets belong to a logged session, which records its duration.

alter table public.workout_logs add column duration_seconds integer;

alter table public.sets
  add column workout_log_id uuid references public.workout_logs (id) on delete cascade,
  add column exercise_id uuid references public.exercises (id) on delete set null,
  add column created_at timestamptz not null default now();
