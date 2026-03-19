"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useTewData } from "@/lib/tew-data";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export default function WorkersPage() {
  const { workers, promotions } = useTewData();
  const [search, setSearch] = useState("");
  const [selectedPromotion, setSelectedPromotion] = useState("all");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");

  const filteredWorkers = useMemo(() => {
    return workers.filter((worker) => {
      const matchesPromotion =
        selectedPromotion === "all" || worker.company === selectedPromotion;

      const matchesSearch =
        worker.name.toLowerCase().includes(search.toLowerCase()) ||
        worker.role.toLowerCase().includes(search.toLowerCase()) ||
        worker.company.toLowerCase().includes(search.toLowerCase());

      return matchesPromotion && matchesSearch;
    });
  }, [workers, selectedPromotion, search]);

  const selectedWorker =
    workers.find((worker) => worker.id === selectedWorkerId) ??
    filteredWorkers[0] ??
    workers[0] ??
    null;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <h1 className="text-3xl font-semibold tracking-tight">Workers</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real data from Workers.csv combined with Contracts.csv.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative min-w-[280px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search worker, role, or company..."
                className="pl-9"
              />
            </div>

            <select
              value={selectedPromotion}
              onChange={(e) => setSelectedPromotion(e.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm"
            >
              <option value="all">All promotions</option>
              {promotions.map((promotion) => (
                <option key={promotion.id} value={promotion.name}>
                  {promotion.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Workers list</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[520px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Alignment</TableHead>
                        <TableHead>Popularity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWorkers.map((worker) => (
                        <TableRow
                          key={worker.id}
                          className="cursor-pointer"
                          onClick={() => setSelectedWorkerId(worker.id)}
                        >
                          <TableCell className="font-medium">{worker.name}</TableCell>
                          <TableCell>{worker.company}</TableCell>
                          <TableCell>{worker.role}</TableCell>
                          <TableCell>{worker.alignment}</TableCell>
                          <TableCell>{worker.popularity}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>{selectedWorker?.name || "No worker selected"}</CardTitle>
                  {selectedWorker ? <Badge>{selectedWorker.company}</Badge> : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {selectedWorker ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Role</p><p className="font-medium">{selectedWorker.role}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Alignment</p><p className="font-medium">{selectedWorker.alignment}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Gimmick</p><p className="font-medium">{selectedWorker.gimmick}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Popularity</p><p className="font-medium">{selectedWorker.popularity}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Attribute Avg</p><p className="font-medium">{selectedWorker.attributesAverage}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Nationality</p><p className="font-medium">{selectedWorker.nationality}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Based In</p><p className="font-medium">{selectedWorker.basedIn}</p></div>
                      <div className="rounded-xl border p-3"><p className="text-muted-foreground">Style</p><p className="font-medium">{selectedWorker.style}</p></div>
                    </div>

                    <div className="grid gap-6 xl:grid-cols-2">
                      <Card className="rounded-2xl">
                        <CardHeader><CardTitle>Detailed attributes</CardTitle></CardHeader>
                        <CardContent>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Attribute</TableHead>
                                <TableHead>Value</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {selectedWorker.attributes.map((attribute) => (
                                <TableRow key={attribute.name}>
                                  <TableCell>{attribute.name}</TableCell>
                                  <TableCell>{attribute.value}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </CardContent>
                      </Card>

                      <Card className="rounded-2xl">
                        <CardHeader><CardTitle>Regional popularity</CardTitle></CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[420px]">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Region</TableHead>
                                  <TableHead>Popularity</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {selectedWorker.popularityRegions
                                  .filter((region) => region.value > 0)
                                  .sort((a, b) => b.value - a.value)
                                  .map((region) => (
                                    <TableRow key={region.region}>
                                      <TableCell>{region.region}</TableCell>
                                      <TableCell>{region.value}</TableCell>
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </ScrollArea>
                        </CardContent>
                      </Card>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Import Workers and Contracts to view worker details.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}