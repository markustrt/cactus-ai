import { redirect } from "next/navigation";

import { OnboardingScreen } from "@/components/onboarding/onboarding-screen";
import { getOrCreateProfile, requireUser } from "@/lib/auth";

export default async function OnboardingPage() {
  const { user } = await requireUser("/onboarding");
  const profile = await getOrCreateProfile(user.id);

  if (profile.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <OnboardingScreen profile={profile} />;
}
