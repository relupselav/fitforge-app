-- Sets the display order of a routine's exercises in one transaction.
-- Runs as the caller (security invoker), so row-level security applies.
-- p_ids: the routine's workout_exercises ids in their new order.

create function public.reorder_workout_exercises(
  p_workout_id uuid,
  p_ids uuid[]
)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.workout_exercises as we
  set position = (o.ord - 1)::integer
  from unnest(p_ids) with ordinality as o (id, ord)
  where we.id = o.id
    and we.workout_id = p_workout_id;
$$;

revoke execute on function public.reorder_workout_exercises(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_workout_exercises(uuid, uuid[]) to authenticated;
