import type { DailyPlanInput, PlanBlock, Priority, Task, Workout } from "@/lib/types";
import { clamp, uid } from "@/lib/utils";

const priorityScore: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

function minutesToClock(minutesFromStart: number) {
  const baseHour = 8;
  const total = baseHour * 60 + minutesFromStart;
  const hours = Math.floor(total / 60).toString().padStart(2, "0");
  const minutes = (total % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function scoreTask(task: Task, energyLevel: number) {
  const statusBoost = task.status === "doing" ? 2 : task.status === "done" ? -10 : 0;
  const energyFit = 10 - Math.abs(task.energyCost - energyLevel);
  const brevityBoost = task.estimateMinutes <= 30 ? 0.8 : 0;
  return priorityScore[task.priority] * 4 + energyFit + statusBoost + brevityBoost;
}

export function sortTasksByAiPriority(tasks: Task[], energyLevel: number) {
  return [...tasks].sort((a, b) => scoreTask(b, energyLevel) - scoreTask(a, energyLevel));
}

export function createDailyPlan(input: DailyPlanInput): PlanBlock[] {
  const available = clamp(input.availableMinutes, 30, 600);
  const sortedTasks = sortTasksByAiPriority(
    input.tasks.filter((task) => task.status !== "done"),
    input.energyLevel,
  );

  const focusBlockLength = input.energyLevel >= 7 ? 75 : input.energyLevel >= 4 ? 50 : 25;
  const breakLength = input.energyLevel >= 6 ? 10 : 15;
  const blocks: PlanBlock[] = [];
  let elapsed = 0;

  for (const task of sortedTasks) {
    if (elapsed >= available) {
      break;
    }

    const blockLength = Math.min(task.estimateMinutes, focusBlockLength, available - elapsed);
    if (blockLength < 10) {
      break;
    }

    blocks.push({
      id: uid("block"),
      label: task.title,
      start: minutesToClock(elapsed),
      end: minutesToClock(elapsed + blockLength),
      type: task.energyCost <= 2 ? "admin" : "focus",
      detail:
        task.priority === "high"
          ? "AI priority: protect this while energy is still available."
          : "Batch this into a controlled execution window.",
    });

    elapsed += blockLength;

    if (elapsed + breakLength < available) {
      blocks.push({
        id: uid("break"),
        label: input.energyLevel <= 4 ? "Nervous system reset" : "Clear buffer",
        start: minutesToClock(elapsed),
        end: minutesToClock(elapsed + breakLength),
        type: input.energyLevel <= 4 ? "recovery" : "break",
        detail:
          input.energyLevel <= 4
            ? "Step away, hydrate, and reduce sensory input."
            : "Move, breathe, and return without opening new loops.",
      });
      elapsed += breakLength;
    }
  }

  if (elapsed + 12 <= available) {
    blocks.push({
      id: uid("workout"),
      label: "Workout primer",
      start: minutesToClock(elapsed),
      end: minutesToClock(elapsed + 12),
      type: "workout",
      detail: "A short bodyweight session to stabilize energy.",
    });
  }

  return blocks;
}

export function createWorkout(energyLevel: number, availableMinutes: number): Workout {
  const minutes = clamp(availableMinutes, 5, 45);

  if (energyLevel <= 3) {
    return {
      id: uid("workout"),
      title: "Desert Recovery Flow",
      durationMinutes: Math.min(minutes, 15),
      intensity: "restore",
      blocks: [
        "2m box breathing",
        "3m neck, hips, and ankles",
        "4m slow squats + wall push-ups",
        "3m dead bug + side plank",
        "2m floor breathing cooldown",
      ],
      createdAt: new Date().toISOString(),
    };
  }

  if (energyLevel <= 7) {
    return {
      id: uid("workout"),
      title: "Focus Builder Circuit",
      durationMinutes: Math.min(minutes, 25),
      intensity: "steady",
      blocks: [
        "3m mobility warm-up",
        "4 rounds: 10 squats, 8 push-ups, 20 mountain climbers",
        "45s rest between rounds",
        "3m stretch and nasal breathing",
      ],
      createdAt: new Date().toISOString(),
    };
  }

  return {
    id: uid("workout"),
    title: "High-Energy Performance Sprint",
    durationMinutes: Math.min(minutes, 35),
    intensity: "push",
    blocks: [
      "4m dynamic warm-up",
      "6 rounds: 30s burpees, 30s plank, 30s reverse lunges",
      "60s rest after every two rounds",
      "5m cooldown walk and stretch",
    ],
    createdAt: new Date().toISOString(),
  };
}
