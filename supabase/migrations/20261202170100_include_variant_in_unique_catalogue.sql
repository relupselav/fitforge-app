-- A catalogue exercise is now identified by name + equipment + variant
-- (e.g. "Jalón al pecho" with Polea, plain or "Agarre supino").
-- Replaces the name + equipment index, which those variants would violate.

drop index public.exercises_catalogue_name_equipment_key;

create unique index exercises_catalogue_name_equipment_variant_key
  on public.exercises (lower(name), lower(coalesce(equipment, '')), lower(coalesce(variant, '')))
  where user_id is null;
