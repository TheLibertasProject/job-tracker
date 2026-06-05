"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";
import { CalendarClock, AlertCircle } from "lucide-react";
import { parseISO, isAfter, startOfDay } from "date-fns";

export function UpcomingActions() {
  const applications = useStore((s) =>
    s.applications
      .filter((a) => a.nextActionDate)
      .sort((a, b) => (a.nextActionDate || "").localeCompare(b.nextActionDate || ""))
      .slice(0, 5)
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
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No upcoming actions scheduled
          </p>
        ) : (
          <div className="space-y-2">
            {applications.map((app) => {
              const isOverdue =
                app.nextActionDate &&
                !isAfter(parseISO(app.nextActionDate), today);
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
