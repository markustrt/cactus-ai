export type SupabaseConfig = {
  url: string;
  anonKey: string;
};

function cleanEnvValue(value: string | undefined) {
  return (value ?? "").trim().replace(/^["']|["']$/g, "");
}

function isPlaceholder(value: string) {
  const normalized = value.toLowerCase();

  return (
    normalized.startsWith("paste_") ||
    normalized.startsWith("paste-") ||
    normalized.includes("paste_your") ||
    normalized.includes("your-public-anon-key") ||
    normalized.includes("your-project-ref") ||
    normalized === "undefined" ||
    normalized === "null"
  );
}

function isAllowedSupabaseUrl(value: string) {
  try {
    const url = new URL(value);
    const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";

    return url.protocol === "https:" || (url.protocol === "http:" && isLocalhost);
  } catch {
    return false;
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey || isPlaceholder(url) || isPlaceholder(anonKey) || !isAllowedSupabaseUrl(url)) {
    return null;
  }

  return {
    url: url.replace(/\/+$/, ""),
    anonKey,
  };
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}
