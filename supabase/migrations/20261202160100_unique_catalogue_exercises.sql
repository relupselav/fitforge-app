-- Names no longer include equipment, so a catalogue exercise is identified by its
-- name together with its equipment. This keeps the catalogue free of duplicates
-- (case-insensitive). Personal exercises are not constrained.

create unique index exercises_catalogue_name_equipment_key
  on public.exercises (lower(name), lower(coalesce(equipment, '')))
  where user_id is null;
