-- How an exercise is performed when that doesn't make it a different exercise:
-- grip (agarre supino, agarre neutro…), one side at a time (unilateral) or body
-- position (sentado, pecho apoyado…). Kept out of the name like equipment is.
-- Variants stay separate rows, so each keeps its own history and last weight.

alter table public.exercises add column variant text;
