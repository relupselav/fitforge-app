-- Assisted variants of pull-ups and dips: on the assisted machine or with a band.
-- Their logged weight is the assistance (how much the machine or band takes off).
-- They share the name with the bodyweight versions, so the picker shows them as variants.

insert into public.exercises (name, equipment, muscle_group, description, load_type, user_id)
values
  ('Dominadas', 'Máquina asistida', 'Espalda',
    'Con las rodillas en la plataforma, sube hasta pasar la barbilla sobre la barra. Más contrapeso, más ayuda.',
    'assisted', null),
  ('Dominadas', 'Banda elástica', 'Espalda',
    'Con la banda enganchada a la barra y bajo la rodilla o el pie, sube hasta pasar la barbilla sobre la barra.',
    'assisted', null),
  ('Fondos en paralelas', 'Máquina asistida', 'Pecho',
    'Con las rodillas en la plataforma, baja flexionando los codos y empuja hasta extender. Más contrapeso, más ayuda.',
    'assisted', null),
  ('Fondos en paralelas', 'Banda elástica', 'Pecho',
    'Con la banda entre las paralelas y bajo las rodillas, baja flexionando los codos y empuja hasta extender.',
    'assisted', null)
on conflict do nothing;
