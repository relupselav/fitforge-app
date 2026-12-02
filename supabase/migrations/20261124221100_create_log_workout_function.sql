-- Saves a finished session and all of its sets in one transaction.
-- Runs as the caller (security invoker), so row-level security applies.
-- p_sets: [{ "workout_exercise_id": uuid, "exercise_id": uuid, "set_number": int, "reps": int, "weight": number }, ...]

create function public.log_workout(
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

  insert into public.sets (workout_log_id, workout_exercise_id, exercise_id, set_number, reps, weight)
  select v_log_id, x.workout_exercise_id, x.exercise_id, x.set_number, x.reps, x.weight
  from jsonb_to_recordset(p_sets)
    as x (workout_exercise_id uuid, exercise_id uuid, set_number integer, reps integer, weight double precision);

  return v_log_id;
end;
$$;

revoke execute on function public.log_workout(uuid, integer, jsonb) from public, anon;
grant execute on function public.log_workout(uuid, integer, jsonb) to authenticated;
