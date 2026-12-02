# Fitforge

Minimal workout tracker: build training plans, run workouts set by set with a rest timer, and review your history.

Expo SDK 58 · Expo Router · Supabase · TanStack Query · TypeScript

## Setup

1. Install dependencies

   ```bash
   npm install
   ```

2. Create `.env` from the template and fill it in (Supabase dashboard → Project Settings → API Keys → `anon` public key):

   ```bash
   cp .env.example .env
   ```

3. Apply the database migrations in `supabase/migrations/` with the Supabase CLI on a linked project:

   ```bash
   supabase db push
   ```

   On a project whose tables were created before migrations were tracked, mark the baseline as applied first: `supabase migration repair --status applied 20261124220000`.

4. Start the app

   ```bash
   npm start      # then press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
   ```

## Scripts

| Script                 | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm start`            | Dev server                                 |
| `npm run lint`         | ESLint (`eslint-config-expo`)              |
| `npm run typecheck`    | TypeScript, including typed routes         |
| `npm run format`       | Prettier                                   |
| `npm run doctor`       | `expo-doctor` dependency/config checks     |

Run `lint`, `typecheck` and `format:check` before committing.

## Structure

```
src/
  app/                      routes (Expo Router)
    _layout.tsx             providers + auth guard (Stack.Protected)
    (auth)/                 welcome, sign-in, sign-up
    (app)/(tabs)/           Rutinas · Ciclo · Progreso · Perfil
    (app)/plan/             new plan, plan detail, edit plan
    (app)/workout/          new routine, routine detail, rename, add exercises, live session
    (app)/exercise/         new personal exercise, personalize (note / edit / delete)
    (app)/log/              logged session detail
  components/               feature components (exercise picker, rest timer…)
  components/ui/            design-system primitives (Text, Button, TextField, Stepper…)
  constants/theme.ts        colors, spacing, radius, font sizes — the only place for style values
  data/                     Supabase queries/mutations as TanStack Query hooks
  lib/                      supabase client, generated DB types, formatting helpers
  providers/                auth session context
supabase/migrations/        SQL migrations (schema, RLS policies, RPCs)
```

## Data model

Routines (`workouts`) stand on their own: each has `workout_exercises` (template: target sets/reps) pointing
at `exercises`: the shared catalogue (`user_id` null, read-only; named as in a Spanish-speaking gym; equipment and
`variant` (grip, unilateral, body position) have their own columns, and name + equipment + variant is unique) plus each user's own exercises, which they can
edit (from the routine screen) and delete (an exercise with logged sets can't be deleted). `exercise_notes` holds one
permanent setup note per user and exercise, editable during a session; `exercise_comments` holds the comment written
on an exercise in one session, saved with it. A `plan` optionally groups routines through `plan_workouts`, and a routine
can belong to several plans; deleting a plan only ungroups them. A finished session is a `workout_logs` row with its performed `sets`.
`cycle_days` holds what the user logs in the cycle calendar (period day, energy 1-5, symptoms), one row per day;
phases and predictions are estimated in the app (`src/lib/cycle.ts`) and the Progreso tab compares training by phase. Every table has
row-level security scoped to the signed-in user; multi-row writes go through the `create_workout`,
`save_plan` and `log_workout` RPCs so they are atomic.

One-off data imports that belong to a single account (not migrations) live in `supabase/scripts/`; run them
in the Supabase SQL editor after `supabase db push`. `import-abc-plan.sql` creates the A → B → C plan.

After changing the schema, regenerate the types:

```bash
npx supabase gen types typescript --project-id vjosbfvulxlvcwzimwcy > src/lib/database.types.ts
```
