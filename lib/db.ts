import type { PlanBlock, Priority, Profile, Task, TaskInput, TaskStatus, Workout } from "@/lib/types";

export const taskSelect =
  "id,user_id,title,notes,priority,estimated_minutes,status,energy_cost,created_at,updated_at";
export const profileSelect =
  "id,email,full_name,avatar_url,energy_baseline,streak_count,onboarding_completed,focus_goal,preferred_session_minutes";
export const workoutSelect = "id,user_id,title,duration_minutes,intensity,blocks,completed_at";
export const dailyPlanSelect = "id,user_id,plan_date,energy_level,available_minutes,goals,blocks,created_at";

export type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  priority: Priority;
  estimated_minutes: number;
  status: TaskStatus;
  energy_cost: number;
  created_at: string;
  updated_at: string;
};

export type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  energy_baseline: number | null;
  streak_count: number | null;
  onboarding_completed: boolean | null;
  focus_goal: string | null;
  preferred_session_minutes: number | null;
};

export type WorkoutRow = {
  id: string;
  user_id: string;
  title: string;
  duration_minutes: number;
  intensity: Workout["intensity"];
  blocks: unknown;
  completed_at: string;
};

export type DailyPlanRow = {
  id: string;
  user_id: string;
  plan_date: string;
  energy_level: number;
  available_minutes: number;
  goals: string | null;
  blocks: unknown;
  created_at: string;
};

export function taskFromRow(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    notes: row.notes ?? undefined,
    priority: row.priority,
    estimateMinutes: row.estimated_minutes,
    status: row.status,
    energyCost: row.energy_cost,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function taskToInsert(input: TaskInput, userId: string) {
  return {
    user_id: userId,
    title: input.title,
    notes: input.notes || null,
    priority: input.priority,
    estimated_minutes: input.estimateMinutes,
    status: input.status,
    energy_cost: input.energyCost,
  };
}

export function taskToUpdate(input: TaskInput) {
  return {
    title: input.title,
    notes: input.notes || null,
    priority: input.priority,
    estimated_minutes: input.estimateMinutes,
    status: input.status,
    energy_cost: input.energyCost,
    updated_at: new Date().toISOString(),
  };
}

export function profileFromRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    energyBaseline: row.energy_baseline ?? 6,
    streakCount: row.streak_count ?? 0,
    onboardingCompleted: Boolean(row.onboarding_completed),
    focusGoal: row.focus_goal,
    preferredSessionMinutes: row.preferred_session_minutes ?? 25,
  };
}

export function workoutFromRow(row: WorkoutRow): Workout {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    durationMinutes: row.duration_minutes,
    intensity: row.intensity,
    blocks: Array.isArray(row.blocks) ? row.blocks.map(String) : [],
    createdAt: row.completed_at,
  };
}

export function planBlocksFromRow(row?: DailyPlanRow | null): PlanBlock[] {
  if (!row || !Array.isArray(row.blocks)) {
    return [];
  }

  return row.blocks as PlanBlock[];
}
