import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="glass-panel max-w-md rounded-xl p-8 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Offline mode</p>
        <h1 className="mt-3 text-3xl font-semibold">Cactus AI is still with you.</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Core pages are cached for basic offline use. Reconnect to sync tasks, plans, sessions, and workouts.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Open dashboard</Link>
        </Button>
      </section>
    </main>
  );
}
