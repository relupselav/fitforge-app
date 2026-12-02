-- The gym mixes units (dumbbells in lb, barbell plates in kg), so each set keeps the
-- weight exactly as entered together with its unit. Sets logged so far were in kg.

alter table public.sets
  add column weight_unit text not null default 'kg'
  constraint sets_weight_unit_check check (weight_unit in ('kg', 'lb'));

comment on column public.sets.weight_unit is 'Unit of weight as entered: kg or lb. Convert (1 lb = 0.45359237 kg) only for totals.';
