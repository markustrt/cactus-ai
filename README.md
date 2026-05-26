# Cactus AI

Modern AI productivity PWA built with Next.js 15, TypeScript, Tailwind CSS, shadcn-style UI primitives, Supabase, and Framer Motion.

## Project Structure

```txt
app/
  dashboard/      Main performance dashboard
  tasks/          Task CRUD and AI priority queue
  focus/          Pomodoro and distraction-free focus mode
  planner/        Basic AI planner logic
  workout/        Energy-based workout generator
  login/          Supabase Google auth entry
  onboarding/     First-run profile setup
  auth/callback/  Supabase OAuth session exchange
components/
  auth/
  dashboard/
  focus/
  landing/
  layout/
  login/
  onboarding/
  planner/
  tasks/
  ui/             shadcn-style primitives
  workout/
lib/
  auth.ts         Protected server auth helpers
  db.ts           Supabase row mappers
  planner.ts      Local AI-style scheduling and workout logic
  supabase/
    client.ts     Browser Supabase client
    server.ts     Server Supabase client
  types.ts
public/
  manifest.json
  sw.js
  icon.svg
supabase/
  schema.sql
```

## Setup

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.local.example` to enable Supabase Google login:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://wcqvcohpochwxbruqfhp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=PASTE_YOUR_SUPABASE_PUBLIC_ANON_KEY_HERE
```

Paste the Supabase anon key in `.env.local` on this exact line:

```bash
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

Use the `anon public` key from Supabase Project Settings -> API. Do not paste the `service_role` key into the app.

On Windows you can run:

```powershell
.\configure-supabase.cmd
```

It writes `.env.local` and restarts the local app.

Run `supabase/schema.sql` in Supabase SQL editor to create:

- `profiles`
- `tasks`
- `focus_sessions`
- `workouts`
- `daily_plans`

## PWA Notes

The app includes a manifest, maskable SVG icon, service worker, offline route, and standalone mobile display settings. The service worker registers in production builds.

## Product Flow

Landing -> Login -> Onboarding -> Dashboard -> Add Tasks -> AI Plan -> Focus Mode.

The previous standalone static build has been removed so production data only comes from Supabase.
