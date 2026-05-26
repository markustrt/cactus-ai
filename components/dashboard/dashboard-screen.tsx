import Link from "next/link";
import { ArrowRight, BatteryCharging, CheckCircle2, Flame, Gauge, ListChecks, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { StatCard } from "@/components/layout/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { createDailyPlan, sortTasksByAiPriority } from "@/lib/planner";
import type { Profile, Task } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";

function planTone(type: string) {
  if (type === "focus") {
    return "bg-primary/[0.15] text-primary";
  }

  if (type === "workout") {
    return "bg-teal-300/[0.12] text-teal-100";
  }

  return "bg-white/[0.08] text-muted-foreground";
}

export function DashboardScreen({
  profile,
  tasks,
  completedFocusSessions,
}: {
  profile: Profile;
  tasks: Task[];
  completedFocusSessions: number;
}) {
  const done = tasks.filter((task) => task.status === "done").length;
  const activeTasks = tasks.filter((task) => task.status !== "done");
  const completionRatio = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const focusScore = tasks.length
    ? Math.min(98, Math.round(profile.energyBaseline * 8 + completionRatio * 0.28 + profile.streakCount * 2))
    : 0;
  const sortedTasks = sortTasksByAiPriority(tasks, profile.energyBaseline).slice(0, 4);
  const plan = tasks.length
    ? createDailyPlan({
        energyLevel: profile.energyBaseline,
        availableMinutes: 180,
        goals: profile.focusGoal ?? "",
        tasks,
      }).slice(0, 4)
    : [];

  return (
    <AppShell
      title="Today Command"
      subtitle={
        profile.fullName
          ? `Welcome back, ${profile.fullName}.`
          : "Your private performance workspace."
      }
      action={
        <Button asChild size="sm">
          <Link href={tasks.length ? "/planner" : "/tasks"}>{tasks.length ? "Plan day" : "Add task"}</Link>
        </Button>
      }
    >
      <MotionPage className="space-y-5">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Energy"
            value={`${profile.energyBaseline}/10`}
            detail="Set during onboarding and used for planning."
            icon={BatteryCharging}
          />
          <StatCard
            label="Focus score"
            value={tasks.length ? `${focusScore}` : "-"}
            detail={tasks.length ? "Calculated from your tasks and session history." : "Add tasks to calculate this."}
            icon={Gauge}
            tone="teal"
          />
          <StatCard
            label="Active tasks"
            value={`${activeTasks.length}`}
            detail={tasks.length ? `${done} completed with ${completionRatio}% completion.` : "No tasks created yet."}
            icon={ListChecks}
            tone="white"
          />
          <StatCard
            label="Focus sessions"
            value={`${completedFocusSessions}`}
            detail={`${profile.streakCount} day consistency streak.`}
            icon={Flame}
          />
        </section>

        {tasks.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <ListChecks className="size-7" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold">Create your first task</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                Cactus AI needs real tasks before it can build a useful plan, focus queue, or performance dashboard.
              </p>
              <Button asChild className="mt-6">
                <Link href="/tasks">
                  Add your first task
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <Card>
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>AI plan preview</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Generated from your current tasks and energy baseline.
                  </p>
                </div>
                <Badge>{plan.length} blocks</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                {plan.map((block) => (
                  <div key={block.id} className="rounded-xl border border-white/10 bg-white/[0.055] p-4 transition hover:border-primary/25">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{block.label}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{block.detail}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${planTone(block.type)}`}>{block.type}</span>
                        <span className="text-xs text-muted-foreground">
                          {block.start}-{block.end}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                <Button asChild variant="outline" className="w-full">
                  <Link href="/planner">
                    Open planner
                    <Sparkles className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Task queue</CardTitle>
                <p className="text-sm text-muted-foreground">Sorted by priority and energy fit.</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {sortedTasks.map((task) => (
                  <div key={task.id} className="rounded-xl border border-white/10 bg-white/[0.055] p-4 transition hover:border-primary/25">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{task.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {task.priority} · {formatMinutes(task.estimateMinutes)} · energy {task.energyCost}
                        </p>
                      </div>
                      <Badge variant={task.status === "done" ? "default" : task.priority === "high" ? "danger" : "secondary"}>
                        {task.status === "done" ? <CheckCircle2 className="mr-1 size-3" /> : null}
                        {task.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-muted-foreground">Completion</span>
                    <span>{completionRatio}%</span>
                  </div>
                  <Progress value={completionRatio} />
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </MotionPage>
    </AppShell>
  );
}
