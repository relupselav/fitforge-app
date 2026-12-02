-- Moves grip, unilateral and body-position details out of catalogue names into
-- `variant`, so the name is just the exercise ("Jalón al pecho", variant "Agarre supino").
-- Different machines keep distinct names (Curl femoral sentado / acostado).
-- Also takes the weight belt out of two names: it is equipment.
-- Rows are matched on name + equipment, which is unique in the catalogue.

update public.exercises as e
set name = r.name, variant = r.variant
from (values
  -- Grip
  ('Jalón al pecho agarre neutro cerrado', 'Polea', 'Jalón al pecho', 'Agarre neutro cerrado'),
  ('Jalón al pecho agarre neutro abierto', 'Polea', 'Jalón al pecho', 'Agarre neutro abierto'),
  ('Jalón al pecho agarre supino', 'Polea', 'Jalón al pecho', 'Agarre supino'),
  ('Press banca agarre neutro', 'Mancuernas', 'Press banca', 'Agarre neutro'),
  ('Press inclinado agarre neutro', 'Mancuernas', 'Press inclinado', 'Agarre neutro'),
  ('Remo bajo agarre neutro', 'Polea', 'Remo bajo', 'Agarre neutro'),
  ('Dominadas agarre neutro', 'Peso corporal', 'Dominadas', 'Agarre neutro'),
  ('Dominadas supinas', 'Peso corporal', 'Dominadas', 'Agarre supino'),
  -- Unilateral
  ('Pec deck unilateral', 'Máquina', 'Pec deck', 'Unilateral'),
  ('Extensión de cuádriceps unilateral', 'Máquina', 'Extensión de cuádriceps', 'Unilateral'),
  ('Curl predicador unilateral', 'Mancuernas', 'Curl predicador', 'Unilateral'),
  ('Cruce de poleas unilateral', 'Polea', 'Cruce de poleas', 'Unilateral'),
  ('Remo unilateral', 'Mancuernas', 'Remo', 'Unilateral'),
  -- Body position
  ('Elevaciones laterales sentado', 'Mancuernas', 'Elevaciones laterales', 'Sentado'),
  ('Press militar sentado', 'Mancuernas', 'Press militar', 'Sentado'),
  ('Apertura invertida con pecho apoyado', 'Mancuernas', 'Apertura invertida', 'Pecho apoyado'),
  ('Remo con pecho apoyado', 'Mancuernas', 'Remo', 'Pecho apoyado'),
  ('Remo con pecho apoyado', 'Máquina', 'Remo', 'Pecho apoyado'),
  ('Elevación de talones sentado', 'Máquina', 'Elevación de talones', 'Sentado'),
  ('Elevación de talones sentado', 'Mancuernas', 'Elevación de talones', 'Sentado'),
  ('Elevación de talones en escalón', 'Mancuernas', 'Elevación de talones', 'En escalón'),
  -- Weight belt is equipment, not part of the name
  ('Dominadas lastradas', 'Cinturón de lastre', 'Dominadas', null),
  ('Fondos lastrados', 'Cinturón de lastre', 'Fondos en paralelas', null)
) as r (old_name, equipment, name, variant)
where e.name = r.old_name
  and e.equipment = r.equipment
  and e.user_id is null;
