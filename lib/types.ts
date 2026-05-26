export type Priority = "low" | "medium" | "high";

export type TaskStatus = "todo" | "doing" | "done";

export type Task = {
  id: string;
  userId?: string;
  title: string;
  notes?: string;
  priority: Priority;
  estimateMinutes: number;
  status: TaskStatus;
  energyCost: number;
  createdAt: string;
  updatedAt?: string;
};

export type Profile = {
  id: string;
  email?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  energyBaseline: number;
  streakCount: number;
  onboardingCompleted: boolean;
  focusGoal?: string | null;
  preferredSessionMinutes: number;
};

export type DailyPlanInput = {
  energyLevel: number;
  availableMinutes: number;
  goals: string;
  tasks: Task[];
};

export type PlanBlock = {
  id: string;
  label: string;
  start: string;
  end: string;
  type: "focus" | "break" | "admin" | "recovery" | "workout";
  detail: string;
};

export type Workout = {
  id: string;
  userId?: string;
  title: string;
  durationMinutes: number;
  intensity: "restore" | "steady" | "push";
  blocks: string[];
  createdAt: string;
};

export type TaskInput = {
  title: string;
  notes?: string;
  priority: Priority;
  estimateMinutes: number;
  status: TaskStatus;
  energyCost: number;
};

export type PlanInput = {
  energyLevel: number;
  availableMinutes: number;
  goals: string;
  taskIds: string[];
};
