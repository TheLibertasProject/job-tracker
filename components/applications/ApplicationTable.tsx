"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useStore, selectFilteredApplications } from "@/lib/store";
import { JobApplication, ApplicationStatus, SortField } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  ExternalLink,
  Search,
  Briefcase,
} from "lucide-react";
import { CompanyAvatar } from "@/components/shared/CompanyAvatar";
import { formatDate, ALL_STATUSES, STATUS_CONFIG, cn } from "@/lib/utils";
import { toast } from "sonner";

interface ColumnHeader {
  key: SortField;
  label: string;
  className?: string;
}

const COLUMNS: ColumnHeader[] = [
  { key: "companyName", label: "Company / Role", className: "min-w-[200px]" },
  { key: "applicationDate", label: "Applied", className: "w-[110px]" },
  { key: "status", label: "Status", className: "w-[160px]" },
  { key: "priority", label: "Priority", className: "w-[90px]" },
];

export function ApplicationTable() {
  const router = useRouter();
  const applications = useStore(useShallow(selectFilteredApplications));
  const sort = useStore((s) => s.sort);
  const setSort = useStore((s) => s.setSort);
  const deleteApplication = useStore((s) => s.deleteApplication);
  const duplicateApplication = useStore((s) => s.duplicateApplication);
  const bulkDelete = useStore((s) => s.bulkDelete);
  const bulkUpdateStatus = useStore((s) => s.bulkUpdateStatus);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === applications.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(applications.map((a) => a.id)));
    }
  };

  const handleSort = (field: SortField) => {
    setSort({
      field,
      direction: sort.field === field && sort.direction === "asc" ? "desc" : "asc",
    });
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sort.field !== field) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sort.direction === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  };

  const handleDelete = (id: string) => {
    deleteApplication(id);
    toast.success("Application deleted");
  };

  const handleBulkDelete = () => {
    bulkDelete([...selected]);
    setSelected(new Set());
    toast.success(`Deleted ${selected.size} applications`);
  };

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
    <div className="space-y-2">
      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <div className="flex items-center gap-2 ml-auto">
            <Select onValueChange={(v) => {
              if (!v) return;
              bulkUpdateStatus([...selected], v as ApplicationStatus);
              setSelected(new Set());
              toast.success("Status updated");
            }}>
              <SelectTrigger className="h-7 w-[160px] text-xs">
                <SelectValue placeholder="Change status…" />
              </SelectTrigger>
              <SelectContent>
                {ALL_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">
                    {STATUS_CONFIG[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={handleBulkDelete}>
              <Trash2 className="h-3 w-3 mr-1" />
              Delete
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setSelected(new Set())}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="w-10 px-3 py-2.5">
                  <Checkbox
                    checked={selected.size === applications.length && applications.length > 0}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                  />
                </th>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={cn("px-3 py-2.5 text-left", col.className)}
                  >
                    <button
                      onClick={() => handleSort(col.key)}
                      className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {col.label}
                      <SortIcon field={col.key} />
                    </button>
                  </th>
                ))}
                <th className="hidden lg:table-cell px-3 py-2.5 text-left">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Location</span>
                </th>
                <th className="hidden xl:table-cell px-3 py-2.5 text-left">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Salary</span>
                </th>
                <th className="w-10 px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {applications.map((app) => (
                <ApplicationRow
                  key={app.id}
                  app={app}
                  selected={selected.has(app.id)}
                  onSelect={() => toggleSelect(app.id)}
                  onDelete={() => handleDelete(app.id)}
                  onDuplicate={() => {
                    duplicateApplication(app.id);
                    toast.success("Application duplicated");
                  }}
                  onClick={() => router.push(`/applications/${app.id}`)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t px-4 py-2.5 flex items-center justify-between text-xs text-muted-foreground bg-muted/20">
          <span>{applications.length} application{applications.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

function ApplicationRow({
  app,
  selected,
  onSelect,
  onDelete,
  onDuplicate,
  onClick,
}: {
  app: JobApplication;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onClick: () => void;
}) {
  return (
    <tr
      className={cn(
        "group hover:bg-muted/30 transition-colors cursor-pointer",
        selected && "bg-primary/5"
      )}
    >
      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
        <Checkbox checked={selected} onCheckedChange={onSelect} aria-label="Select row" />
      </td>

      <td className="px-3 py-3" onClick={onClick}>
        <div className="flex items-center gap-3">
          <CompanyAvatar name={app.companyName} className="h-8 w-8 rounded-lg text-xs" />
          <div className="min-w-0">
            <p className="font-medium text-sm truncate max-w-[180px] group-hover:text-primary transition-colors">
              {app.jobTitle}
            </p>
            <p className="text-xs text-muted-foreground truncate max-w-[180px]">
              {app.companyName}
              {app.jobType && ` · ${app.jobType}`}
            </p>
          </div>
        </div>
      </td>

      <td className="px-3 py-3 text-xs text-muted-foreground whitespace-nowrap" onClick={onClick}>
        {formatDate(app.applicationDate, "MMM d, yyyy")}
      </td>

      <td className="px-3 py-3" onClick={onClick}>
        <StatusBadge status={app.status} size="sm" />
      </td>

      <td className="px-3 py-3" onClick={onClick}>
        <PriorityBadge priority={app.priority} />
      </td>

      <td className="hidden lg:table-cell px-3 py-3 text-xs text-muted-foreground max-w-[150px]" onClick={onClick}>
        <span className="truncate block">{app.location || "—"}</span>
      </td>

      <td className="hidden xl:table-cell px-3 py-3 text-xs text-muted-foreground whitespace-nowrap" onClick={onClick}>
        {app.salaryRange || "—"}
      </td>

      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem render={<Link href={`/applications/${app.id}`} />}>
              <Briefcase className="h-3.5 w-3.5" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href={`/applications/${app.id}/edit`} />}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate}>
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </DropdownMenuItem>
            {app.jobUrl && (
              <DropdownMenuItem render={<a href={app.jobUrl} target="_blank" rel="noopener noreferrer" />}>
                <ExternalLink className="h-3.5 w-3.5" />
                Open Job URL
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              variant="destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}
