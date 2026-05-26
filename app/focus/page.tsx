import { redirect } from "next/navigation";

import { FocusScreen } from "@/components/focus/focus-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";
import { taskFromRow, taskSelect, type TaskRow } from "@/lib/db";

export default async function FocusPage() {
  const { supabase, user } = await requireUser("/focus");
  const profile = await getOrCreateProfile(user.id);

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const [{ data: taskRows }, { count }] = await Promise.all([
    supabase
      .from("tasks")
      .select(taskSelect)
      .eq("user_id", user.id)
      .neq("status", "done")
      .order("created_at", { ascending: false }),
    supabase
      .from("focus_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("completed", true),
  ]);

  return (
    <FocusScreen
      tasks={(taskRows ?? []).map((row) => taskFromRow(row as TaskRow))}
      profile={profile}
      userId={user.id}
      initialCompletedSessions={count ?? 0}
    />
  );
}
