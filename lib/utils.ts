import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { ApplicationStatus, Priority } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(dateStr: string | undefined, fmt = "MMM d, yyyy"): string {
  if (!dateStr) return "—";
  const date = parseISO(dateStr);
  if (!isValid(date)) return "—";
  return format(date, fmt);
}

export function formatRelativeDate(dateStr: string | undefined): string {
  if (!dateStr) return "—";
  const date = parseISO(dateStr);
  if (!isValid(date)) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function toISODateString(date: Date | string | undefined): string {
  if (!date) return "";
  if (typeof date === "string") return date.split("T")[0];
  return format(date, "yyyy-MM-dd");
}

export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; color: string; bg: string; darkColor: string; darkBg: string }
> = {
  Applied: {
    label: "Applied",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    darkColor: "dark:text-blue-300",
    darkBg: "dark:bg-blue-900/20 dark:border-blue-800",
  },
  Screening: {
    label: "Screening",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
    darkColor: "dark:text-purple-300",
    darkBg: "dark:bg-purple-900/20 dark:border-purple-800",
  },
  "Interview Scheduled": {
    label: "Interview Scheduled",
    color: "text-indigo-700",
    bg: "bg-indigo-50 border-indigo-200",
    darkColor: "dark:text-indigo-300",
    darkBg: "dark:bg-indigo-900/20 dark:border-indigo-800",
  },
  Interviewed: {
    label: "Interviewed",
    color: "text-cyan-700",
    bg: "bg-cyan-50 border-cyan-200",
    darkColor: "dark:text-cyan-300",
    darkBg: "dark:bg-cyan-900/20 dark:border-cyan-800",
  },
  "Offer Received": {
    label: "Offer Received",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    darkColor: "dark:text-amber-300",
    darkBg: "dark:bg-amber-900/20 dark:border-amber-800",
  },
  "Offer Accepted": {
    label: "Offer Accepted",
    color: "text-green-700",
    bg: "bg-green-50 border-green-200",
    darkColor: "dark:text-green-300",
    darkBg: "dark:bg-green-900/20 dark:border-green-800",
  },
  "Offer Declined": {
    label: "Offer Declined",
    color: "text-orange-700",
    bg: "bg-orange-50 border-orange-200",
    darkColor: "dark:text-orange-300",
    darkBg: "dark:bg-orange-900/20 dark:border-orange-800",
  },
  Rejected: {
    label: "Rejected",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    darkColor: "dark:text-red-300",
    darkBg: "dark:bg-red-900/20 dark:border-red-800",
  },
  Withdrawn: {
    label: "Withdrawn",
    color: "text-gray-700",
    bg: "bg-gray-50 border-gray-200",
    darkColor: "dark:text-gray-300",
    darkBg: "dark:bg-gray-900/20 dark:border-gray-700",
  },
  Archived: {
    label: "Archived",
    color: "text-slate-600",
    bg: "bg-slate-50 border-slate-200",
    darkColor: "dark:text-slate-400",
    darkBg: "dark:bg-slate-900/20 dark:border-slate-700",
  },
};

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; dot: string }
> = {
  High: { label: "High", color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20", dot: "bg-red-500" },
  Medium: { label: "Medium", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-900/20", dot: "bg-amber-500" },
  Low: { label: "Low", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20", dot: "bg-green-500" },
};

export const ALL_STATUSES: ApplicationStatus[] = [
  "Applied",
  "Screening",
  "Interview Scheduled",
  "Interviewed",
  "Offer Received",
  "Offer Accepted",
  "Offer Declined",
  "Rejected",
  "Withdrawn",
  "Archived",
];

export const KANBAN_COLUMNS: ApplicationStatus[] = [
  "Applied",
  "Screening",
  "Interview Scheduled",
  "Interviewed",
  "Offer Received",
  "Offer Accepted",
];

export const ALL_JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Other"] as const;
export const ALL_PRIORITIES: Priority[] = ["High", "Medium", "Low"];
export const ALL_SOURCES = ["LinkedIn", "Indeed", "Upwork", "Fiverr", "Company Website", "Referral", "Other"];
export const ALL_INTERVIEW_TYPES = ["Phone Screen", "Technical", "Behavioral", "System Design", "Take-home", "Panel", "On-site", "Final"];

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}
