create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  energy_baseline integer default 6 check (energy_baseline between 1 and 10),
  streak_count integer default 0,
  onboarding_completed boolean default false,
  focus_goal text,
  preferred_session_minutes integer default 25,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles add column if not exists onboarding_completed boolean default false;
alter table public.profiles add column if not exists focus_goal text;
alter table public.profiles add column if not exists preferred_session_minutes integer default 25;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  estimated_minutes integer not null default 30,
  energy_cost integer not null default 4 check (energy_cost between 1 and 10),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  due_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  duration_minutes integer not null,
  completed boolean not null default false,
  started_at timestamptz default now(),
  ended_at timestamptz
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  duration_minutes integer not null,
  intensity text not null check (intensity in ('restore', 'steady', 'push')),
  blocks jsonb not null default '[]'::jsonb,
  completed_at timestamptz default now()
);

create table if not exists public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null default current_date,
  energy_level integer not null check (energy_level between 1 and 10),
  available_minutes integer not null,
  goals text,
  blocks jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

create index if not exists tasks_user_created_idx on public.tasks(user_id, created_at desc);
create index if not exists focus_sessions_user_started_idx on public.focus_sessions(user_id, started_at desc);
create index if not exists workouts_user_completed_idx on public.workouts(user_id, completed_at desc);
create index if not exists daily_plans_user_created_idx on public.daily_plans(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.workouts enable row level security;
alter table public.daily_plans enable row level security;

drop policy if exists "Profiles are owned by the authenticated user" on public.profiles;
create policy "Profiles are owned by the authenticated user"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Tasks are owned by the authenticated user" on public.tasks;
create policy "Tasks are owned by the authenticated user"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Focus sessions are owned by the authenticated user" on public.focus_sessions;
create policy "Focus sessions are owned by the authenticated user"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Workouts are owned by the authenticated user" on public.workouts;
create policy "Workouts are owned by the authenticated user"
  on public.workouts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Daily plans are owned by the authenticated user" on public.daily_plans;
create policy "Daily plans are owned by the authenticated user"
  on public.daily_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        avatar_url = excluded.avatar_url,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
