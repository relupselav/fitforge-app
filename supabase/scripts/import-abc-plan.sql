-- One-off import of the A → B → C plan from the Delta gym workbook into ONE account.
-- Not a migration: routines belong to a user, so this runs once, by hand, after
-- `supabase db push` (it needs the catalogue from 20261202130400 and the names from 20261202160000
-- and 20261202170200).
--
-- How to run: Supabase dashboard → SQL Editor → paste this file → set v_email below → Run.
-- It runs as the database owner, so it sets user_id itself instead of relying on auth.uid().
-- Everything is in one transaction: if any exercise name is missing, nothing is created.

do $$
declare
  v_email constant text := 'TU-CORREO@EJEMPLO.COM'; -- ← the account to import into
  v_user_id uuid;
  v_plan_id uuid;
  v_workout_id uuid;
  v_day record;
  v_missing text;
  v_order integer := 0;
begin
  select id into v_user_id from auth.users where lower(email) = lower(v_email);
  if v_user_id is null then
    raise exception 'No account with email %', v_email;
  end if;

  -- Each day: routine name, then its exercises in order as
  -- (catalogue name, equipment, variant, sets, reps). Names leave equipment and variant
  -- out, so the three together identify the catalogue exercise.
  create temporary table abc_days (day text, routine_name text, position integer,
                                   exercise_name text, equipment text, variant text,
                                   sets integer, reps text) on commit drop;
  insert into abc_days values
    ('A', 'A · Sentadilla',  0, 'Sentadilla',            'Barra',              null,            3, '6-10'),
    ('A', 'A · Sentadilla',  1, 'Elevación de talones',  'Prensa',             null,            3, '10-15'),
    ('A', 'A · Sentadilla',  2, 'Press inclinado',       'Mancuernas',         null,            2, '8-12'),
    ('A', 'A · Sentadilla',  3, 'Remo',                  'Máquina',            'Pecho apoyado', 2, '8-12'),
    ('A', 'A · Sentadilla',  4, 'Curl martillo',         'Mancuernas',         null,            2, '8-12'),
    ('A', 'A · Sentadilla',  5, 'Curl de muñeca',        'Barra o mancuernas', null,            2, '12-20'),
    ('B', 'B · Press plano', 0, 'Press banca',           'Barra',              null,            3, '6-10'),
    ('B', 'B · Press plano', 1, 'Peso muerto rumano',    'Barra',              null,            2, '8-12'),
    ('B', 'B · Press plano', 2, 'Jalón al pecho',        'Polea',              null,            2, '8-12'),
    ('B', 'B · Press plano', 3, 'Elevaciones laterales', 'Mancuernas',         null,            3, '12-20'),
    ('B', 'B · Press plano', 4, 'Curl predicador',       'Barra EZ',           null,            2, '8-12'),
    ('B', 'B · Press plano', 5, 'Face pull',             'Polea (cuerda)',     null,            2, '12-20'),
    ('C', 'C · Dominadas',   0, 'Dominadas',             'Peso corporal',      null,            3, '4-6'),
    ('C', 'C · Dominadas',   1, 'Elevación de talones',  'Máquina',            'Sentado',       3, '12-20'),
    ('C', 'C · Dominadas',   2, 'Prensa de piernas',     'Máquina',            null,            2, '10-15'),
    ('C', 'C · Dominadas',   3, 'Fondos en paralelas',   'Peso corporal',      null,            2, '6-12'),
    ('C', 'C · Dominadas',   4, 'Curl femoral acostado', 'Máquina',            null,            2, '10-15'),
    ('C', 'C · Dominadas',   5, 'Extensión de muñeca',   'Barra o mancuernas', null,            2, '15-20');

  select string_agg(concat_ws(' · ', d.exercise_name, d.equipment, d.variant), ', ') into v_missing
  from abc_days d
  where not exists (
    select 1 from public.exercises e
    where e.name = d.exercise_name and e.equipment = d.equipment
      and e.variant is not distinct from d.variant and e.user_id is null
  );
  if v_missing is not null then
    raise exception 'Missing catalogue exercises (run supabase db push first): %', v_missing;
  end if;

  insert into public.plans (user_id, name, goal)
  values (
    v_user_id,
    'Sentadilla · Press plano · Dominadas',
    'Ganar masa muscular, con prioridad en pantorrilla y antebrazo. Rotación A → B → C sin días fijos; 60–90 min por sesión. Deja unas 2 repeticiones en reserva y sube la carga al completar el extremo alto del rango.'
  )
  returning id into v_plan_id;

  for v_day in select distinct day, routine_name from abc_days order by day loop
    -- now() is fixed within a transaction; space the routines a second apart so
    -- lists ordered by created_at show them as A, B, C.
    insert into public.workouts (user_id, name, created_at)
    values (v_user_id, v_day.routine_name, now() + make_interval(secs => v_order))
    returning id into v_workout_id;

    insert into public.workout_exercises (workout_id, exercise_id, target_sets, target_reps, position)
    select v_workout_id, e.id, d.sets, d.reps, d.position
    from abc_days d
    join public.exercises e
      on e.name = d.exercise_name and e.equipment = d.equipment
      and e.variant is not distinct from d.variant and e.user_id is null
    where d.day = v_day.day;

    insert into public.plan_workouts (plan_id, workout_id) values (v_plan_id, v_workout_id);
    v_order := v_order + 1;
  end loop;

  raise notice 'Created plan % with routines A, B and C for %', v_plan_id, v_email;
end;
$$;
