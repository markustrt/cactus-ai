import { redirect } from "next/navigation";

import { AuthStateScreen } from "@/components/auth/auth-state-screen";
import { PlannerScreen } from "@/components/planner/planner-screen";
import { getAuthenticatedUser, getOrCreateProfile } from "@/lib/auth";
import {
  dailyPlanSelect,
  planBlocksFromRow,
  taskFromRow,
  taskSelect,
  type DailyPlanRow,
  type TaskRow,
} from "@/lib/db";

export default async function PlannerPage() {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    return <AuthStateScreen title="AI Planner" subtitle="Generate a daily plan from your real tasks." nextPath="/planner" />;
  }

  const { supabase, user } = auth;
  const profile = await getOrCreateProfile(user.id, supabase, user);

  if (!profile) {
    return (
      <AuthStateScreen
        title="AI Planner"
        subtitle="Generate a daily plan from your real tasks."
        nextPath="/planner"
        heading="Planner is not ready"
        message="Your account loaded, but the profile record could not be prepared. Check the Supabase schema and refresh."
        actionLabel="Try again"
        actionHref="/planner"
        showSignOut
      />
    );
  }

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  let taskRows: TaskRow[] = [];
  let planRow: DailyPlanRow | null = null;
  let dataLoadFailed = false;

  try {
    const [tasksResult, planResult] = await Promise.all([
      supabase.from("tasks").select(taskSelect).eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase
        .from("daily_plans")
        .select(dailyPlanSelect)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (tasksResult.error || planResult.error) {
      dataLoadFailed = true;
    } else {
      taskRows = (tasksResult.data ?? []) as TaskRow[];
      planRow = planResult.data as DailyPlanRow | null;
    }
  } catch {
    dataLoadFailed = true;
  }

  if (dataLoadFailed) {
    return (
      <AuthStateScreen
        title="AI Planner"
        subtitle="Generate a daily plan from your real tasks."
        nextPath="/planner"
        heading="Planner data is not ready"
        message="Your account loaded, but Supabase planner data could not be read. Check the schema and refresh."
        actionLabel="Try again"
        actionHref="/planner"
        showSignOut
      />
    );
  }

  return (
    <PlannerScreen
      tasks={taskRows.map((row) => taskFromRow(row))}
      profile={profile}
      userId={user.id}
      initialBlocks={planBlocksFromRow(planRow)}
    />
  );
}
