import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "green",
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "teal" | "white";
}) {
  return (
    <div className="transition hover:-translate-y-0.5">
      <Card className="h-full">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </div>
            <div
              className={cn(
                "flex size-11 items-center justify-center rounded-xl border",
                tone === "green" && "border-primary/25 bg-primary/[0.12] text-primary",
                tone === "teal" && "border-teal-300/25 bg-teal-300/[0.12] text-teal-200",
                tone === "white" && "border-white/[0.15] bg-white/[0.08] text-white",
              )}
            >
              <Icon className="size-5" />
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{detail}</p>
        </CardContent>
      </Card>
    </div>
  );
}
