-- Replaces create_workout: the plan becomes optional (routines exist on their own),
-- the unused description argument is dropped, and exercises are read with
-- `jsonb_array_elements ... with ordinality`, since `with ordinality` can't be
-- combined with a column definition list.
-- p_exercises: [{ "exercise_id": uuid, "target_sets": int, "target_reps": "8-12" }, ...]

drop function public.create_workout(uuid, text, text, jsonb);

create function public.create_workout(
  p_name text,
  p_exercises jsonb,
  p_plan_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_workout_id uuid;
begin
  insert into public.workouts (name, plan_id)
  values (p_name, p_plan_id)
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

revoke execute on function public.create_workout(text, jsonb, uuid) from public, anon;
grant execute on function public.create_workout(text, jsonb, uuid) to authenticated;
