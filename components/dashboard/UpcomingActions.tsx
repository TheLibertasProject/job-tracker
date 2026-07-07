"use client";

import Link from "next/link";
import { useShallow } from "zustand/react/shallow";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";
import { CalendarClock, AlertCircle } from "lucide-react";
import { parseISO, isBefore, startOfDay } from "date-fns";

export function UpcomingActions() {
  const hasHydrated = useStore((s) => s.hasHydrated);
  const applications = useStore(
    useShallow((s) =>
      s.applications
        .filter((a) => a.nextActionDate)
        .sort((a, b) => (a.nextActionDate || "").localeCompare(b.nextActionDate || ""))
        .slice(0, 5)
    )
  );

  const today = startOfDay(new Date());

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-primary" />
          Upcoming Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasHydrated ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex items-start gap-3 p-2.5">
                <Skeleton className="h-4 w-4 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No upcoming actions scheduled
          </p>
        ) : (
          <div className="space-y-2">
            {applications.map((app) => {
              // Strictly before today — an action due today is not overdue yet
              const isOverdue =
                app.nextActionDate &&
                isBefore(startOfDay(parseISO(app.nextActionDate)), today);
              return (
                <Link
                  key={app.id}
                  href={`/applications/${app.id}`}
                  className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  {isOverdue ? (
                    <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  ) : (
                    <CalendarClock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {app.jobTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">{app.companyName}</p>
                    <p className={`text-xs mt-0.5 font-medium ${isOverdue ? "text-red-500" : "text-primary"}`}>
                      {isOverdue ? "Overdue · " : "Due: "}
                      {formatDate(app.nextActionDate)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
