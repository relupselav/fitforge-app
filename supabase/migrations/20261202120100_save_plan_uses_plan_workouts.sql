-- save_plan now writes memberships to plan_workouts, so selecting a routine
-- adds it to this plan without removing it from its other plans.
-- Kept memberships are left untouched, preserving when they were added.

create or replace function public.save_plan(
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

  -- Routines no longer selected leave the plan; newly selected ones join it.
  delete from public.plan_workouts
  where plan_id = v_plan_id and not (workout_id = any (p_workout_ids));

  insert into public.plan_workouts (plan_id, workout_id)
  select v_plan_id, unnest(p_workout_ids)
  on conflict do nothing;

  return v_plan_id;
end;
$$;
