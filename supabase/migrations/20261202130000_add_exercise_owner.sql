-- Exercises can be created by users. user_id is null for the shared catalogue
-- and set to the creator for a personal exercise; it is filled in automatically.

alter table public.exercises
  add column user_id uuid references auth.users (id) on delete cascade default auth.uid();

create index exercises_user_id_idx on public.exercises (user_id);
