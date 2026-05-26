"use client";

import { Save, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Priority, Task, TaskInput, TaskStatus } from "@/lib/types";

type TaskDraft = {
  title: string;
  notes: string;
  priority: Priority;
  estimateMinutes: number;
  status: TaskStatus;
  energyCost: number;
};

const emptyDraft: TaskDraft = {
  title: "",
  notes: "",
  priority: "medium",
  estimateMinutes: 30,
  status: "todo",
  energyCost: 4,
};

export function TaskEditor({
  selectedTask,
  onSave,
  onCancel,
  saving,
}: {
  selectedTask?: Task | null;
  onSave: (task: TaskInput) => void | Promise<void>;
  onCancel: () => void;
  saving?: boolean;
}) {
  const [draft, setDraft] = useState<TaskDraft>(emptyDraft);

  useEffect(() => {
    if (selectedTask) {
      setDraft({
        title: selectedTask.title,
        notes: selectedTask.notes ?? "",
        priority: selectedTask.priority,
        estimateMinutes: selectedTask.estimateMinutes,
        status: selectedTask.status,
        energyCost: selectedTask.energyCost,
      });
      return;
    }

    setDraft(emptyDraft);
  }, [selectedTask]);

  async function saveTask() {
    if (!draft.title.trim()) {
      return;
    }

    await onSave({
      title: draft.title.trim(),
      notes: draft.notes.trim() || undefined,
      priority: draft.priority,
      estimateMinutes: draft.estimateMinutes,
      status: draft.status,
      energyCost: draft.energyCost,
    });

    if (!selectedTask) {
      setDraft(emptyDraft);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>{selectedTask ? "Edit task" : "Create task"}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Capture enough context for smart daily planning.</p>
          </div>
          <Sparkles className="size-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="task-title">Title</Label>
          <Input
            id="task-title"
            value={draft.title}
            placeholder="Ship product spec"
            onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-notes">Notes</Label>
          <Textarea
            id="task-notes"
            value={draft.notes}
            placeholder="Constraints, success criteria, blockers..."
            onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="task-priority">Priority</Label>
            <select
              id="task-priority"
              value={draft.priority}
              onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value as Priority }))}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.08] px-3 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-ring"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-status">Status</Label>
            <select
              id="task-status"
              value={draft.status}
              onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as TaskStatus }))}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.08] px-3 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-ring"
            >
              <option value="todo">Todo</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-estimate">Estimate</Label>
            <Input
              id="task-estimate"
              type="number"
              min={5}
              step={5}
              value={draft.estimateMinutes}
              onChange={(event) =>
                setDraft((current) => ({ ...current, estimateMinutes: Number(event.target.value) }))
              }
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.055] p-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="task-energy">Energy cost</Label>
            <span className="text-sm text-primary">{draft.energyCost}/10</span>
          </div>
          <input
            id="task-energy"
            type="range"
            min="1"
            max="10"
            value={draft.energyCost}
            onChange={(event) => setDraft((current) => ({ ...current, energyCost: Number(event.target.value) }))}
            className="mt-4 h-2 w-full accent-primary"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={saveTask} disabled={saving} className="flex-1">
            <Save className="size-4" />
            {saving ? "Saving..." : selectedTask ? "Save changes" : "Create task"}
          </Button>
          {selectedTask ? (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
