-- Muscle group for each exercise in the existing catalogue, used by the filters.

update public.exercises as e
set muscle_group = g.muscle_group
from (values
  ('Sentadilla con barra', 'Piernas'),
  ('Sentadilla búlgara', 'Piernas'),
  ('Curl femoral', 'Piernas'),
  ('Hip thrust', 'Piernas'),
  ('Sóleo', 'Piernas'),
  ('Step-up', 'Piernas'),
  ('Prensa de piernas', 'Piernas'),
  ('Peso muerto rumano', 'Piernas'),
  ('Extensiones de cuádriceps', 'Piernas'),
  ('Abducciones de cadera', 'Piernas'),
  ('Press banca con barra', 'Pecho'),
  ('Press inclinado con mancuernas', 'Pecho'),
  ('Fondos en paralelas', 'Pecho'),
  ('Aperturas en pec deck', 'Pecho'),
  ('Dominadas', 'Espalda'),
  ('Remo con mancuerna', 'Espalda'),
  ('Jalón al pecho', 'Espalda'),
  ('Elevaciones laterales', 'Hombros'),
  ('Press militar', 'Hombros'),
  ('Face pulls', 'Hombros'),
  ('Press cerrado con barra', 'Brazos'),
  ('Curl bíceps con barra', 'Brazos'),
  ('Zottman curl', 'Brazos'),
  ('Wrist curls', 'Brazos')
) as g (name, muscle_group)
where e.name = g.name
  and e.muscle_group is null;
