"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { ALL_STATUSES } from "@/lib/utils";
import { ApplicationStatus } from "@/lib/types";

export function ApplicationFiltersFromParams() {
  const searchParams = useSearchParams();
  const setFilter = useStore((s) => s.setFilter);

  useEffect(() => {
    const status = searchParams.get("status");
    if (status && ALL_STATUSES.includes(status as ApplicationStatus)) {
      setFilter("status", status as ApplicationStatus);
    }
  }, [searchParams, setFilter]);

  return null;
}
