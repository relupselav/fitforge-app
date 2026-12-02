-- How a session felt, picked with a face (1 = very bad … 5 = great) on the summary after
-- finishing. The free-text comment of the session uses the existing `notes` column.

alter table public.workout_logs
  add column mood smallint check (mood between 1 and 5);

comment on column public.workout_logs.mood is 'How the session felt: 1 (very bad) to 5 (great); null when not rated.';
comment on column public.workout_logs.notes is 'Optional comment on the whole session, written on the summary.';
