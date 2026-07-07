import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentApplications } from "@/components/dashboard/RecentApplications";
import { StatusFunnel } from "@/components/dashboard/StatusFunnel";
import { UpcomingActions } from "@/components/dashboard/UpcomingActions";
import { Plus } from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Overview of your job applications, interviews, and pipeline progress.",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your job search at a glance
          </p>
        </div>
        <Button
          size="sm"
          render={<Link href="/applications/new" />}
          nativeButton={false}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Stats */}
      <StatsCards />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent activity spans 2 cols */}
        <div className="lg:col-span-2">
          <RecentApplications />
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <StatusFunnel />
          <UpcomingActions />
        </div>
      </div>
    </div>
  );
}
