import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient() {
  const config = getSupabaseConfig();

  if (!config) {
    return null;
  }

  try {
    browserClient ??= createBrowserClient(config.url, config.anonKey);
    return browserClient;
  } catch {
    browserClient = null;
    return null;
  }
}

export { isSupabaseConfigured };
