-- An exercise with logged sets can no longer be deleted: the delete is rejected
-- instead of leaving those sets without an exercise. Routines that use it are not
-- a reason to block (their rows cascade away).
-- The check is deferred to commit so that deleting a user still works: their
-- personal exercises and their logged sets are removed by separate cascades,
-- and only once both have run is nothing left pointing at a deleted exercise.

alter table public.sets drop constraint sets_exercise_id_fkey;
alter table public.sets
  add constraint sets_exercise_id_fkey
  foreign key (exercise_id) references public.exercises (id)
  on delete no action
  deferrable initially deferred;
