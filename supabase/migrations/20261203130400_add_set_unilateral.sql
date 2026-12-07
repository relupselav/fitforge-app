-- Each set records whether it was done one side at a time, so the last weight and the
-- history keep unilateral and two-sided work apart (their weights aren't comparable).

alter table public.sets
  add column unilateral boolean not null default false;

comment on column public.sets.unilateral is
  'Done one side at a time; kept apart from two-sided sets for last weight and history.';
