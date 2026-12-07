-- "Press francés" goes by its English gym name, "Skull crushers", which the user prefers.
-- Both catalogue rows (Barra EZ and Mancuernas) keep their ids, so routines and history follow.

update public.exercises
set name = 'Skull crushers'
where user_id is null
  and name = 'Press francés';
