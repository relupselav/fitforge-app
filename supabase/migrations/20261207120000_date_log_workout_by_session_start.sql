-- log_workout can date a session by when it started rather than when it was saved, so a
-- session interrupted (e.g. the phone died) and saved days later keeps its real date.
-- p_date: the session's local calendar day; p_started_at: when its timer started.
-- Both default to null, meaning "now", which keeps existing callers working.
-- p_sets: [{ "workout_exercise_id": uuid, "exercise_id": uuid, "set_number": int, "reps": int,
--            "weight": number | null, "weight_unit": "kg" | "lb", "unilateral": boolean,
--            "planned_position": int }, ...]
-- in the order the sets were done.

drop function public.log_workout(uuid, integer, jsonb);

create function public.log_workout(
  p_workout_id uuid,
  p_duration_seconds integer,
  p_sets jsonb,
  p_date date default null,
  p_started_at timestamptz default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_log_id uuid;
begin
  insert into public.workout_logs (workout_id, duration_seconds, date, created_at)
  values (
    p_workout_id,
    p_duration_seconds,
    coalesce(p_date, current_date),
    -- created_at is a timestamp without time zone holding UTC, like its now() default.
    coalesce(p_started_at at time zone 'utc', now() at time zone 'utc')
  )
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

grant execute on function public.log_workout(uuid, integer, jsonb, date, timestamptz) to authenticated;
