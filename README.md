# Fitforge

A minimal workout tracker for iOS, Android and the web, in Spanish. Build your routines, train them
set by set with a rest timer, and see how your training relates to your menstrual cycle.

Most trackers treat every week the same. Strength, energy and how a session feels change across the cycle,
so Fitforge puts your workouts and your cycle in one place. That lets you spot your own patterns instead of
guessing.

## Features

- **Routines first.** Create a routine by naming it and picking exercises. Set target sets and rep ranges,
  and drag exercises to reorder them. Plans are optional: group routines into a plan, and a routine can
  belong to several plans.
- **Live sessions.**
  - Each exercise is a card that expands to log reps and weight, with a progress bar per exercise at the
    top, a total timer and a 2-minute rest timer.
  - Do exercises in any order; the order you followed is saved.
  - Log weights in **kg or lb** with one tap; the value is converted.
- **Exercise catalogue.** Around 100 gym exercises with Spanish gym names. Equipment (barra, mancuernas,
  polea…) and variant (agarre supino, unilateral, sentado…) are separate fields, so names stay short. You
  can add your own exercises, and attach a note to any exercise (seat height, cable station, grip) that
  shows every time you train it.
- **Session summary.** Duration, sets and the order you followed. Rate how it felt with one of five faces and leave an
  optional comment.
- **Cycle calendar.**
  - Mark your period days, and log energy (1–5) and symptoms for any day.
  - Days are colored by estimated phase (menstrual, follicular, ovulation, luteal), the next period is
    predicted, and training days are marked.
- **Progress by phase.** Sessions, sets per session, how sessions felt, energy, and your top weights on
  your most-trained exercises, compared across cycle phases. Plus your weekly stats and full session
  history.

- **Your look.** Four palettes (green and violet, pink, aqua, terracotta), each in dark or light mode, or
  following the phone's setting. Choose in Perfil; the choice is remembered on the device.

Cycle phases are **estimates** based on the periods you mark: the average of your recent cycles, with
ovulation placed 14 days before the next period. They are for spotting patterns, not medical advice.

## Privacy

All data lives in your own Supabase project. Every table uses row-level security, so each signed-in user
can read and change only their own routines, sessions and cycle data.

## Tech stack

[Expo](https://expo.dev) SDK 58 · Expo Router · React Native · [Supabase](https://supabase.com) (Postgres, Auth) ·
TanStack Query · TypeScript

## Getting started

### Prerequisites

- Node.js 20 or later
- A free [Supabase](https://supabase.com) project
- The [Supabase CLI](https://supabase.com/docs/guides/cli), to set up the database
- To run on a phone: the [Expo Go](https://expo.dev/go) app

### 1. Install

```bash
git clone https://github.com/relupselav/fitforge-app.git
cd fitforge-app
npm install
```

### 2. Connect Supabase

Copy the environment template:

```bash
cp .env.example .env
```

Fill in `.env` with your project's URL and `anon` public key, from the Supabase dashboard under
**Project Settings → API**:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Create the database

Link your project and apply the migrations in `supabase/migrations/`. They create the tables, the security
policies and the exercise catalogue:

```bash
supabase link --project-ref your-project-ref
supabase db push
```

### 4. Run

```bash
npm start
```

Then press `i` (iOS simulator), `a` (Android emulator) or `w` (web), or scan the QR code with Expo Go.

## Deploying the web version

The repository includes a `vercel.json`, so importing it into [Vercel](https://vercel.com) builds the web app
with `expo export -p web`. In the Vercel project, add `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY` as environment variables for Production. They are read at build time, so
redeploy after changing them.

On an iPhone, open the site in Safari and choose **Share → Add to Home Screen** to use it full screen, like
an app.

## Scripts

| Script                 | What it does                       |
| ---------------------- | ---------------------------------- |
| `npm start`            | Start the development server       |
| `npm run web`          | Start directly in the browser      |
| `npm run lint`         | ESLint                             |
| `npm run typecheck`    | TypeScript, including typed routes |
| `npm run format`       | Format with Prettier               |
| `npm run format:check` | Check formatting                   |
| `npm run doctor`       | Check Expo dependencies and config |

## Project structure

```
src/
  app/                 screens and routes (Expo Router)
    (auth)/            welcome, sign in, sign up
    (app)/(tabs)/      Rutinas · Ciclo · Progreso · Perfil
    (app)/workout/     routine detail, add exercises, live session
    (app)/plan/        plans
    (app)/exercise/    create and edit your own exercises
    (app)/log/         a past session
  components/          feature components and UI primitives (components/ui)
  constants/           theme (colors, spacing, type), tabs, moods
  data/                Supabase queries and mutations as TanStack Query hooks
  lib/                 Supabase client, database types, cycle estimates, formatting
supabase/
  migrations/          schema, row-level security and database functions
  scripts/             optional one-off SQL, such as importing a sample plan into an account
```

## Contributing

Issues and pull requests are welcome. Before opening a pull request, run:

```bash
npm run lint && npm run typecheck && npm run format:check
```

If you change the database, add a new migration in `supabase/migrations/`, then regenerate the types:

```bash
npx supabase gen types typescript --project-id your-project-ref > src/lib/database.types.ts
```
