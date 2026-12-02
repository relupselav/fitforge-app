-- Editing or deleting a routine keeps the logs and sets done with it.

alter table public.workout_logs drop constraint workout_logs_workout_id_fkey;
alter table public.workout_logs
  add constraint workout_logs_workout_id_fkey
  foreign key (workout_id) references public.workouts (id) on delete set null;

alter table public.sets drop constraint sets_workout_exercise_id_fkey;
alter table public.sets
  add constraint sets_workout_exercise_id_fkey
  foreign key (workout_exercise_id) references public.workout_exercises (id) on delete set null;
