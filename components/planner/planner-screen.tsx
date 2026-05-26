"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, Check, ListChecks, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createDailyPlan } from "@/lib/planner";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { PlanBlock, Profile, Task } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";

function blockStyle(type: PlanBlock["type"]) {
  if (type === "focus") {
    return "border-primary/30 bg-primary/10";
  }

  if (type === "workout") {
    return "border-teal-300/30 bg-teal-300/10";
  }

  if (type === "recovery") {
    return "border-sky-300/30 bg-sky-300/10";
  }

  return "border-white/10 bg-white/[0.065]";
}

export function PlannerScreen({
  tasks,
  profile,
  userId,
  initialBlocks,
}: {
  tasks: Task[];
  profile: Profile;
  userId: string;
  initialBlocks: PlanBlock[];
}) {
  const activeTasks = tasks.filter((task) => task.status !== "done");
  const [energy, setEnergy] = useState(profile.energyBaseline);
  const [availableMinutes, setAvailableMinutes] = useState(240);
  const [goals, setGoals] = useState(profile.focusGoal ?? "");
  const [selectedIds, setSelectedIds] = useState<string[]>(activeTasks.map((task) => task.id));
  const [blocks, setBlocks] = useState<PlanBlock[]>(initialBlocks);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTask(id: string) {
    setSelectedIds((current) => (current.includes(id) ? current.filter((taskId) => taskId !== id) : [...current, id]));
  }

  async function generatePlan() {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    const selectedTasks = activeTasks.filter((task) => selectedIds.includes(task.id));
    const planTasks = selectedTasks.length ? selectedTasks : activeTasks;
    const nextBlocks = createDailyPlan({
      energyLevel: energy,
      availableMinutes,
      goals,
      tasks: planTasks,
    });

    setSaving(true);
    setError(null);

    let insertError: { message: string } | null = null;

    try {
      const result = await supabase.from("daily_plans").insert({
        user_id: userId,
        energy_level: energy,
        available_minutes: availableMinutes,
        goals: goals.trim() || null,
        blocks: nextBlocks,
      });

      insertError = result.error;
    } catch {
      insertError = { message: "Unable to save plan." };
    }

    setSaving(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setBlocks(nextBlocks);
  }

  return (
    <AppShell
      title="AI Planner"
      subtitle="Generate a daily plan from your real tasks."
    >
      <MotionPage>
        {activeTasks.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <ListChecks className="size-7" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold">Add tasks before planning</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                The planner only appears after you have real tasks in Supabase.
              </p>
              <Button asChild className="mt-6">
                <Link href="/tasks">Create task</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <Card>
              <CardHeader>
                <CardTitle>Inputs</CardTitle>
                <p className="text-sm text-muted-foreground">Energy, time, task selection, and goals shape the schedule.</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-xl border border-primary/20 bg-primary/10 p-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="planner-energy">Energy level</Label>
                    <span className="text-lg font-semibold text-primary">{energy}/10</span>
                  </div>
                  <input
                    id="planner-energy"
                    type="range"
                    min="1"
                    max="10"
                    value={energy}
                    onChange={(event) => setEnergy(Number(event.target.value))}
                    className="mt-4 h-2 w-full accent-primary"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="available-time">Available time</Label>
                  <Input
                    id="available-time"
                    type="number"
                    min={30}
                    step={15}
                    value={availableMinutes}
                    onChange={(event) => setAvailableMinutes(Number(event.target.value))}
                  />
                  <p className="text-xs text-muted-foreground">{formatMinutes(availableMinutes)} available for planned work.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goals">Goals</Label>
                  <Textarea id="goals" value={goals} onChange={(event) => setGoals(event.target.value)} />
                </div>

                <div className="space-y-3">
                  <Label>Tasks</Label>
                  {activeTasks.map((task) => {
                    const selected = selectedIds.includes(task.id);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-primary/30 bg-primary/10"
                            : "border-white/10 bg-white/[0.055] hover:bg-white/[0.08]"
                        }`}
                      >
                        <span>
                          <span className="block font-medium">{task.title}</span>
                          <span className="text-sm text-muted-foreground">
                            {task.priority} · {formatMinutes(task.estimateMinutes)}
                          </span>
                        </span>
                        <span
                          className={`flex size-7 items-center justify-center rounded-full ${
                            selected ? "bg-primary text-primary-foreground" : "bg-white/[0.08]"
                          }`}
                        >
                          {selected ? <Check className="size-4" /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {error ? (
                  <div className="rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-100">{error}</div>
                ) : null}

                <Button onClick={generatePlan} disabled={saving} className="w-full">
                  <Sparkles className="size-4" />
                  {saving ? "Saving plan..." : "Generate optimized day"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>Optimized schedule</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {blocks.length ? "Most recent saved plan." : "Generate a plan to create saved blocks."}
                  </p>
                </div>
                <Badge>{blocks.length} blocks</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                {blocks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/[0.15] p-8 text-center text-sm text-muted-foreground">
                    No plan generated yet.
                  </div>
                ) : null}

                {blocks.map((block) => (
                  <article key={block.id} className={`rounded-xl border p-4 transition hover:border-primary/25 ${blockStyle(block.type)}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <CalendarClock className="size-4 text-primary" />
                          <h2 className="font-semibold text-foreground">{block.label}</h2>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">{block.detail}</p>
                      </div>
                      <div className="rounded-full bg-black/[0.28] px-3 py-1 text-xs text-foreground">
                        {block.start}-{block.end}
                      </div>
                    </div>
                  </article>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </MotionPage>
    </AppShell>
  );
}
