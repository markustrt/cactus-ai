import { redirect } from "next/navigation";

import { AuthStateScreen } from "@/components/auth/auth-state-screen";
import { WorkoutScreen } from "@/components/workout/workout-screen";
import { getAuthenticatedUser, getOrCreateProfile } from "@/lib/auth";
import { workoutFromRow, workoutSelect, type WorkoutRow } from "@/lib/db";

export default async function WorkoutPage() {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    return <AuthStateScreen title="Workout Generator" subtitle="Movement support from your profile baseline." nextPath="/workout" />;
  }

  const { supabase, user } = auth;
  const profile = await getOrCreateProfile(user.id, supabase, user);

  if (!profile) {
    return (
      <AuthStateScreen
        title="Workout Generator"
        subtitle="Movement support from your profile baseline."
        nextPath="/workout"
        heading="Workouts are not ready"
        message="Your account loaded, but the profile record could not be prepared. Check the Supabase schema and refresh."
        actionLabel="Try again"
        actionHref="/workout"
        showSignOut
      />
    );
  }

  if (!profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  let workoutRows: WorkoutRow[] = [];
  let dataLoadFailed = false;

  try {
    const { data, error } = await supabase
      .from("workouts")
      .select(workoutSelect)
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false });

    if (error) {
      dataLoadFailed = true;
    } else {
      workoutRows = (data ?? []) as WorkoutRow[];
    }
  } catch {
    dataLoadFailed = true;
  }

  if (dataLoadFailed) {
    return (
      <AuthStateScreen
        title="Workout Generator"
        subtitle="Movement support from your profile baseline."
        nextPath="/workout"
        heading="Workout data is not ready"
        message="Your account loaded, but Supabase workout data could not be read. Check the schema and refresh."
        actionLabel="Try again"
        actionHref="/workout"
        showSignOut
      />
    );
  }

  return <WorkoutScreen profile={profile} userId={user.id} initialHistory={workoutRows.map((row) => workoutFromRow(row))} />;
}
