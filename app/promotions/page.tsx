"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTewData } from "@/lib/tew-data";
import { useMemo } from "react";

export default function PromotionsPage() {
  const { promotions, workers } = useTewData();

  const rosterCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const worker of workers) {
      map.set(worker.company, (map.get(worker.company) ?? 0) + 1);
    }
    return map;
  }, [workers]);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <h1 className="text-3xl font-semibold tracking-tight">Promotions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real data imported from Companies.csv.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {promotions.map((promotion) => (
              <Card key={promotion.id} className="rounded-2xl shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle>{promotion.initials || promotion.name}</CardTitle>
                    <Badge variant="secondary">{promotion.size}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{promotion.name}</p>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Prestige</span><span>{promotion.prestige}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Ranking</span><span>{promotion.ranking}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Momentum</span><span>{promotion.momentum}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Based In</span><span>{promotion.basedIn}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Money</span><span>{promotion.money}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Roster Size</span><span>{rosterCounts.get(promotion.name) ?? 0}</span></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}