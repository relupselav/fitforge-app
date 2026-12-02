-- New rows are owned by the signed-in user without the client sending a user id.

alter table public.plans alter column user_id set default auth.uid();
alter table public.workouts alter column user_id set default auth.uid();
alter table public.workout_logs alter column user_id set default auth.uid();
