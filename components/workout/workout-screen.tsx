"use client";

import { CheckCircle2, Dumbbell, RotateCcw } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { workoutFromRow, workoutSelect, type WorkoutRow } from "@/lib/db";
import { createWorkout } from "@/lib/planner";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Profile, Workout } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";

const quickDurations = [5, 10, 15];

function intensityTone(intensity: Workout["intensity"]) {
  if (intensity === "push") {
    return "danger";
  }

  if (intensity === "steady") {
    return "warning";
  }

  return "secondary";
}

export function WorkoutScreen({
  profile,
  userId,
  initialHistory,
}: {
  profile: Profile;
  userId: string;
  initialHistory: Workout[];
}) {
  const [energy, setEnergy] = useState(profile.energyBaseline);
  const [duration, setDuration] = useState(10);
  const [workout, setWorkout] = useState<Workout>(() => createWorkout(profile.energyBaseline, 10));
  const [history, setHistory] = useState(initialHistory);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function regenerate(nextEnergy = energy, nextDuration = duration) {
    setWorkout(createWorkout(nextEnergy, nextDuration));
  }

  async function completeWorkout() {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSaving(true);
    setError(null);

    let data: unknown = null;
    let insertError: { message: string } | null = null;

    try {
      const result = await supabase
        .from("workouts")
        .insert({
          user_id: userId,
          title: workout.title,
          duration_minutes: workout.durationMinutes,
          intensity: workout.intensity,
          blocks: workout.blocks,
        })
        .select(workoutSelect)
        .single();

      data = result.data;
      insertError = result.error;
    } catch {
      insertError = { message: "Unable to save workout." };
    }

    setSaving(false);

    if (insertError || !data) {
      setError(insertError?.message ?? "Unable to save workout.");
      return;
    }

    setHistory((current) => [workoutFromRow(data as WorkoutRow), ...current]);
  }

  return (
    <AppShell
      title="Workout Generator"
      subtitle="Optional movement support generated from your profile baseline."
      action={
        <Button size="sm" onClick={() => regenerate()}>
          <RotateCcw className="size-4" />
          New
        </Button>
      }
    >
      <MotionPage className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>{workout.title}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatMinutes(workout.durationMinutes)} · built for {energy}/10 energy
              </p>
            </div>
            <Badge variant={intensityTone(workout.intensity)}>{workout.intensity}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-primary/20 bg-primary/10 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary">Readiness</p>
                  <p className="mt-2 text-5xl font-semibold">{energy}</p>
                </div>
                <Dumbbell className="size-11 text-primary" />
              </div>
              <input
                aria-label="Workout energy level"
                type="range"
                min="1"
                max="10"
                value={energy}
                onChange={(event) => {
                  const nextEnergy = Number(event.target.value);
                  setEnergy(nextEnergy);
                  regenerate(nextEnergy, duration);
                }}
                className="mt-6 h-2 w-full accent-primary"
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {quickDurations.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => {
                    setDuration(minutes);
                    regenerate(energy, minutes);
                  }}
                  className={`rounded-xl border px-3 py-4 text-center transition ${
                    duration === minutes
                      ? "border-primary/40 bg-primary text-primary-foreground"
                      : "border-white/10 bg-white/[0.055] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
                  }`}
                >
                  <span className="text-lg font-semibold">{minutes}</span>
                  <span className="block text-xs opacity-75">min</span>
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-3">
              {workout.blocks.map((block, index) => (
                <div key={`${block}-${index}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.055] p-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/[0.15] text-sm font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-sm text-green-50/[0.88]">{block}</span>
                </div>
              ))}
            </div>

            {error ? (
              <div className="mt-5 rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-100">{error}</div>
            ) : null}

            <Button onClick={completeWorkout} disabled={saving} className="mt-5 w-full">
              <CheckCircle2 className="size-4" />
              {saving ? "Saving..." : "Save completed workout"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>History</CardTitle>
            <p className="text-sm text-muted-foreground">Saved workout sessions from Supabase.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {history.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.15] p-8 text-center text-sm text-muted-foreground">
                No saved workouts yet.
              </div>
            ) : null}
            {history.map((item) => (
              <div key={`${item.id}-${item.createdAt}`} className="rounded-xl border border-white/10 bg-white/[0.055] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatMinutes(item.durationMinutes)} · {item.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <Badge variant={intensityTone(item.intensity)}>{item.intensity}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </MotionPage>
    </AppShell>
  );
}
