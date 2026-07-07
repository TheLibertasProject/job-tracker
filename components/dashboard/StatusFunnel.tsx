"use client";

import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ALL_STATUSES, STATUS_CONFIG } from "@/lib/utils";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function StatusFunnel() {
  const hasHydrated = useStore((s) => s.hasHydrated);
  const applications = useStore((s) => s.applications);
  const total = applications.length;

  const statusCounts = ALL_STATUSES.map((status) => {
    const count = applications.filter((a) => a.status === status).length;
    return { status, count, pct: total > 0 ? (count / total) * 100 : 0 };
  }).filter((s) => s.count > 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">By Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {!hasHydrated ? (
          Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-5" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>
          ))
        ) : statusCounts.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No applications yet</p>
        ) : (
          statusCounts.map(({ status, count, pct }) => {
            const config = STATUS_CONFIG[status];
            return (
              <Link
                key={status}
                href={`/applications?status=${encodeURIComponent(status)}`}
                className="block group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-foreground/75 group-hover:text-foreground transition-colors">
                    <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
                    {config.label}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground group-hover:text-foreground transition-colors">
                    {count}
                  </span>
                </div>
                {/* Track is a light step of the fill's own hue so the bar reads as one piece */}
                <div className="relative h-1.5 w-full overflow-hidden rounded-full">
                  <div className={cn("absolute inset-0 opacity-15", config.dot)} />
                  <div
                    className={cn("relative h-full rounded-full transition-[width] duration-500", config.dot)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
