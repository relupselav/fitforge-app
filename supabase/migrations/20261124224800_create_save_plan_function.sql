-- Creates or updates a plan and sets which routines belong to it, in one transaction.
-- Runs as the caller (security invoker), so row-level security applies.
-- p_plan_id: null to create a new plan.

create function public.save_plan(
  p_plan_id uuid,
  p_name text,
  p_goal text,
  p_workout_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_plan_id uuid := p_plan_id;
begin
  if v_plan_id is null then
    insert into public.plans (name, goal)
    values (p_name, nullif(trim(p_goal), ''))
    returning id into v_plan_id;
  else
    update public.plans
    set name = p_name, goal = nullif(trim(p_goal), '')
    where id = v_plan_id;
  end if;

  -- Routines no longer selected leave the plan; selected ones join it.
  update public.workouts
  set plan_id = null
  where plan_id = v_plan_id and not (id = any (p_workout_ids));

  update public.workouts
  set plan_id = v_plan_id
  where id = any (p_workout_ids);

  return v_plan_id;
end;
$$;

revoke execute on function public.save_plan(uuid, text, text, uuid[]) from public, anon;
grant execute on function public.save_plan(uuid, text, text, uuid[]) to authenticated;
