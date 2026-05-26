import { NextResponse } from "next/server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/dashboard";
  }

  return value;
}

function redirectToLogin(origin: string, nextPath: string, error: string) {
  const url = new URL("/login", origin);
  url.searchParams.set("next", nextPath);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const nextPath = safeNextPath(requestUrl.searchParams.get("next"));
  const code = requestUrl.searchParams.get("code");

  try {
    const supabase = await getSupabaseServerClient();

    if (!code || !supabase) {
      return redirectToLogin(requestUrl.origin, nextPath, "auth-callback");
    }

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return redirectToLogin(requestUrl.origin, nextPath, "auth-callback");
    }

    return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
  } catch {
    return redirectToLogin(requestUrl.origin, nextPath, "auth-callback");
  }
}
