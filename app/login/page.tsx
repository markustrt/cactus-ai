import { LoginScreen } from "@/components/login/login-screen";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const message =
    params.error === "missing-supabase-config"
      ? "Supabase environment variables are missing. Configure them before signing in."
      : params.error === "auth-callback"
        ? "Google sign-in could not be completed. Try again after checking Supabase auth settings."
      : undefined;

  return <LoginScreen nextPath={params.next ?? "/dashboard"} initialError={message} />;
}
