-- Order of each set within its session, and the exercise's place in the routine,
-- so a session done out of order can be shown as e.g. 3 · 1 · 2 · 4.

alter table public.sets
  add column performed_order integer,
  add column planned_position integer;

comment on column public.sets.performed_order is 'Index of the set within its session, in the order it was done (0-based).';
comment on column public.sets.planned_position is 'Position of the exercise in the routine when the set was logged (0-based).';
