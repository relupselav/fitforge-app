-- Creates a workout and its exercises in one transaction.
-- Runs as the caller (security invoker), so row-level security applies.
-- p_exercises: [{ "exercise_id": uuid, "target_sets": int, "target_reps": "8-12" }, ...]

create function public.create_workout(
  p_plan_id uuid,
  p_name text,
  p_description text,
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
  -- New workouts go after the plan's last day.
  insert into public.workouts (plan_id, name, description, day)
  values (
    p_plan_id,
    p_name,
    nullif(trim(p_description), ''),
    (select coalesce(max(w.day), 0) + 1 from public.workouts w where w.plan_id = p_plan_id)
  )
  returning id into v_workout_id;

  -- Array order becomes the exercise position (0-based).
  insert into public.workout_exercises (workout_id, exercise_id, target_sets, target_reps, position)
  select v_workout_id, x.exercise_id, x.target_sets, x.target_reps, (x.ord - 1)::integer
  from jsonb_to_recordset(p_exercises) with ordinality
    as x (exercise_id uuid, target_sets integer, target_reps text, ord bigint);

  return v_workout_id;
end;
$$;

revoke execute on function public.create_workout(uuid, text, text, jsonb) from public, anon;
grant execute on function public.create_workout(uuid, text, text, jsonb) to authenticated;
