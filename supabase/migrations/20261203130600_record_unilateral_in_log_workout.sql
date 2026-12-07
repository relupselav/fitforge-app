-- log_workout also records whether each set was done one side at a time.
-- p_sets: [{ "workout_exercise_id": uuid, "exercise_id": uuid, "set_number": int, "reps": int,
--            "weight": number | null, "weight_unit": "kg" | "lb", "unilateral": boolean,
--            "planned_position": int }, ...]
-- in the order the sets were done.

create or replace function public.log_workout(
  p_workout_id uuid,
  p_duration_seconds integer,
  p_sets jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_log_id uuid;
begin
  insert into public.workout_logs (workout_id, duration_seconds)
  values (p_workout_id, p_duration_seconds)
  returning id into v_log_id;

  insert into public.sets (
    workout_log_id, workout_exercise_id, exercise_id, set_number, reps, weight, weight_unit,
    unilateral, performed_order, planned_position
  )
  select
    v_log_id,
    (s.value ->> 'workout_exercise_id')::uuid,
    (s.value ->> 'exercise_id')::uuid,
    (s.value ->> 'set_number')::integer,
    (s.value ->> 'reps')::integer,
    (s.value ->> 'weight')::double precision,
    coalesce(s.value ->> 'weight_unit', 'kg'),
    coalesce((s.value ->> 'unilateral')::boolean, false),
    (s.ord - 1)::integer,
    (s.value ->> 'planned_position')::integer
  from jsonb_array_elements(p_sets) with ordinality as s (value, ord);

  return v_log_id;
end;
$$;
