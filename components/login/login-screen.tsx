"use client";

import Link from "next/link";
import { ArrowLeft, KeyRound, LogIn, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function LoginScreen({
  nextPath = "/dashboard",
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [supabaseUrl, setSupabaseUrl] = useState("");
  const [supabaseAnonKey, setSupabaseAnonKey] = useState("");
  const [setupMessage, setSetupMessage] = useState<string | null>(null);
  const [setupSaving, setSetupSaving] = useState(false);
  const [origin, setOrigin] = useState("");
  const configured = isSupabaseConfigured();
  const supabaseConfig = getSupabaseConfig();

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function signInWithGoogle() {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setError("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable Google login.");
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const preflight = await fetch("/api/auth/google/preflight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redirectTo }),
      });
      const preflightResult = (await preflight.json().catch(() => ({}))) as { error?: string };

      if (!preflight.ok) {
        setError(
          preflightResult.error ??
            "Google login is not enabled in Supabase. Enable Auth -> Providers -> Google first.",
        );
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (signInError) {
        setError(signInError.message);
      }
    } catch {
      setError("Unable to start Google login. Check the Supabase settings and try again.");
    }
  }

  async function saveSupabaseConfig() {
    setSetupSaving(true);
    setError(null);
    setSetupMessage(null);

    try {
      const response = await fetch("/api/setup/supabase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supabaseUrl, supabaseAnonKey }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string; message?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to save Supabase settings.");
        return;
      }

      setSetupMessage(result.message ?? "Supabase settings saved. Restart the local server, then reload login.");
    } catch {
      setError("Unable to save Supabase settings here. Add the environment variables in Vercel or .env.local.");
    } finally {
      setSetupSaving(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="app-grid pointer-events-none fixed inset-0" />
      <Card className="relative z-10 w-full max-w-md">
        <CardHeader>
          <Button asChild variant="ghost" size="sm" className="mb-4 w-fit px-0">
            <Link href="/">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
          <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <ShieldCheck className="size-6" />
          </div>
          <CardTitle className="mt-4 text-3xl">Sign in to Cactus AI</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Use Google to access your private workspace. Tasks, plans, sessions, and workouts stay scoped to your account.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={signInWithGoogle} className="w-full" disabled={!configured}>
            <LogIn className="size-4" />
            Continue with Google
          </Button>
          {!configured ? (
            <div className="space-y-4 rounded-xl border border-amber-300/25 bg-amber-300/10 p-4">
              <div className="flex items-start gap-3">
                <KeyRound className="mt-0.5 size-5 shrink-0 text-amber-100" />
                <div>
                  <p className="text-sm font-medium text-amber-100">Supabase is not configured yet.</p>
                  <p className="mt-1 text-sm leading-6 text-amber-100/80">
                    Paste the Project URL and public anon key from Supabase Settings - API.
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supabase-url">Project URL</Label>
                <Input
                  id="supabase-url"
                  value={supabaseUrl}
                  onChange={(event) => setSupabaseUrl(event.target.value)}
                  placeholder="https://your-project-ref.supabase.co"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supabase-anon-key">Public anon key</Label>
                <Input
                  id="supabase-anon-key"
                  value={supabaseAnonKey}
                  onChange={(event) => setSupabaseAnonKey(event.target.value)}
                  placeholder="eyJhbGciOi..."
                />
              </div>
              <Button variant="secondary" onClick={saveSupabaseConfig} disabled={setupSaving} className="w-full">
                {setupSaving ? "Saving..." : "Save Supabase settings"}
              </Button>
              {setupMessage ? <p className="text-sm leading-6 text-amber-100">{setupMessage}</p> : null}
            </div>
          ) : null}
          {error ? (
            <div className="rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm leading-6 text-rose-100">
              {error}
              {error.includes("Google login is not enabled") ? (
                <div className="mt-3 space-y-1 text-rose-100/85">
                  <p>Supabase callback URL for Google:</p>
                  <code className="block break-all rounded-lg bg-black/25 p-2 text-xs">
                    {supabaseConfig ? `${supabaseConfig.url}/auth/v1/callback` : "https://your-project-ref.supabase.co/auth/v1/callback"}
                  </code>
                  <p>App redirect URL to allow in Supabase:</p>
                  <code className="block break-all rounded-lg bg-black/25 p-2 text-xs">
                    {origin ? `${origin}/auth/callback` : "/auth/callback"}
                  </code>
                </div>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
