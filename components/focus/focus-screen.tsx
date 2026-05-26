"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ListChecks, Maximize2, Pause, Play, RotateCcw, Timer } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Profile, Task } from "@/lib/types";

const presets = [25, 50, 90];

function displayTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function FocusScreen({
  tasks,
  profile,
  userId,
  initialCompletedSessions,
}: {
  tasks: Task[];
  profile: Profile;
  userId: string;
  initialCompletedSessions: number;
}) {
  const activeTasks = useMemo(() => tasks.filter((task) => task.status !== "done"), [tasks]);
  const [taskId, setTaskId] = useState(activeTasks[0]?.id ?? "");
  const [minutes, setMinutes] = useState(profile.preferredSessionMinutes);
  const [secondsLeft, setSecondsLeft] = useState(profile.preferredSessionMinutes * 60);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(initialCompletedSessions);
  const [streak, setStreak] = useState(profile.streakCount);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedTask = activeTasks.find((task) => task.id === taskId) ?? activeTasks[0];
  const totalSeconds = minutes * 60;
  const progress = totalSeconds ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  useEffect(() => {
    if (!taskId && activeTasks[0]) {
      setTaskId(activeTasks[0].id);
    }
  }, [activeTasks, taskId]);

  useEffect(() => {
    if (!running) {
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          setRunning(false);
          void completeSession(true);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running]);

  function resetSession(nextMinutes = minutes) {
    setMinutes(nextMinutes);
    setSecondsLeft(nextMinutes * 60);
    setRunning(false);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        return;
      }

      await document.exitFullscreen?.();
    } catch {
      setError("Unable to change fullscreen mode.");
    }
  }

  async function completeSession(fromTimer = false) {
    const supabase = getSupabaseClient();

    if (!supabase || !selectedTask) {
      setError("Select a task before completing a focus session.");
      return;
    }

    setRunning(false);
    setSaving(true);
    setError(null);

    const duration = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60) || minutes);
    const endedAt = new Date().toISOString();
    const nextStreak = streak + 1;

    let sessionError: { message: string } | null = null;

    try {
      const result = await supabase.from("focus_sessions").insert({
        user_id: userId,
        task_id: selectedTask.id,
        duration_minutes: duration,
        completed: true,
        ended_at: endedAt,
      });

      sessionError = result.error;

      if (!sessionError) {
        await supabase.from("profiles").update({ streak_count: nextStreak, updated_at: endedAt }).eq("id", userId);
      }
    } catch {
      sessionError = { message: "Unable to save focus session." };
    }

    setSaving(false);

    if (sessionError) {
      setError(sessionError.message);
      return;
    }

    setCompletedSessions((count) => count + 1);
    setStreak(nextStreak);
    if (!fromTimer) {
      setSecondsLeft(0);
    }
  }

  return (
    <AppShell
      title="Focus Mode"
      subtitle="One real task, one timed block, one completion record."
      action={
        activeTasks.length ? (
          <Button variant="secondary" size="sm" onClick={toggleFullscreen}>
            <Maximize2 className="size-4" />
            Full
          </Button>
        ) : null
      }
    >
      <MotionPage>
        {activeTasks.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <ListChecks className="size-7" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold">No focus task yet</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                Add a task first, then come back to start a tracked focus session.
              </p>
              <Button asChild className="mt-6">
                <Link href="/tasks">Add task</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <Card className="overflow-hidden">
              <CardContent className="relative flex min-h-[520px] flex-col items-center justify-center p-6 text-center sm:p-10">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
                <Badge className="mb-5">Session {completedSessions + 1}</Badge>
                <div className="text-7xl font-semibold leading-none sm:text-8xl lg:text-9xl">{displayTime(secondsLeft)}</div>
                <div className="mt-8 w-full max-w-md">
                  <Progress value={progress} />
                </div>

                <div className="mt-8 max-w-xl">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Current task</p>
                  <h2 className="mt-3 text-2xl font-semibold">{selectedTask?.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {selectedTask?.notes ?? "Keep the block narrow, visible, and finishable."}
                  </p>
                </div>

                {error ? (
                  <div className="mt-6 rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-100">{error}</div>
                ) : null}

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button size="lg" onClick={() => setRunning((current) => !current)} disabled={secondsLeft === 0 || saving}>
                    {running ? <Pause className="size-5" /> : <Play className="size-5" />}
                    {running ? "Pause" : "Start"}
                  </Button>
                  <Button variant="secondary" size="lg" onClick={() => resetSession()} disabled={saving}>
                    <RotateCcw className="size-5" />
                    Reset
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => completeSession()} disabled={saving}>
                    <CheckCircle2 className="size-5" />
                    {saving ? "Saving..." : "Complete"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle>Session setup</CardTitle>
                  <p className="text-sm text-muted-foreground">Pick the database task this session belongs to.</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="focus-task" className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      Task
                    </label>
                    <select
                      id="focus-task"
                      value={selectedTask?.id ?? ""}
                      onChange={(event) => setTaskId(event.target.value)}
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.08] px-3 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-ring"
                    >
                      {activeTasks.map((task) => (
                        <option key={task.id} value={task.id}>
                          {task.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {presets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => resetSession(preset)}
                        className={`rounded-xl border px-3 py-4 text-center transition ${
                          minutes === preset
                            ? "border-primary/40 bg-primary text-primary-foreground"
                            : "border-white/10 bg-white/[0.055] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
                        }`}
                      >
                        <span className="text-lg font-semibold">{preset}</span>
                        <span className="block text-xs opacity-75">min</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Session history</CardTitle>
                  <p className="text-sm text-muted-foreground">Saved focus sessions from Supabase.</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-primary/20 bg-primary/10 p-4">
                      <Timer className="size-5 text-primary" />
                      <p className="mt-4 text-3xl font-semibold">{completedSessions}</p>
                      <p className="text-sm text-muted-foreground">completed</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.055] p-4">
                      <CheckCircle2 className="size-5 text-primary" />
                      <p className="mt-4 text-3xl font-semibold">{streak}</p>
                      <p className="text-sm text-muted-foreground">streak</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </MotionPage>
    </AppShell>
  );
}
