"use client";

import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ALL_STATUSES, STATUS_CONFIG } from "@/lib/utils";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function StatusFunnel() {
  const applications = useStore((s) => s.applications);
  const total = applications.length;

  const statusCounts = ALL_STATUSES.map((status) => ({
    status,
    count: applications.filter((a) => a.status === status).length,
    pct: total > 0 ? (applications.filter((a) => a.status === status).length / total) * 100 : 0,
  })).filter((s) => s.count > 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">By Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {statusCounts.length === 0 ? (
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
                <div className="flex items-center justify-between mb-1">
                  <span className={cn("text-xs font-medium group-hover:underline", config.color, config.darkColor)}>
                    {config.label}
                  </span>
                  <span className="text-xs font-semibold text-foreground tabular-nums">{count}</span>
                </div>
                <Progress value={pct} className="h-1.5" />
              </Link>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
