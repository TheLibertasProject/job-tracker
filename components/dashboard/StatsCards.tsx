"use client";

import { useShallow } from "zustand/react/shallow";
import { useStore, selectStats } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Briefcase, Calendar, Trophy, Activity, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatsCards() {
  const hasHydrated = useStore((s) => s.hasHydrated);
  const stats = useStore(useShallow(selectStats));

  if (!hasHydrated) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[110px] rounded-xl" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total applications",
      value: stats.total,
      icon: Briefcase,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      change: `${stats.thisMonth} this month`,
    },
    {
      label: "Active pipeline",
      value: stats.active,
      icon: Activity,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-900/20",
      change: "In progress",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      icon: Calendar,
      color: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50 dark:bg-indigo-900/20",
      change: `${stats.interviewsThisMonth} this month`,
    },
    {
      label: "Offers",
      value: stats.offers,
      icon: Trophy,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-900/20",
      change: "Received",
    },
    {
      label: "Response rate",
      value: `${stats.responseRate}%`,
      icon: TrendingUp,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      change: "Of applications",
    },
    {
      label: "This month",
      value: stats.thisMonth,
      icon: Clock,
      color: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-50 dark:bg-rose-900/20",
      change: "New applications",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.label} className="border bg-card transition-shadow hover:shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-muted-foreground leading-tight">
                {card.label}
              </p>
              <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg", card.bg)}>
                <card.icon className={cn("h-3.5 w-3.5", card.color)} />
              </div>
            </div>
            {/* Proportional figures — tabular digits look loose at display sizes */}
            <p className="text-2xl font-semibold tracking-tight text-foreground">{card.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{card.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
