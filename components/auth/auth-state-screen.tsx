import Link from "next/link";
import { LockKeyhole, RefreshCw } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/layout/motion-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AuthStateScreen({
  title,
  subtitle,
  nextPath,
  heading = "Sign in to continue",
  message = "Your workspace is private. Sign in with Google to load your data.",
  actionLabel = "Sign in",
  actionHref,
  showSignOut = false,
}: {
  title: string;
  subtitle?: string;
  nextPath: string;
  heading?: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
  showSignOut?: boolean;
}) {
  const href = actionHref ?? `/login?next=${encodeURIComponent(nextPath)}`;
  const Icon = showSignOut ? RefreshCw : LockKeyhole;

  return (
    <AppShell title={title} subtitle={subtitle} showSignOut={showSignOut}>
      <MotionPage>
        <Card>
          <CardContent className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Icon className="size-7" />
            </div>
            <h2 className="mt-6 text-3xl font-semibold">{heading}</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href={href}>{actionLabel}</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/">Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </MotionPage>
    </AppShell>
  );
}
