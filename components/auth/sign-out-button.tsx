"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { getSupabaseClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    const supabase = getSupabaseClient();

    if (!supabase) {
      router.replace("/login");
      return;
    }

    setBusy(true);
    await supabase.auth.signOut().catch(() => null);
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button variant="ghost" size="icon" onClick={signOut} disabled={busy} aria-label="Sign out">
      <LogOut className="size-4" />
    </Button>
  );
}
