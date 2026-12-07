-- Whether an exercise can be done one side at a time. Routines then offer a separate
-- "Unilateral" switch for it, instead of a catalogue variant per side.

alter table public.exercises
  add column supports_unilateral boolean not null default false;

comment on column public.exercises.supports_unilateral is
  'The exercise can be done one side at a time; routines offer a Unilateral switch for it.';
