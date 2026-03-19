"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { StatCard } from "@/components/stat-card";
import { useTewData } from "@/lib/tew-data";
import { BarChart3, Building2, CalendarDays, Users } from "lucide-react";

export default function DashboardPage() {
  const { promotions, workers } = useTewData();

  const avgPromotionPrestige = promotions.length
    ? Math.round(promotions.reduce((sum, p) => sum + p.prestige, 0) / promotions.length)
    : 0;

  const avgWorkerPopularity = workers.length
    ? Math.round(workers.reduce((sum, w) => sum + w.popularity, 0) / workers.length)
    : 0;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Overview of your imported TEW IX data.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Promotions" value={promotions.length} subtitle="Imported from Companies" icon={Building2} />
            <StatCard title="Workers" value={workers.length} subtitle="Imported from Workers" icon={Users} />
            <StatCard title="Avg Promotion Prestige" value={avgPromotionPrestige} subtitle="Imported companies" icon={BarChart3} />
            <StatCard title="Avg Worker Popularity" value={avgWorkerPopularity} subtitle="Regional average" icon={CalendarDays} />
          </div>
        </main>
      </div>
    </div>
  );
}