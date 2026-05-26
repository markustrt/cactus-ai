"use client";

import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { TaskEditor } from "@/components/tasks/task-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { taskFromRow, taskToInsert, taskToUpdate, taskSelect, type TaskRow } from "@/lib/db";
import { scoreTask, sortTasksByAiPriority } from "@/lib/planner";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Profile, Task, TaskInput, TaskStatus } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";

const statusOptions: TaskStatus[] = ["todo", "doing", "done"];

function priorityVariant(priority: Task["priority"]) {
  if (priority === "high") {
    return "danger";
  }

  if (priority === "medium") {
    return "warning";
  }

  return "secondary";
}

export function TasksScreen({
  initialTasks,
  profile,
  userId,
}: {
  initialTasks: Task[];
  profile: Profile;
  userId: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedTask = tasks.find((task) => task.id === selectedId) ?? null;
  const sortedTasks = useMemo(() => sortTasksByAiPriority(tasks, profile.energyBaseline), [profile.energyBaseline, tasks]);

  async function upsertTask(input: TaskInput) {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSaving(true);
    setError(null);

    let result: { data: unknown; error: { message: string } | null } | null = null;

    try {
      result = await (selectedTask
        ? supabase
            .from("tasks")
            .update(taskToUpdate(input))
            .eq("id", selectedTask.id)
            .eq("user_id", userId)
            .select(taskSelect)
            .single()
        : supabase.from("tasks").insert(taskToInsert(input, userId)).select(taskSelect).single());
    } catch {
      setSaving(false);
      setError("Unable to save task.");
      return;
    }

    if (!result) {
      setSaving(false);
      setError("Unable to save task.");
      return;
    }

    const { data, error: requestError } = result;
    setSaving(false);

    if (requestError || !data) {
      setError(requestError?.message ?? "Unable to save task.");
      return;
    }

    const nextTask = taskFromRow(data as TaskRow);
    setTasks((current) =>
      selectedTask
        ? current.map((task) => (task.id === nextTask.id ? nextTask : task))
        : [nextTask, ...current],
    );
    setSelectedId(null);
    router.refresh();
  }

  async function deleteTask(id: string) {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setError(null);
    let deleteError: { message: string } | null = null;

    try {
      const result = await supabase.from("tasks").delete().eq("id", id).eq("user_id", userId);
      deleteError = result.error;
    } catch {
      deleteError = { message: "Unable to delete task." };
    }

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setTasks((current) => current.filter((task) => task.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
    router.refresh();
  }

  async function setStatus(task: Task, status: TaskStatus) {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setError(null);
    let data: unknown = null;
    let updateError: { message: string } | null = null;

    try {
      const result = await supabase
        .from("tasks")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", task.id)
        .eq("user_id", userId)
        .select(taskSelect)
        .single();

      data = result.data;
      updateError = result.error;
    } catch {
      updateError = { message: "Unable to update task status." };
    }

    if (updateError || !data) {
      setError(updateError?.message ?? "Unable to update task status.");
      return;
    }

    const nextTask = taskFromRow(data as TaskRow);
    setTasks((current) => current.map((item) => (item.id === nextTask.id ? nextTask : item)));
    router.refresh();
  }

  return (
    <AppShell
      title="Tasks"
      subtitle="Your real task database. Add only work you want Cactus AI to reason about."
    >
      <MotionPage className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <TaskEditor selectedTask={selectedTask} onSave={upsertTask} onCancel={() => setSelectedId(null)} saving={saving} />

        <Card>
          <CardHeader>
            <CardTitle>Priority queue</CardTitle>
            <p className="text-sm text-muted-foreground">
              Sorted using your energy baseline of {profile.energyBaseline}/10.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {error ? (
              <div className="rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-100">{error}</div>
            ) : null}

            {sortedTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.15] p-8 text-center">
                <h2 className="text-xl font-semibold">No tasks yet</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                  Create your first task to unlock the dashboard, planner, and focus mode.
                </p>
              </div>
            ) : null}

            {sortedTasks.map((task) => (
              <article key={task.id} className="rounded-xl border border-white/10 bg-white/[0.055] p-4 transition hover:border-primary/25">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-semibold">{task.title}</h2>
                      <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
                    </div>
                    {task.notes ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{task.notes}</p> : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon" aria-label="Edit task" onClick={() => setSelectedId(task.id)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Delete task" onClick={() => deleteTask(task.id)}>
                      <Trash2 className="size-4 text-rose-200" />
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-white/[0.07] px-2.5 py-1">{formatMinutes(task.estimateMinutes)}</span>
                    <span className="rounded-full bg-white/[0.07] px-2.5 py-1">energy {task.energyCost}</span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">
                      AI score {Math.max(0, Math.round(scoreTask(task, profile.energyBaseline)))}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/20 p-1">
                    {statusOptions.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatus(task, status)}
                        className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                          task.status === status
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </CardContent>
        </Card>
      </MotionPage>
    </AppShell>
  );
}
