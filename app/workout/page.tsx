import { redirect } from "next/navigation";

import { WorkoutScreen } from "@/components/workout/workout-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";
import { workoutFromRow, workoutSelect, type WorkoutRow } from "@/lib/db";

export default async function WorkoutPage() {
  const { supabase, user } = await requireUser("/workout");
  const profile = await getOrCreateProfile(user.id);

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const { data } = await supabase
    .from("workouts")
    .select(workoutSelect)
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false });

  return <WorkoutScreen profile={profile} userId={user.id} initialHistory={(data ?? []).map((row) => workoutFromRow(row as WorkoutRow))} />;
}
