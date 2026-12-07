-- "Unilateral" stops being a catalogue variant and becomes a switch on the routine
-- (workout_exercises.unilateral) for exercises that support it.
--
-- Each unilateral variant marks its exercise as supporting unilateral and its routine rows
-- and sets as unilateral. Then, where the plain exercise exists (same name and equipment,
-- no variant), the variant is merged into it: routines, history and notes move over and the
-- row is deleted. Otherwise the variant simply becomes the plain exercise.

-- Routines and sets that used a unilateral variant were done one side at a time.
update public.workout_exercises w
set unilateral = true
from public.exercises e
where w.exercise_id = e.id
  and e.user_id is null
  and e.variant = 'Unilateral';

update public.sets s
set unilateral = true
from public.exercises e
where s.exercise_id = e.id
  and e.user_id is null
  and e.variant = 'Unilateral';

-- Unilateral variants paired with the plain exercise they merge into.
create temporary table unilateral_merge as
select u.id as unilateral_id, b.id as base_id
from public.exercises u
join public.exercises b
  on b.user_id is null
 and lower(b.name) = lower(u.name)
 and lower(coalesce(b.equipment, '')) = lower(coalesce(u.equipment, ''))
 and b.variant is null
where u.user_id is null
  and u.variant = 'Unilateral';

update public.exercises e
set supports_unilateral = true
from unilateral_merge m
where e.id = m.base_id;

update public.workout_exercises w
set exercise_id = m.base_id
from unilateral_merge m
where w.exercise_id = m.unilateral_id;

update public.sets s
set exercise_id = m.base_id
from unilateral_merge m
where s.exercise_id = m.unilateral_id;

-- A personal note moves over unless the plain exercise already has one from that user.
update public.exercise_notes n
set exercise_id = m.base_id
from unilateral_merge m
where n.exercise_id = m.unilateral_id
  and not exists (
    select 1 from public.exercise_notes existing
    where existing.user_id = n.user_id and existing.exercise_id = m.base_id
  );

delete from public.exercise_notes n
using unilateral_merge m
where n.exercise_id = m.unilateral_id;

delete from public.exercises e
using unilateral_merge m
where e.id = m.unilateral_id;

drop table unilateral_merge;

-- The rest have no plain counterpart: they become it.
update public.exercises
set variant = null,
    supports_unilateral = true
where user_id is null
  and variant = 'Unilateral';
