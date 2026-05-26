import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { profileFromRow, profileSelect, type ProfileRow } from "@/lib/db";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof getSupabaseServerClient>>>;

export type AuthContext = {
  supabase: SupabaseServerClient;
  user: User;
};

export async function getAuthenticatedUser(): Promise<AuthContext | null> {
  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    return null;
  }

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return { supabase, user };
  } catch {
    return null;
  }
}

export async function requireUser(nextPath = "/dashboard") {
  const auth = await getAuthenticatedUser();

  if (!auth) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return auth;
}

export async function getOrCreateProfile(
  userId: string,
  supabaseClient?: SupabaseServerClient,
  authenticatedUser?: User,
): Promise<Profile | null> {
  try {
    const supabase = supabaseClient ?? (await getSupabaseServerClient());

    if (!supabase) {
      return null;
    }

    const user = authenticatedUser ?? (await getAuthenticatedUser())?.user;

    if (!user || user.id !== userId) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select(profileSelect)
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      return null;
    }

    if (profile) {
      return profileFromRow(profile as ProfileRow);
    }

    const { data: created, error: createError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          email: user.email,
          full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
          avatar_url: user.user_metadata?.avatar_url ?? null,
        },
        { onConflict: "id" },
      )
      .select(profileSelect)
      .single();

    if (createError || !created) {
      return null;
    }

    return profileFromRow(created as ProfileRow);
  } catch {
    return null;
  }
}
