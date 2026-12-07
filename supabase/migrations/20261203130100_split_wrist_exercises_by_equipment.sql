-- "Curl de muñeca" and "Extensión de muñeca" came from the Delta workbook with the combined
-- equipment "Barra o mancuernas". The weight isn't comparable (a bar is one total, dumbbells
-- are per hand), so each becomes two variants. The existing rows turn into the Barra variant
-- and keep their ids, so routines and history stay attached; Mancuernas rows are added.

update public.exercises
set equipment = 'Barra'
where user_id is null
  and name in ('Curl de muñeca', 'Extensión de muñeca')
  and equipment = 'Barra o mancuernas';

insert into public.exercises (name, equipment, muscle_group, description, load_type, user_id)
values
  ('Curl de muñeca', 'Mancuernas', 'Brazos',
    'Con los antebrazos apoyados y las palmas hacia arriba, sube las mancuernas flexionando solo las muñecas.',
    'weighted', null),
  ('Extensión de muñeca', 'Mancuernas', 'Brazos',
    'Con los antebrazos apoyados y las palmas hacia abajo, sube las mancuernas extendiendo solo las muñecas.',
    'weighted', null)
on conflict do nothing;
