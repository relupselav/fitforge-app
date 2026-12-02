-- Routines exist on their own; deleting a plan only ungroups them.

alter table public.workouts drop constraint workouts_workout_plan_id_fkey;
alter table public.workouts
  add constraint workouts_plan_id_fkey
  foreign key (plan_id) references public.plans (id) on delete set null;
