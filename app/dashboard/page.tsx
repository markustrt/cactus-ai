import { redirect } from "next/navigation";

import { DashboardScreen } from "@/components/dashboard/dashboard-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";
import { taskFromRow, taskSelect, type TaskRow } from "@/lib/db";

export default async function DashboardPage() {
  const { supabase, user } = await requireUser("/dashboard");
  const profile = await getOrCreateProfile(user.id);

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const [{ data: taskRows }, { count }] = await Promise.all([
    supabase.from("tasks").select(taskSelect).eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase
      .from("focus_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("completed", true),
  ]);

  return (
    <DashboardScreen
      profile={profile}
      tasks={(taskRows ?? []).map((row) => taskFromRow(row as TaskRow))}
      completedFocusSessions={count ?? 0}
    />
  );
}
