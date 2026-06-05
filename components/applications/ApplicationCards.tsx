"use client";

import Link from "next/link";
import { useStore, selectFilteredApplications } from "@/lib/store";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  MapPin,
  DollarSign,
  Calendar,
  ExternalLink,
  Pencil,
  Copy,
  Trash2,
  Search,
} from "lucide-react";
import { formatDate, getInitials, cn } from "@/lib/utils";
import { toast } from "sonner";

export function ApplicationCards() {
  const applications = useStore(selectFilteredApplications);
  const deleteApplication = useStore((s) => s.deleteApplication);
  const duplicateApplication = useStore((s) => s.duplicateApplication);

  if (applications.length === 0) {
    return (
      <EmptyState
        icon={<Search className="h-7 w-7" />}
        title="No applications found"
        description="Try adjusting your search or filters, or add a new application."
        action={{ label: "Add Application", href: "/applications/new" }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {applications.map((app) => (
        <div
          key={app.id}
          className="group relative rounded-xl border bg-card hover:shadow-md transition-all duration-200 overflow-hidden"
        >
          {/* Priority stripe */}
          <div
            className={cn(
              "absolute top-0 left-0 right-0 h-0.5",
              app.priority === "High" ? "bg-red-500" :
              app.priority === "Medium" ? "bg-amber-500" : "bg-green-500"
            )}
          />

          <div className="p-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary text-sm font-bold">
                  {getInitials(app.companyName)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate max-w-[130px] group-hover:text-primary transition-colors">
                    {app.companyName}
                  </p>
                  <p className="text-xs text-muted-foreground">{app.jobType || "Full-time"}</p>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem render={<Link href={`/applications/${app.id}/edit`} />}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    duplicateApplication(app.id);
                    toast.success("Duplicated");
                  }}>
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </DropdownMenuItem>
                  {app.jobUrl && (
                    <DropdownMenuItem render={<a href={app.jobUrl} target="_blank" rel="noopener noreferrer" />}>
                      <ExternalLink className="h-3.5 w-3.5" /> Open URL
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => {
                      deleteApplication(app.id);
                      toast.success("Deleted");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Job title */}
            <Link href={`/applications/${app.id}`}>
              <h3 className="text-sm font-semibold mb-2 line-clamp-2 hover:text-primary transition-colors">
                {app.jobTitle}
              </h3>
            </Link>

            {/* Meta */}
            <div className="space-y-1 mb-3">
              {app.location && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{app.location}</span>
                </div>
              )}
              {app.salaryRange && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <DollarSign className="h-3 w-3 shrink-0" />
                  <span className="truncate">{app.salaryRange}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>Applied {formatDate(app.applicationDate, "MMM d")}</span>
              </div>
            </div>

            {/* Tags */}
            {app.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {app.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">
                    {tag}
                  </Badge>
                ))}
                {app.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs px-1.5 py-0">
                    +{app.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2.5 border-t">
              <PriorityBadge priority={app.priority} />
              <StatusBadge status={app.status} size="sm" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
