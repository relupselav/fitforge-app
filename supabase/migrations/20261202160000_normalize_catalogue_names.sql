-- Normalizes catalogue exercise names (personal exercises are left alone):
--   • The name is what people call the exercise in a Spanish-speaking gym: Spanish when
--     that is the usual name, English only when English is what is actually said
--     (hip thrust, face pull, pec deck). Replaces the earlier "machines in English" rule.
--   • Equipment never appears in the name; it lives in `equipment` (cable attachments in
--     parentheses, e.g. "Polea (cuerda)"). Grip and body position stay in the name,
--     since they change the exercise.
-- As a result several exercises share a name and differ by equipment
-- (e.g. "Curl de bíceps" with Barra, Barra EZ or Mancuernas).

update public.exercises as e
set name = r.name, equipment = r.equipment
from (values
  -- Piernas
  ('Sentadilla con barra', 'Sentadilla', 'Barra'),
  ('Smith squat', 'Sentadilla', 'Máquina Smith'),
  ('Sentadilla frontal con barra', 'Sentadilla frontal', 'Barra'),
  ('Sentadilla goblet', 'Sentadilla goblet', 'Mancuernas'),
  ('Sentadilla dividida con mancuernas', 'Sentadilla dividida', 'Mancuernas'),
  ('Sentadilla búlgara', 'Sentadilla búlgara', 'Mancuernas'),
  ('Hack squat', 'Sentadilla hack', 'Máquina'),
  ('Leg press', 'Prensa de piernas', 'Máquina'),
  ('Leg extension', 'Extensión de cuádriceps', 'Máquina'),
  ('Leg extension (unilateral)', 'Extensión de cuádriceps unilateral', 'Máquina'),
  ('Leg curl', 'Curl femoral acostado', 'Máquina'),
  ('Seated leg curl', 'Curl femoral sentado', 'Máquina'),
  ('Peso muerto con barra', 'Peso muerto', 'Barra'),
  ('Peso muerto rumano', 'Peso muerto rumano', 'Barra'),
  ('Peso muerto rumano con mancuernas', 'Peso muerto rumano', 'Mancuernas'),
  ('Hip thrust', 'Hip thrust', 'Barra'),
  ('Hip thrust machine', 'Hip thrust', 'Máquina'),
  ('Puente de glúteos con mancuerna', 'Puente de glúteos', 'Mancuernas'),
  ('Hip adduction', 'Aducción de cadera', 'Máquina'),
  ('Cable hip adduction', 'Aducción de cadera', 'Polea (tobillera)'),
  ('Calf press', 'Elevación de talones', 'Prensa'),
  ('Standing calf raise', 'Elevación de talones', 'Máquina'),
  ('Smith calf raise', 'Elevación de talones', 'Máquina Smith'),
  ('Elevación de talón con mancuerna', 'Elevación de talones', 'Mancuernas'),
  ('Elevación de talón en escalón', 'Elevación de talones en escalón', 'Mancuernas'),
  ('Seated calf raise', 'Elevación de talones sentado', 'Máquina'),
  ('Elevación de talón sentado con mancuerna', 'Elevación de talones sentado', 'Mancuernas'),
  -- Pecho
  ('Press banca con barra', 'Press banca', 'Barra'),
  ('Press plano con mancuernas', 'Press banca', 'Mancuernas'),
  ('Press plano con mancuernas, agarre neutro', 'Press banca agarre neutro', 'Mancuernas'),
  ('Press inclinado con mancuernas', 'Press inclinado', 'Mancuernas'),
  ('Press inclinado con mancuernas, agarre neutro', 'Press inclinado agarre neutro', 'Mancuernas'),
  ('Press inclinado con barra', 'Press inclinado', 'Barra'),
  ('Press de suelo con mancuernas', 'Press de suelo', 'Mancuernas'),
  ('Chest press', 'Press de pecho', 'Máquina'),
  ('Aperturas con mancuernas', 'Aperturas', 'Mancuernas'),
  ('Pec deck (unilateral)', 'Pec deck unilateral', 'Máquina'),
  ('Cable fly (unilateral)', 'Cruce de poleas unilateral', 'Polea'),
  ('Fondos con lastre', 'Fondos lastrados', 'Cinturón de lastre'),
  -- Hombros
  ('Press militar con barra', 'Press militar', 'Barra'),
  ('Press sentado con mancuernas', 'Press militar sentado', 'Mancuernas'),
  ('Shoulder press', 'Press de hombros', 'Máquina'),
  ('Cable lateral raise', 'Elevaciones laterales', 'Polea'),
  ('Apertura inversa con mancuernas', 'Apertura invertida', 'Mancuernas'),
  ('Apertura inversa con pecho apoyado', 'Apertura invertida con pecho apoyado', 'Mancuernas'),
  ('Reverse pec deck', 'Apertura invertida', 'Máquina'),
  ('Face pull', 'Face pull', 'Polea (cuerda)'),
  -- Espalda
  ('Lat pulldown', 'Jalón al pecho', 'Polea'),
  ('Lat pulldown (neutro cerrado)', 'Jalón al pecho agarre neutro cerrado', 'Polea'),
  ('Lat pulldown (neutro abierto)', 'Jalón al pecho agarre neutro abierto', 'Polea'),
  ('Lat pulldown (supino)', 'Jalón al pecho agarre supino', 'Polea'),
  ('Remo con mancuerna', 'Remo unilateral', 'Mancuernas'),
  ('Chest-supported row', 'Remo con pecho apoyado', 'Máquina'),
  ('Remo con mancuernas en banco inclinado', 'Remo con pecho apoyado', 'Mancuernas'),
  ('Seated row', 'Remo sentado', 'Máquina'),
  ('Cable row (agarre neutro)', 'Remo bajo agarre neutro', 'Polea'),
  ('Remo con barra', 'Remo inclinado', 'Barra'),
  ('Straight-arm pulldown', 'Jalón con brazos rectos', 'Polea (cuerda)'),
  ('Pullover con mancuerna', 'Pullover', 'Mancuernas'),
  ('Pullover machine', 'Pullover', 'Máquina'),
  ('Encogimientos con mancuernas', 'Encogimientos', 'Mancuernas'),
  ('Encogimientos con barra', 'Encogimientos', 'Barra'),
  -- Brazos
  ('Curl bíceps con barra', 'Curl de bíceps', 'Barra'),
  ('Curl con barra EZ', 'Curl de bíceps', 'Barra EZ'),
  ('Curl con mancuernas', 'Curl de bíceps', 'Mancuernas'),
  ('Curl predicador con barra EZ', 'Curl predicador', 'Barra EZ'),
  ('Curl predicador con mancuerna', 'Curl predicador unilateral', 'Mancuernas'),
  ('Curl inclinado con mancuernas', 'Curl inclinado', 'Mancuernas'),
  ('Bayesian cable curl', 'Curl bayesiano', 'Polea'),
  ('Cable hammer curl', 'Curl martillo', 'Polea (cuerda)'),
  ('Curl invertido con barra EZ', 'Curl invertido', 'Barra EZ'),
  ('Zottman curl', 'Curl Zottman', 'Mancuernas'),
  ('Press cerrado con barra', 'Press cerrado', 'Barra'),
  ('Press francés con barra EZ', 'Press francés', 'Barra EZ'),
  ('Press francés con mancuernas', 'Press francés', 'Mancuernas'),
  ('Extensión de tríceps sobre la cabeza con mancuerna', 'Extensión de tríceps sobre la cabeza', 'Mancuernas'),
  ('Overhead cable triceps extension', 'Extensión de tríceps sobre la cabeza', 'Polea (cuerda)'),
  ('Triceps pushdown (cuerda)', 'Extensión de tríceps hacia abajo', 'Polea (cuerda)'),
  ('Triceps pushdown (barra)', 'Extensión de tríceps hacia abajo', 'Polea (barra corta)'),
  -- Abdomen
  ('Cable crunch', 'Crunch arrodillado', 'Polea (cuerda)'),
  ('Rueda abdominal', 'Rueda abdominal', 'Rueda')
) as r (old_name, name, equipment)
where e.name = r.old_name
  and e.user_id is null;

-- Descriptions that referred to another exercise by its old name.
update public.exercises
set description = 'Como la extensión de cuádriceps, con una pierna cada vez para igualar ambos lados.'
where name = 'Extensión de cuádriceps unilateral' and user_id is null;

update public.exercises
set description = 'Como el press banca con mancuernas, con las palmas enfrentadas y los codos más pegados.'
where name = 'Press banca agarre neutro' and user_id is null;

update public.exercises
set description = 'Como el press inclinado con mancuernas, con las palmas enfrentadas.'
where name = 'Press inclinado agarre neutro' and user_id is null;
