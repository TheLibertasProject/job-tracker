"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { formatRelativeDate, getInitials } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export function RecentApplications() {
  const applications = useStore((s) =>
    [...s.applications]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 8)
  );

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/applications" />}
          nativeButton={false}
          className="h-7 text-xs gap-1"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {applications.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">No applications yet.</p>
            <Button
              size="sm"
              render={<Link href="/applications/new" />}
              nativeButton={false}
              className="mt-3"
            >
              Add your first application
            </Button>
          </div>
        ) : (
          <div className="divide-y">
            {applications.map((app) => (
              <Link
                key={app.id}
                href={`/applications/${app.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors group"
              >
                {/* Avatar */}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
                  {getInitials(app.companyName)}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {app.jobTitle}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {app.companyName}
                    {app.location && ` · ${app.location}`}
                  </p>
                </div>

                {/* Badges */}
                <div className="hidden sm:flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={app.priority} />
                  <StatusBadge status={app.status} size="sm" />
                </div>

                {/* Date */}
                <p className="text-xs text-muted-foreground shrink-0 hidden md:block">
                  {formatRelativeDate(app.updatedAt)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
