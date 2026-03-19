import { AppSidebar } from "@/components/app-sidebar";

export default function TitlesPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="rounded-3xl border bg-card p-6 shadow-sm">
          <h1 className="text-3xl font-semibold tracking-tight">Titles</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This page will use Title_Belts.csv and Title_Histories.csv.
          </p>
        </main>
      </div>
    </div>
  );
}