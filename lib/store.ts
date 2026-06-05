"use client";

import { useSyncExternalStore, useCallback } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { JobApplication, FilterState, SortState, ApplicationStatus, Priority } from "./types";
import { generateId } from "./utils";

interface AppStore {
  applications: JobApplication[];
  filters: FilterState;
  sort: SortState;
  viewMode: "table" | "kanban" | "cards";

  // CRUD
  addApplication: (app: Omit<JobApplication, "id" | "createdAt" | "updatedAt">) => string;
  updateApplication: (id: string, updates: Partial<JobApplication>) => void;
  deleteApplication: (id: string) => void;
  duplicateApplication: (id: string) => void;
  bulkDelete: (ids: string[]) => void;
  bulkUpdateStatus: (ids: string[], status: ApplicationStatus) => void;

  // Filters & Sort
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
  setSort: (sort: SortState) => void;
  setViewMode: (mode: "table" | "kanban" | "cards") => void;

  // Data
  importApplications: (apps: Omit<JobApplication, "id" | "createdAt" | "updatedAt">[]) => void;
  clearAll: () => void;
}

const defaultFilters: FilterState = {
  search: "",
  status: "All",
  jobType: "All",
  priority: "All",
  source: "",
  tags: [],
};

const defaultSort: SortState = {
  field: "applicationDate",
  direction: "desc",
};

// Seed data for a great first impression
const seedData: JobApplication[] = [
  {
    id: "seed-1",
    jobTitle: "Senior Frontend Engineer",
    companyName: "Stripe",
    companyWebsite: "https://stripe.com",
    location: "San Francisco, CA (Remote)",
    jobType: "Full-time",
    salaryRange: "$160,000 - $220,000",
    jobUrl: "https://stripe.com/jobs",
    source: "LinkedIn",
    applicationDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Interview Scheduled",
    statusDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    nextActionDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "High",
    keySkills: ["React", "TypeScript", "Next.js", "GraphQL"],
    tags: ["top-choice", "fintech"],
    followUpHistory: [
      { id: "fu-1", date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), notes: "Received confirmation email. Interview scheduled for next week." }
    ],
    interviewDetails: [
      { id: "int-1", round: 1, type: "Phone Screen", date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), interviewers: "Sarah (Recruiter)", notes: "30 min intro call" }
    ],
    notes: "Very excited about this role. Great team culture and compensation.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-2",
    jobTitle: "Staff Software Engineer",
    companyName: "Linear",
    companyWebsite: "https://linear.app",
    location: "Remote",
    jobType: "Full-time",
    salaryRange: "$180,000 - $240,000",
    jobUrl: "https://linear.app/jobs",
    source: "Company Website",
    applicationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Screening",
    priority: "High",
    keySkills: ["TypeScript", "Node.js", "PostgreSQL", "System Design"],
    tags: ["startup", "top-choice"],
    followUpHistory: [],
    interviewDetails: [],
    notes: "Love the product. Heard great things about the engineering culture.",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-3",
    jobTitle: "Frontend Engineer",
    companyName: "Vercel",
    location: "Remote",
    jobType: "Full-time",
    salaryRange: "$140,000 - $180,000",
    jobUrl: "https://vercel.com/careers",
    source: "LinkedIn",
    applicationDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Applied",
    priority: "Medium",
    keySkills: ["Next.js", "React", "TypeScript", "CSS"],
    tags: ["devtools"],
    followUpHistory: [],
    interviewDetails: [],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-4",
    jobTitle: "React Developer",
    companyName: "Shopify",
    location: "Toronto, ON (Remote)",
    jobType: "Full-time",
    salaryRange: "$120,000 - $160,000",
    jobUrl: "https://shopify.com/careers",
    source: "Indeed",
    applicationDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Rejected",
    priority: "Medium",
    keySkills: ["React", "Ruby on Rails", "GraphQL"],
    tags: ["ecommerce"],
    followUpHistory: [
      { id: "fu-2", date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), notes: "Received rejection email. Position was filled internally." }
    ],
    interviewDetails: [],
    outcomeReason: "Position filled internally",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "seed-5",
    jobTitle: "Full Stack Engineer",
    companyName: "Notion",
    location: "New York, NY",
    jobType: "Full-time",
    salaryRange: "$150,000 - $200,000",
    jobUrl: "https://notion.so/careers",
    source: "Referral",
    referralContact: "John Smith",
    applicationDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Interviewed",
    statusDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    priority: "High",
    keySkills: ["TypeScript", "React", "Node.js", "Postgres"],
    tags: ["top-choice", "productivity"],
    followUpHistory: [
      { id: "fu-3", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), notes: "Technical interview went well. Waiting to hear back." }
    ],
    interviewDetails: [
      { id: "int-2", round: 1, type: "Phone Screen", date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), interviewers: "HR Team", notes: "Initial screening call, 20 min." },
      { id: "int-3", round: 2, type: "Technical", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), interviewers: "Mike (Senior Eng)", notes: "Data structures + system design. Felt good about it." }
    ],
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const _store = create<AppStore>()(
  persist(
    (set, get) => ({
      applications: seedData,
      filters: defaultFilters,
      sort: defaultSort,
      viewMode: "table",

      addApplication: (appData) => {
        const id = generateId();
        const now = new Date().toISOString();
        const newApp: JobApplication = {
          ...appData,
          id,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ applications: [newApp, ...state.applications] }));
        return id;
      },

      updateApplication: (id, updates) => {
        set((state) => ({
          applications: state.applications.map((app) =>
            app.id === id ? { ...app, ...updates, updatedAt: new Date().toISOString() } : app
          ),
        }));
      },

      deleteApplication: (id) => {
        set((state) => ({
          applications: state.applications.filter((app) => app.id !== id),
        }));
      },

      duplicateApplication: (id) => {
        const app = get().applications.find((a) => a.id === id);
        if (!app) return;
        const now = new Date().toISOString();
        const newApp: JobApplication = {
          ...app,
          id: generateId(),
          jobTitle: `${app.jobTitle} (Copy)`,
          status: "Applied",
          followUpHistory: [],
          interviewDetails: [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ applications: [newApp, ...state.applications] }));
      },

      bulkDelete: (ids) => {
        set((state) => ({
          applications: state.applications.filter((app) => !ids.includes(app.id)),
        }));
      },

      bulkUpdateStatus: (ids, status) => {
        set((state) => ({
          applications: state.applications.map((app) =>
            ids.includes(app.id)
              ? { ...app, status, statusDate: new Date().toISOString(), updatedAt: new Date().toISOString() }
              : app
          ),
        }));
      },

      setFilter: (key, value) => {
        set((state) => ({ filters: { ...state.filters, [key]: value } }));
      },

      resetFilters: () => {
        set({ filters: defaultFilters });
      },

      setSort: (sort) => set({ sort }),

      setViewMode: (mode) => set({ viewMode: mode }),

      importApplications: (apps) => {
        const now = new Date().toISOString();
        const newApps: JobApplication[] = apps.map((app) => ({
          ...app,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        }));
        set((state) => ({ applications: [...newApps, ...state.applications] }));
      },

      clearAll: () => set({ applications: [] }),
    }),
    {
      name: "job-tracker-store",
      storage: createJSONStorage(() => localStorage),
      // Prevents SSR/hydration mismatch — client calls rehydrate() after mount
      skipHydration: true,
    }
  )
);

