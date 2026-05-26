import { redirect } from "next/navigation";

import { TasksScreen } from "@/components/tasks/tasks-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";
import { taskFromRow, taskSelect, type TaskRow } from "@/lib/db";

export default async function TasksPage() {
  const { supabase, user } = await requireUser("/tasks");
  const profile = await getOrCreateProfile(user.id);

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const { data } = await supabase
    .from("tasks")
    .select(taskSelect)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <TasksScreen initialTasks={(data ?? []).map((row) => taskFromRow(row as TaskRow))} profile={profile} userId={user.id} />;
}
