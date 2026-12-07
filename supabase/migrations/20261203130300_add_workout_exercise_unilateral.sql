-- The routine decides whether an exercise is done one side at a time.

alter table public.workout_exercises
  add column unilateral boolean not null default false;

comment on column public.workout_exercises.unilateral is
  'Done one side at a time in this routine (only for exercises that support it).';
