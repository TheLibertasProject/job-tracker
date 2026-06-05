import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Add Application",
  description: "Add a new job application to your tracker.",
};

export default function NewApplicationPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add Application</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track a new job you've applied to or are interested in.
        </p>
      </div>
      <ApplicationForm mode="create" />
    </div>
  );
}
