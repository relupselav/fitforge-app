-- Deleting an auth account removes the user's profile, plans and workouts.

alter table public.users drop constraint users_id_fkey;
alter table public.users
  add constraint users_id_fkey
  foreign key (id) references auth.users (id) on delete cascade;

alter table public.plans drop constraint workout_plans_user_id_fkey;
alter table public.plans
  add constraint plans_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

alter table public.workouts drop constraint workouts_user_id_fkey;
alter table public.workouts
  add constraint workouts_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;
