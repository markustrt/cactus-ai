import { redirect } from "next/navigation";

import { profileFromRow, profileSelect, type ProfileRow } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function requireUser(nextPath = "/dashboard") {
  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}&error=missing-supabase-config`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return { supabase, user };
}

export async function getOrCreateProfile(userId: string): Promise<Profile> {
  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    redirect("/login?error=missing-supabase-config");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(profileSelect)
    .eq("id", userId)
    .maybeSingle();

  if (profile) {
    return profileFromRow(profile as ProfileRow);
  }

  const { data: created, error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      email: user.email,
      full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
      avatar_url: user.user_metadata?.avatar_url ?? null,
    })
    .select(profileSelect)
    .single();

  if (error || !created) {
    redirect("/login?error=profile");
  }

  return profileFromRow(created as ProfileRow);
}
