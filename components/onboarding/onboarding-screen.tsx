"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export function OnboardingScreen({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.fullName ?? "");
  const [energy, setEnergy] = useState(profile.energyBaseline);
  const [focusGoal, setFocusGoal] = useState(profile.focusGoal ?? "");
  const [sessionMinutes, setSessionMinutes] = useState(profile.preferredSessionMinutes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function finishOnboarding() {
    const supabase = getSupabaseClient();

    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSaving(true);
    setError(null);

    let updateError: { message: string } | null = null;

    try {
      const result = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          energy_baseline: energy,
          focus_goal: focusGoal.trim() || null,
          preferred_session_minutes: sessionMinutes,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      updateError = result.error;
    } catch {
      updateError = { message: "Unable to save setup." };
    }

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="app-grid pointer-events-none fixed inset-0" />
      <Card className="relative z-10 w-full max-w-xl">
        <CardHeader>
          <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <Sprout className="size-6" />
          </div>
          <CardTitle className="mt-4 text-3xl">Set your operating baseline</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Cactus AI needs a few real preferences before it can plan around your energy and focus.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/10 p-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="energy">Typical energy</Label>
              <span className="text-sm font-medium text-primary">{energy}/10</span>
            </div>
            <input
              id="energy"
              type="range"
              min="1"
              max="10"
              value={energy}
              onChange={(event) => setEnergy(Number(event.target.value))}
              className="mt-4 h-2 w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="session">Preferred focus session</Label>
            <select
              id="session"
              value={sessionMinutes}
              onChange={(event) => setSessionMinutes(Number(event.target.value))}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.08] px-3 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-ring"
            >
              <option value={25}>25 minutes</option>
              <option value={50}>50 minutes</option>
              <option value={90}>90 minutes</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal">Current focus goal</Label>
            <Textarea
              id="goal"
              value={focusGoal}
              onChange={(event) => setFocusGoal(event.target.value)}
              placeholder="What do you want Cactus AI to optimize for this week?"
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-100">{error}</div>
          ) : null}

          <Button onClick={finishOnboarding} disabled={saving} className="w-full">
            {saving ? "Saving..." : "Finish setup"}
            <ArrowRight className="size-4" />
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
