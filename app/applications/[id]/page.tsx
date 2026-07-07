"use client";

import { useStore } from "@/lib/store";
import { ApplicationDetail } from "@/components/applications/ApplicationDetail";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase } from "lucide-react";
import { use } from "react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ApplicationDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const hasHydrated = useStore((s) => s.hasHydrated);
  const application = useStore((s) => s.applications.find((a) => a.id === id));

  // Until localStorage is rehydrated we can't know whether the id exists —
  // showing "not found" here would flash on every deep link to a real entry
  if (!hasHydrated) {
    return (
      <div className="space-y-6">
        <div className="flex items-start gap-3">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!application) {
    return (
      <EmptyState
        icon={<Briefcase className="h-7 w-7" />}
        title="Application not found"
        description="This application may have been deleted."
        action={{ label: "Back to Applications", href: "/applications" }}
      />
    );
  }

  return <ApplicationDetail application={application} />;
}
