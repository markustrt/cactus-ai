import { writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

function cleanEnvValue(value: unknown) {
  return String(value ?? "").trim().replace(/^["']|["']$/g, "");
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { supabaseUrl?: string; supabaseAnonKey?: string }
    | null;

  const supabaseUrl = cleanEnvValue(body?.supabaseUrl);
  const supabaseAnonKey = cleanEnvValue(body?.supabaseAnonKey);

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: "Both Supabase URL and anon key are required." }, { status: 400 });
  }

  if (!supabaseUrl.startsWith("https://") || !supabaseUrl.includes(".supabase.co")) {
    return NextResponse.json({ error: "Use the Project URL from Supabase Settings -> API." }, { status: 400 });
  }

  if (supabaseAnonKey.length < 80) {
    return NextResponse.json({ error: "The anon key looks too short. Use the public anon key, not the project ref." }, { status: 400 });
  }

  const envPath = path.join(process.cwd(), ".env.local");
  const contents = [
    `NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}`,
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}`,
    "",
  ].join("\n");

  await writeFile(envPath, contents, "utf8");

  return NextResponse.json({
    ok: true,
    message: "Supabase settings saved. Restart the local server, then reload login.",
  });
}
