-- Indexes on the foreign keys used by the policies, joins and ordered lists.

create index plans_user_id_idx on public.plans (user_id);

create index workouts_user_id_idx on public.workouts (user_id);
create index workouts_plan_id_idx on public.workouts (plan_id);

create index workout_exercises_workout_id_idx on public.workout_exercises (workout_id, position);
create index workout_exercises_exercise_id_idx on public.workout_exercises (exercise_id);

create index workout_logs_user_id_date_idx on public.workout_logs (user_id, date desc);
create index workout_logs_workout_id_idx on public.workout_logs (workout_id);

create index sets_workout_log_id_idx on public.sets (workout_log_id);
create index sets_exercise_id_idx on public.sets (exercise_id, created_at desc);
create index sets_workout_exercise_id_idx on public.sets (workout_exercise_id);
