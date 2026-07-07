"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useShallow } from "zustand/react/shallow";
import { useStore } from "@/lib/store";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { ApplicationCards } from "@/components/applications/ApplicationCards";
import { KanbanBoard } from "@/components/applications/KanbanBoard";
import { ApplicationFilters } from "@/components/applications/ApplicationFilters";
import { ApplicationFiltersFromParams } from "@/components/applications/ApplicationFiltersFromParams";
import { CSVImport } from "@/components/applications/CSVImport";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table2,
  LayoutGrid,
  Kanban,
  Plus,
  Download,
} from "lucide-react";
import { exportToCSV } from "@/lib/csv";
import { selectFilteredApplications } from "@/lib/store";

export default function ApplicationsPage() {
  const hasHydrated = useStore((s) => s.hasHydrated);
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);
  const applications = useStore((s) => s.applications);
  const filtered = useStore(useShallow(selectFilteredApplications));

  return (
    <div className="space-y-4 page-enter">
      {/* Handle ?status= from dashboard links — needs Suspense */}
      <Suspense fallback={null}>
        <ApplicationFiltersFromParams />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
          {hasHydrated ? (
            <p className="text-sm text-muted-foreground mt-0.5">
              {filtered.length} of {applications.length} applications
            </p>
          ) : (
            <Skeleton className="h-4 w-36 mt-1" />
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <CSVImport />
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => exportToCSV(applications)}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            size="sm"
            render={<Link href="/applications/new" />}
            nativeButton={false}
            className="h-8 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Application
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <ApplicationFilters />
        <div className="ml-auto">
          <Tabs value={viewMode} onValueChange={(v) => v && setViewMode(v as typeof viewMode)}>
            <TabsList className="h-8">
              <TabsTrigger value="table" className="h-6 px-2.5 text-xs gap-1.5">
                <Table2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </TabsTrigger>
              <TabsTrigger value="cards" className="h-6 px-2.5 text-xs gap-1.5">
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </TabsTrigger>
              <TabsTrigger value="kanban" className="h-6 px-2.5 text-xs gap-1.5">
                <Kanban className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Board</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <Separator />

      {/* Content */}
      {!hasHydrated ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          {viewMode === "table" && <ApplicationTable />}
          {viewMode === "cards" && <ApplicationCards />}
          {viewMode === "kanban" && <KanbanBoard />}
        </>
      )}
    </div>
  );
}
