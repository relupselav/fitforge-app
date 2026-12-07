-- Catalogue exercises done with the body as the only load (pull-ups, dips, push-ups,
-- crunches, ab wheel) log reps without weight. Weighted pull-ups and dips use the
-- weight belt and stay "weighted".

update public.exercises
set load_type = 'bodyweight'
where user_id is null
  and equipment in ('Peso corporal', 'Rueda');