// React's concurrent renderer calls getSnapshot (and getServerSnapshot) multiple times
// per render and requires identical results each time. Selectors like selectStats and
// selectFilteredApplications create new objects/arrays on every call, triggering the
// "infinite loop" error. Cache results keyed on (selector, storeState) so that repeated
// calls within the same render always return the same reference.
type SnapshotEntry = { state: AppStore; result: unknown };
const _snapshotCache = new WeakMap<Function, SnapshotEntry>();
const _ssrCache = new WeakMap<Function, unknown>();

function _useStore<T>(selector: (state: AppStore) => T): T {
  const getSnapshot = useCallback(() => {
    const state = _store.getState();
    const cached = _snapshotCache.get(selector);
    if (cached && cached.state === state) return cached.result as T;
    const result = selector(state);
    _snapshotCache.set(selector, { state, result });
    return result;
  }, [selector]);

  const getServerSnapshot = useCallback(() => {
    if (!_ssrCache.has(selector)) {
      _ssrCache.set(selector, selector(_store.getInitialState()));
    }
    return _ssrCache.get(selector) as T;
  }, [selector]);

  return useSyncExternalStore(_store.subscribe, getSnapshot, getServerSnapshot);
}

export const useStore = Object.assign(_useStore, _store) as typeof _store;

// Selector helpers
export const selectFilteredApplications = (state: AppStore) => {
  const { applications, filters, sort } = state;

  let filtered = applications.filter((app) => {
    const searchLower = filters.search.toLowerCase();
    if (searchLower) {
      const searchable = [
        app.jobTitle,
        app.companyName,
        app.location,
        app.notes,
        app.jobDescription,
        app.coverLetter,
        ...(app.tags || []),
        ...(app.keySkills || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(searchLower)) return false;
    }

    if (filters.status !== "All" && app.status !== filters.status) return false;
    if (filters.jobType !== "All" && app.jobType !== filters.jobType) return false;
    if (filters.priority !== "All" && app.priority !== filters.priority) return false;
    if (filters.source && app.source !== filters.source) return false;
    if (filters.tags.length > 0 && !filters.tags.every((tag) => app.tags?.includes(tag))) return false;
    if (filters.dateFrom && app.applicationDate < filters.dateFrom) return false;
    if (filters.dateTo && app.applicationDate > filters.dateTo) return false;

    return true;
  });

  filtered.sort((a, b) => {
    let aVal: string | number = a[sort.field] as string;
    let bVal: string | number = b[sort.field] as string;

    if (sort.field === "priority") {
      const order: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };
      aVal = order[a.priority] || 0;
      bVal = order[b.priority] || 0;
    }

    if (aVal < bVal) return sort.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sort.direction === "asc" ? 1 : -1;
    return 0;
  });

  return filtered;
};

export const selectStats = (state: AppStore) => {
  const { applications } = state;
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const total = applications.length;
  const active = applications.filter((a) =>
    ["Applied", "Screening", "Interview Scheduled", "Interviewed"].includes(a.status)
  ).length;
  const interviews = applications.filter((a) =>
    ["Interview Scheduled", "Interviewed"].includes(a.status)
  ).length;
  const offers = applications.filter((a) =>
    ["Offer Received", "Offer Accepted"].includes(a.status)
  ).length;
  const responded = applications.filter((a) =>
    ["Screening", "Interview Scheduled", "Interviewed", "Offer Received", "Offer Accepted", "Offer Declined", "Rejected"].includes(a.status)
  ).length;
  const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;
  const thisMonth = applications.filter((a) => a.applicationDate >= thisMonthStart).length;
  const interviewsThisMonth = applications.filter(
    (a) =>
      ["Interview Scheduled", "Interviewed"].includes(a.status) &&
      a.applicationDate >= thisMonthStart
  ).length;

  return { total, active, interviews, offers, responseRate, thisMonth, interviewsThisMonth };
};
