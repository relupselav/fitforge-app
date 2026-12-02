-- Baseline: the schema as it existed before migrations were tracked.

create table public.users (
  id uuid primary key references auth.users (id),
  email text,
  name text,
  avatar_url text,
  created_at timestamp default current_timestamp
);

create table public.plans (
  id uuid default gen_random_uuid(),
  user_id uuid,
  name text not null,
  goal text,
  estimated_duration integer,
  created_at timestamptz default now(),
  constraint workout_plans_pkey primary key (id),
  constraint workout_plans_user_id_fkey foreign key (user_id) references auth.users (id)
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id),
  plan_id uuid,
  name text not null,
  description text,
  week integer,
  day integer,
  image_url text,
  created_at timestamptz default timezone('utc', now()),
  constraint workouts_workout_plan_id_fkey foreign key (plan_id) references public.plans (id) on delete cascade
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  equipment text,
  description text,
  muscle_group text,
  created_at timestamptz default now()
);

create table public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid references public.workouts (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete cascade,
  target_sets integer,
  target_reps text,
  target_rir integer,
  notes text
);

create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete cascade,
  workout_id uuid references public.workouts (id),
  date date not null default current_date,
  notes text,
  created_at timestamp default now()
);

create table public.sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid references public.workout_exercises (id) on delete cascade,
  set_number integer,
  reps integer,
  weight double precision,
  rir integer,
  notes text
);

alter table public.users enable row level security;

create policy "Allow insert for authenticated users" on public.users
  for insert
  with check (auth.uid() = id);
