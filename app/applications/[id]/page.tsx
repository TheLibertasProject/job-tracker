"use client";

import { useStore } from "@/lib/store";
import { ApplicationDetail } from "@/components/applications/ApplicationDetail";
import { EmptyState } from "@/components/shared/EmptyState";
import { Briefcase } from "lucide-react";
import { use } from "react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ApplicationDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const application = useStore((s) => s.applications.find((a) => a.id === id));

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
