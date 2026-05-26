import { redirect } from "next/navigation";

import { PlannerScreen } from "@/components/planner/planner-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";
import {
  dailyPlanSelect,
  planBlocksFromRow,
  taskFromRow,
  taskSelect,
  type DailyPlanRow,
  type TaskRow,
} from "@/lib/db";

export default async function PlannerPage() {
  const { supabase, user } = await requireUser("/planner");
  const profile = await getOrCreateProfile(user.id);

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const [{ data: taskRows }, { data: planRow }] = await Promise.all([
    supabase.from("tasks").select(taskSelect).eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase
      .from("daily_plans")
      .select(dailyPlanSelect)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <PlannerScreen
      tasks={(taskRows ?? []).map((row) => taskFromRow(row as TaskRow))}
      profile={profile}
      userId={user.id}
      initialBlocks={planBlocksFromRow(planRow as DailyPlanRow | null)}
    />
  );
}
