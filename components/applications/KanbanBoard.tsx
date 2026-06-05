"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { ApplicationStatus } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { KANBAN_COLUMNS, STATUS_CONFIG, formatDate, getInitials, cn } from "@/lib/utils";
import { MapPin, Calendar, ChevronRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function KanbanBoard() {
  const applications = useStore((s) => s.applications);
  const search = useStore((s) => s.filters.search);

  const filtered = search
    ? applications.filter((a) =>
        [a.jobTitle, a.companyName, a.notes, ...(a.tags || []), ...(a.keySkills || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : applications;

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-3 min-w-max px-1">
        {KANBAN_COLUMNS.map((status) => {
          const cards = filtered.filter((a) => a.status === status);
          const config = STATUS_CONFIG[status];

          return (
            <div key={status} className="flex flex-col w-72 rounded-xl border bg-muted/30">
              {/* Column header */}
              <div className="flex items-center justify-between px-3 py-2.5 border-b bg-card rounded-t-xl">
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs font-semibold", config.color, config.darkColor)}>
                    {config.label}
                  </span>
                </div>
                <span className={cn(
                  "text-xs font-bold rounded-full px-2 py-0.5",
                  config.bg, config.color, config.darkBg, config.darkColor
                )}>
                  {cards.length}
                </span>
              </div>

              {/* Cards */}
              <ScrollArea className="flex-1 max-h-[calc(100vh-280px)]">
                <div className="p-2 space-y-2">
                  {cards.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-4 text-center">
                      <p className="text-xs text-muted-foreground">No applications</p>
                    </div>
                  ) : (
                    cards.map((app) => (
                      <Link key={app.id} href={`/applications/${app.id}`}>
                        <div className={cn(
                          "group rounded-lg border bg-card p-3 hover:shadow-sm transition-all cursor-pointer",
                          "hover:border-primary/30"
                        )}>
                          {/* Company & avatar */}
                          <div className="flex items-start gap-2 mb-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
                              {getInitials(app.companyName)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold truncate group-hover:text-primary transition-colors">
                                {app.companyName}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">{app.jobTitle}</p>
                            </div>
                            <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0 mt-0.5" />
                          </div>

                          {/* Meta */}
                          {app.location && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                              <MapPin className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{app.location}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                            <Calendar className="h-2.5 w-2.5 shrink-0" />
                            <span>{formatDate(app.applicationDate, "MMM d")}</span>
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between">
                            <PriorityBadge priority={app.priority} showDot />
                            {app.nextActionDate && (
                              <span className="text-xs text-primary font-medium">
                                → {formatDate(app.nextActionDate, "MMM d")}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>
    </div>
  );
}
