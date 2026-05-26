import { redirect } from "next/navigation";

import { AuthStateScreen } from "@/components/auth/auth-state-screen";
import { OnboardingScreen } from "@/components/onboarding/onboarding-screen";
import { getAuthenticatedUser, getOrCreateProfile } from "@/lib/auth";

export default async function OnboardingPage() {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    return (
      <AuthStateScreen
        title="Setup"
        subtitle="Set your operating baseline."
        nextPath="/onboarding"
      />
    );
  }

  const profile = await getOrCreateProfile(auth.user.id, auth.supabase, auth.user);

  if (!profile) {
    return (
      <AuthStateScreen
        title="Setup"
        subtitle="Set your operating baseline."
        nextPath="/onboarding"
        heading="Setup is not ready"
        message="Your account loaded, but the profile record could not be prepared. Check the Supabase schema and refresh."
        actionLabel="Try again"
        actionHref="/onboarding"
        showSignOut
      />
    );
  }

  if (profile.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <OnboardingScreen profile={profile} />;
}
