import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { ApplicationStatus, Priority } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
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

// `dot` is the saturated identity swatch (funnel bars, kanban headers, badge
// dots); `badge` is the soft tint pill. Labels always accompany the color so
// identity is never carried by hue alone.
export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; dot: string; badge: string }
> = {
  Applied: {
    label: "Applied",
    dot: "bg-blue-500",
    badge: "bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  },
  Screening: {
    label: "Screening",
    dot: "bg-purple-500",
    badge: "bg-purple-500/10 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
  },
  "Interview Scheduled": {
    label: "Interview Scheduled",
    dot: "bg-indigo-500",
    badge: "bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  Interviewed: {
    label: "Interviewed",
    dot: "bg-cyan-500",
    badge: "bg-cyan-500/10 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  "Offer Received": {
    label: "Offer Received",
    dot: "bg-amber-500",
    badge: "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  "Offer Accepted": {
    label: "Offer Accepted",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  "Offer Declined": {
    label: "Offer Declined",
    dot: "bg-orange-500",
    badge: "bg-orange-500/10 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  },
  Rejected: {
    label: "Rejected",
    dot: "bg-red-500",
    badge: "bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  },
  Withdrawn: {
    label: "Withdrawn",
    dot: "bg-gray-400",
    badge: "bg-gray-500/10 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400",
  },
  Archived: {
    label: "Archived",
    dot: "bg-slate-400",
    badge: "bg-slate-500/10 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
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

// Soft tints for company avatars — deterministic per name so a company keeps
// its color everywhere it appears
const AVATAR_TINTS = [
  "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  "bg-teal-500/10 text-teal-600 dark:text-teal-400",
];

export function getAvatarTint(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}
