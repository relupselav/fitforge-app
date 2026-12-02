-- Routines are added to plans from the plan form only, so create_workout
-- drops its unused p_plan_id argument (and with it, its use of workouts.plan_id).
-- p_exercises: [{ "exercise_id": uuid, "target_sets": int, "target_reps": "8-12" }, ...]

drop function public.create_workout(text, jsonb, uuid);

create function public.create_workout(
  p_name text,
  p_exercises jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_workout_id uuid;
begin
  insert into public.workouts (name)
  values (p_name)
  returning id into v_workout_id;

  -- Array order becomes the exercise position (0-based).
  insert into public.workout_exercises (workout_id, exercise_id, target_sets, target_reps, position)
  select
    v_workout_id,
    (e.value ->> 'exercise_id')::uuid,
    (e.value ->> 'target_sets')::integer,
    e.value ->> 'target_reps',
    (e.ord - 1)::integer
  from jsonb_array_elements(p_exercises) with ordinality as e (value, ord);

  return v_workout_id;
end;
$$;

revoke execute on function public.create_workout(text, jsonb) from public, anon;
grant execute on function public.create_workout(text, jsonb) to authenticated;
