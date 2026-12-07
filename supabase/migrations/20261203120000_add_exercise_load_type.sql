-- How an exercise is loaded, which decides what the weight of a set means:
--   weighted   — external weight (machine, bar, dumbbells, weight belt); more is harder.
--   bodyweight — the body is the load; sets have no weight.
--   assisted   — an assisted machine or band takes weight off; the weight is the
--                assistance, so less is harder.

alter table public.exercises
  add column load_type text not null default 'weighted'
  constraint exercises_load_type_check check (load_type in ('weighted', 'bodyweight', 'assisted'));

comment on column public.exercises.load_type is
  'weighted: set weight is the load. bodyweight: no weight. assisted: set weight is the assistance (less is harder).';
