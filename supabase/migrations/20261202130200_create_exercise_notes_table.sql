-- A personal note per user and exercise (seat height, cable station, grip…),
-- for catalogue and personal exercises alike. Removing the note deletes the row.

create table public.exercise_notes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  note text not null check (length(trim(note)) > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

-- The primary key already covers lookups by user_id.
create index exercise_notes_exercise_id_idx on public.exercise_notes (exercise_id);

alter table public.exercise_notes enable row level security;

create policy "Users manage their own exercise notes" on public.exercise_notes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
