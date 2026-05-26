import { redirect } from "next/navigation";

import { AuthStateScreen } from "@/components/auth/auth-state-screen";
import { TasksScreen } from "@/components/tasks/tasks-screen";
import { getAuthenticatedUser, getOrCreateProfile } from "@/lib/auth";
import { taskFromRow, taskSelect, type TaskRow } from "@/lib/db";

export default async function TasksPage() {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    return <AuthStateScreen title="Tasks" subtitle="Your real task database." nextPath="/tasks" />;
  }

  const { supabase, user } = auth;
  const profile = await getOrCreateProfile(user.id, supabase, user);

  if (!profile) {
    return (
      <AuthStateScreen
        title="Tasks"
        subtitle="Your real task database."
        nextPath="/tasks"
        heading="Tasks are not ready"
        message="Your account loaded, but the profile record could not be prepared. Check the Supabase schema and refresh."
        actionLabel="Try again"
        actionHref="/tasks"
        showSignOut
      />
    );
  }

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  let taskRows: TaskRow[] = [];
  let dataLoadFailed = false;

  try {
    const { data, error } = await supabase
      .from("tasks")
      .select(taskSelect)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      dataLoadFailed = true;
    } else {
      taskRows = (data ?? []) as TaskRow[];
    }
  } catch {
    dataLoadFailed = true;
  }

  if (dataLoadFailed) {
    return (
      <AuthStateScreen
        title="Tasks"
        subtitle="Your real task database."
        nextPath="/tasks"
        heading="Tasks are not ready"
        message="Your account loaded, but Supabase tasks could not be read. Check the schema and refresh."
        actionLabel="Try again"
        actionHref="/tasks"
        showSignOut
      />
    );
  }

  return <TasksScreen initialTasks={taskRows.map((row) => taskFromRow(row))} profile={profile} userId={user.id} />;
}
