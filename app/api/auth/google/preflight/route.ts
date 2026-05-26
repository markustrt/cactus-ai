import { NextResponse } from "next/server";

import { getSupabaseConfig } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const config = getSupabaseConfig();

    if (!config) {
      return NextResponse.json(
        { error: "Supabase environment variables are missing or invalid." },
        { status: 400 },
      );
    }

    const body = (await request.json().catch(() => null)) as { redirectTo?: string } | null;
    const redirectTo = body?.redirectTo;
    const url = new URL("/auth/v1/authorize", config.url);
    url.searchParams.set("provider", "google");

    if (redirectTo) {
      url.searchParams.set("redirect_to", redirectTo);
    }

    const response = await fetch(url, {
      headers: {
        apikey: config.anonKey,
      },
      redirect: "manual",
    });

    if (response.status >= 300 && response.status < 400) {
      return NextResponse.json({ ok: true });
    }

    const payload = (await response.json().catch(() => null)) as { msg?: string; error?: string } | null;
    const providerDisabled =
      response.status === 400 &&
      (payload?.msg?.toLowerCase().includes("unsupported provider") ||
        payload?.error?.toLowerCase().includes("validation_failed"));

    if (providerDisabled) {
      return NextResponse.json(
        {
          error:
            "Google login is not enabled in Supabase. Enable Auth -> Providers -> Google and add your Google OAuth Client ID and Client Secret.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: payload?.msg ?? payload?.error ?? "Unable to start Google login." },
      { status: response.status || 503 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reach Supabase auth. Check the project URL, anon key, and Google provider settings." },
      { status: 503 },
    );
  }
}
