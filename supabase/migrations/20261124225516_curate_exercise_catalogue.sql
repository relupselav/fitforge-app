-- Exercise catalogue naming: machine and cable exercises use their usual English gym names,
-- everything else stays in Spanish. Also fixes the hip machine (adductor, not abductor)
-- and the calf exercise, which is done on the leg press.

update public.exercises as e
set
  name = c.name,
  equipment = c.equipment,
  description = c.description
from (values
  -- Machines and cables: English names.
  ('Curl femoral', 'Leg curl', 'Máquina',
    'Acostado en la máquina, flexiona las rodillas llevando los talones hacia los glúteos.'),
  ('Prensa de piernas', 'Leg press', 'Máquina',
    'Empuja la plataforma con los pies desde la posición flexionada, extendiendo rodillas y cadera.'),
  ('Extensiones de cuádriceps', 'Leg extension', 'Máquina',
    'Sentado en la máquina, extiende las piernas hasta quedar rectas y baja controlado.'),
  ('Abducciones de cadera', 'Hip adduction', 'Máquina',
    'Sentado en la máquina de aductores, junta las piernas contra la resistencia y vuelve lento.'),
  ('Sóleo', 'Calf press', 'Máquina',
    'En la prensa de piernas, empuja la plataforma con la punta de los pies elevando los talones y baja lento.'),
  ('Aperturas en pec deck', 'Pec deck', 'Máquina',
    'Sentado en la máquina, junta los brazos en arco frente al pecho y vuelve controlado.'),
  ('Jalón al pecho', 'Lat pulldown', 'Polea',
    'Con agarre amplio en la polea alta, tira de la barra hacia el pecho y controla la subida.'),
  ('Face pulls', 'Face pull', 'Polea',
    'Con cuerda en la polea alta, tira hacia la cara separando las manos y con los codos altos.'),
  -- Free weights: Spanish names.
  ('Step-up', 'Subida al cajón', 'Mancuernas',
    'Sube a un banco o cajón con una pierna, empuja con el talón y baja controlado.'),
  ('Wrist curls', 'Curl de muñeca', 'Barra o mancuernas',
    'Con los antebrazos apoyados, flexiona y extiende las muñecas.')
) as c (old_name, name, equipment, description)
where e.name = c.old_name;
