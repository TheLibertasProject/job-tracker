"use client";

import { use } from "react";
import { useStore } from "@/lib/store";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditApplicationPage({ params }: PageProps) {
  const { id } = use(params);
  const hasHydrated = useStore((s) => s.hasHydrated);
  const application = useStore((s) => s.applications.find((a) => a.id === id));

  // Wait for rehydration — otherwise deep links flash "not found" and the
  // form would capture stale initialData in its useState initializer
  if (!hasHydrated) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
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

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Application</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {application.jobTitle} at {application.companyName}
        </p>
      </div>
      <ApplicationForm mode="edit" initialData={application} />
    </div>
  );
}
