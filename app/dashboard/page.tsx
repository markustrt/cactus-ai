import { redirect } from "next/navigation";

import { AuthStateScreen } from "@/components/auth/auth-state-screen";
import { DashboardScreen } from "@/components/dashboard/dashboard-screen";
import { getAuthenticatedUser, getOrCreateProfile } from "@/lib/auth";
import { taskFromRow, taskSelect, type TaskRow } from "@/lib/db";

export default async function DashboardPage() {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    return (
      <AuthStateScreen
        title="Today Command"
        subtitle="Your private performance workspace."
        nextPath="/dashboard"
      />
    );
  }

  const { supabase, user } = auth;
  const profile = await getOrCreateProfile(user.id, supabase, user);

  if (!profile) {
    return (
      <AuthStateScreen
        title="Today Command"
        subtitle="Your private performance workspace."
        nextPath="/dashboard"
        heading="Workspace is not ready"
        message="Your account loaded, but the profile record could not be prepared. Check the Supabase schema and refresh."
        actionLabel="Try again"
        actionHref="/dashboard"
        showSignOut
      />
    );
  }

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  let taskRows: TaskRow[] = [];
  let completedFocusSessions = 0;
  let dataLoadFailed = false;

  try {
    const [tasksResult, focusResult] = await Promise.all([
      supabase.from("tasks").select(taskSelect).eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase
        .from("focus_sessions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("completed", true),
    ]);

    if (tasksResult.error || focusResult.error) {
      dataLoadFailed = true;
    } else {
      taskRows = (tasksResult.data ?? []) as TaskRow[];
      completedFocusSessions = focusResult.count ?? 0;
    }
  } catch {
    dataLoadFailed = true;
  }

  if (dataLoadFailed) {
    return (
      <AuthStateScreen
        title="Today Command"
        subtitle="Your private performance workspace."
        nextPath="/dashboard"
        heading="Dashboard data is not ready"
        message="Your account loaded, but Supabase data could not be read. Check the schema and refresh."
        actionLabel="Try again"
        actionHref="/dashboard"
        showSignOut
      />
    );
  }

  return (
    <DashboardScreen
      profile={profile}
      tasks={taskRows.map((row) => taskFromRow(row))}
      completedFocusSessions={completedFocusSessions}
    />
  );
}
