# FlowDesk

One organized desk for your whole life. Tasks, My Day, projects, lists, notes and a calendar in one workspace.

Built with Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui and Supabase (Postgres + Auth).

## Setup

1. Install dependencies

   ```bash
   npm install
   ```

2. Copy the environment file and fill it in

   ```bash
   cp .env.example .env.local
   ```

3. Create a Supabase project, then run every file in `supabase/migrations/` in order
   (SQL Editor, or `supabase db push`). The newest one is
   `20261217000000_profile_preferences.sql` (Settings: username, bio, language,
   date format, landing page).

4. In Supabase go to **Authentication -> URL Configuration** and add these Redirect URLs:

   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-URL/auth/callback`

   Without this, the confirm-email and reset-password links will not work.

5. Start the app

   ```bash
   npm run dev
   ```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests (Vitest) |

## Project layout

```
src/app/(auth)        login, register, forgot/reset password
src/app/auth/callback email link handler (URL: /auth/callback)
src/app/(dashboard)   the signed-in app
src/features/*        server actions and UI for each module
src/lib               Supabase clients, validation, helpers
supabase/migrations   database schema and RLS policies
```

## Rules for this project

- Every table has Row Level Security. Never skip it.
- Schema changes go in a new file in `supabase/migrations/`. No edits in the dashboard.
- Secret keys stay on the server. Only `NEXT_PUBLIC_` values reach the browser.