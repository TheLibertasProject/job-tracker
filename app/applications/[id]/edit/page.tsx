"use client";

import { use } from "react";
import { useStore } from "@/lib/store";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { Briefcase } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditApplicationPage({ params }: PageProps) {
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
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
