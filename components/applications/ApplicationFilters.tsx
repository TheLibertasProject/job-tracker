"use client";

import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SlidersHorizontal, X } from "lucide-react";
import {
  ALL_STATUSES,
  ALL_JOB_TYPES,
  ALL_PRIORITIES,
  ALL_SOURCES,
  STATUS_CONFIG,
} from "@/lib/utils";
import { ApplicationStatus, JobType, Priority } from "@/lib/types";

export function ApplicationFilters() {
  const filters = useStore((s) => s.filters);
  const setFilter = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);

  const activeCount = [
    filters.status !== "All",
    filters.jobType !== "All",
    filters.priority !== "All",
    !!filters.source,
    filters.tags.length > 0,
    !!filters.dateFrom,
    !!filters.dateTo,
  ].filter(Boolean).length;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Status quick filter */}
      <Select
        value={filters.status}
        onValueChange={(v) => {
          if (v) setFilter("status", v as ApplicationStatus | "All");
        }}
      >
        <SelectTrigger className="h-8 w-auto min-w-[120px] text-xs">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Status</SelectItem>
          {ALL_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_CONFIG[s].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Priority quick filter */}
      <Select
        value={filters.priority}
        onValueChange={(v) => {
          if (v) setFilter("priority", v as Priority | "All");
        }}
      >
        <SelectTrigger className="h-8 w-auto min-w-[110px] text-xs">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Priority</SelectItem>
          {ALL_PRIORITIES.map((p) => (
            <SelectItem key={p} value={p}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Advanced filters */}
      <Popover>
        <PopoverTrigger
          render={
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeCount > 0 && (
                <Badge variant="secondary" className="h-4 w-4 p-0 text-xs flex items-center justify-center">
                  {activeCount}
                </Badge>
              )}
            </Button>
          }
        />
        <PopoverContent className="w-72 p-4" align="start">
          <div className="space-y-4">
            <p className="text-sm font-semibold">Advanced Filters</p>

            <div className="space-y-1.5">
              <Label className="text-xs">Job Type</Label>
              <Select
                value={filters.jobType}
                onValueChange={(v) => {
                  if (v) setFilter("jobType", v as JobType | "All");
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Types</SelectItem>
                  {ALL_JOB_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Source</Label>
              <Select
                value={filters.source || "all"}
                onValueChange={(v) => setFilter("source", v === "all" ? "" : (v ?? ""))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  {ALL_SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Applied From</Label>
              <Input
                type="date"
                className="h-8 text-xs"
                value={filters.dateFrom || ""}
                onChange={(e) => setFilter("dateFrom", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Applied To</Label>
              <Input
                type="date"
                className="h-8 text-xs"
                value={filters.dateTo || ""}
                onChange={(e) => setFilter("dateTo", e.target.value)}
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 text-xs"
              onClick={resetFilters}
            >
              <X className="h-3 w-3 mr-1" />
              Reset all filters
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {activeCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs text-muted-foreground"
          onClick={resetFilters}
        >
          <X className="h-3 w-3 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}
