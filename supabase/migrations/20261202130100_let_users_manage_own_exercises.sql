-- Everyone signed in reads the shared catalogue; personal exercises are visible
-- to, and editable by, their owner only. Catalogue rows (user_id null) stay read-only.
-- Policies are permissive, so a row is readable if either policy allows it.

drop policy "Signed-in users can read exercises" on public.exercises;

create policy "Users read the catalogue and their own exercises" on public.exercises
  for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));

create policy "Users manage their own exercises" on public.exercises
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
