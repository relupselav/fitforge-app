-- Display order of the exercises inside a workout.

alter table public.workout_exercises
  add column position integer not null default 0;
