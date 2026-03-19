import { AppSidebar } from "@/components/app-sidebar";

export default function MatchesPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="rounded-3xl border bg-card p-6 shadow-sm">
          <h1 className="text-3xl font-semibold tracking-tight">Matches</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This page will use Match_Histories.csv and Match_Histories_Wrestlers.csv.
          </p>
        </main>
      </div>
    </div>
  );
}