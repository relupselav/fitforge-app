-- A routine can belong to several plans: plan membership moves from
-- workouts.plan_id to a join table. Existing memberships are copied over.
-- Deleting a plan or a routine only removes its memberships.

create table public.plan_workouts (
  plan_id uuid not null references public.plans (id) on delete cascade,
  workout_id uuid not null references public.workouts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (plan_id, workout_id)
);

-- The primary key already covers lookups by plan_id.
create index plan_workouts_workout_id_idx on public.plan_workouts (workout_id);

alter table public.plan_workouts enable row level security;

-- Both sides of a membership must belong to the signed-in user.
create policy "Users manage memberships of their own plans" on public.plan_workouts
  for all to authenticated
  using (
    exists (
      select 1 from public.plans p
      where p.id = plan_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.plans p
      where p.id = plan_id and p.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.workouts w
      where w.id = workout_id and w.user_id = (select auth.uid())
    )
  );

insert into public.plan_workouts (plan_id, workout_id)
select plan_id, id
from public.workouts
where plan_id is not null;
