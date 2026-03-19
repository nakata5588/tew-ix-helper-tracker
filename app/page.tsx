"use client";

import React, { useMemo, useRef, useState } from "react";
import Papa, { ParseResult } from "papaparse";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  CalendarDays,
  Users,
  Building2,
  Search,
  BookOpen,
  Target,
  Activity,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

/* ---------------- TYPES ---------------- */

type CompanyRow = Record<string, string>;
type WorkerRow = Record<string, string>;
type ContractRow = Record<string, string>;

type PromotionView = {
  id: string;
  initials: string;
  name: string;
  prestige: number;
  size: string;
  ranking: number;
  momentum: number;
  basedIn: string;
  money: number;
  currentlyOpen: string;
  userControlled: string;
};

type WorkerView = {
  id: string;
  name: string;
  company: string;
  companyId: string;
  role: string;
  alignment: string;
  gimmick: string;
  popularity: number;
  attributesAverage: number;
  activityAreas: string[];
  popularityRegions: { region: string; value: number }[];
  nationality: string;
  basedIn: string;
  style: string;
  status: string;
  freelance: string;
  loyalty: string;
  perception: string;
  intendedRole: string;
  writtenContract: string;
  exclusiveContract: string;
  amount: string;
  brand: string;
  momentum: string;
  attributes: { name: string; value: number }[];
};

/* ---------------- CONSTANTS ---------------- */

const activityColumns = [
  "USA",
  "Canada",
  "Mexico",
  "Japan",
  "British_Isles",
  "Europe",
  "Oceania",
  "India",
];

const popularityColumns = [
  "Great_Lakes",
  "Mid_Atlantic",
  "Mid_South",
  "Mid_West",
  "New_England",
  "North_West",
  "South_East",
  "South_West",
  "Tri_State",
  "Puerto_Rico",
  "Hawaii",
  "Maritimes",
  "Quebec",
  "Ontario",
  "Alberta",
  "Saskatchewan",
  "Manitoba",
  "British_Columbia",
  "Noreste",
  "Noroccidente",
  "Sureste",
  "Sur",
  "Centro",
  "Occidente",
  "Midlands",
  "Northern_England",
  "Scotland",
  "Southern_England",
  "Ireland",
  "Wales",
  "Tohoku",
  "Kanto",
  "Chubu",
  "Kinki",
  "Chugoku",
  "Shikoku",
  "Kyushu",
  "Hokkaido",
  "Western_Europe",
  "Iberia",
  "Southern_Med",
  "Southern_Europe",
  "Central_Europe",
  "Northern_Europe",
  "Eastern_Central_Europe",
  "Eastern_Europe",
  "New_South_Wales",
  "Queensland",
  "South_Australia",
  "Victoria",
  "Western_Australia",
  "Tasmania",
  "New_Zealand",
];

const attributeColumns = [
  "Brawling",
  "Aerial",
  "Technical",
  "Power",
  "Athleticism",
  "Stamina",
  "Psychology",
  "Basics",
  "Toughness",
  "Selling",
  "Charisma",
  "Microphone",
  "Menace",
  "Respect",
  "Reputation",
  "Safety",
  "Looks",
  "Star_Quality",
  "Consistency",
  "Acting",
  "Resilience",
  "Puroresu",
  "Flashiness",
  "Hardcore",
  "Experience",
];

/* ---------------- HELPERS ---------------- */

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isYes(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.toString().trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
}

function formatRegionName(value: string): string {
  return value.replaceAll("_", " ");
}

function parseCsvFile<T extends Record<string, string>>(file: File): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data ?? []),
      error: (error: Error) => reject(error),
    });
  });
}

function getWorkerRole(worker: WorkerRow): string {
  if (isYes(worker.Wrestler)) return "Wrestler";
  if (isYes(worker.Occasional_Wrestler)) return "Occasional Wrestler";
  if (isYes(worker.Referee)) return "Referee";
  if (isYes(worker.Announcer)) return "Announcer";
  if (isYes(worker.Colour_Commentator)) return "Colour Commentator";
  if (isYes(worker.Manager)) return "Manager";
  if (isYes(worker.On_Screen_Personality)) return "On Screen Personality";
  if (isYes(worker.Road_Agent)) return "Road Agent";
  return "Other";
}

function getAlignment(contract?: ContractRow): string {
  if (!contract) return "Unknown";
  if (isYes(contract.Babyface)) return "Face";
  if (contract.Babyface === "0") return "Heel";
  return "Unknown";
}

function getActivityAreas(worker: WorkerRow): string[] {
  return activityColumns.filter((area) => isYes(worker[area])).map(formatRegionName);
}

function getPopularityRegions(worker: WorkerRow) {
  return popularityColumns.map((region) => ({
    region: formatRegionName(region),
    value: toNumber(worker[region]),
  }));
}

function getAveragePopularity(worker: WorkerRow): number {
  const values = popularityColumns
    .map((region) => toNumber(worker[region]))
    .filter((value) => value > 0);

  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function getAttributes(worker: WorkerRow) {
  return attributeColumns.map((name) => ({
    name: formatRegionName(name),
    value: toNumber(worker[name]),
  }));
}

function getAttributesAverage(worker: WorkerRow): number {
  const values = attributeColumns
    .map((name) => toNumber(worker[name]))
    .filter((value) => value > 0);

  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

/* ---------------- SMALL COMPONENTS ---------------- */

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
            {subtitle ? (
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <div className="rounded-2xl border p-3">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

/* ---------------- PAGE ---------------- */

export default function Page() {
  const companiesInputRef = useRef<HTMLInputElement | null>(null);
  const workersInputRef = useRef<HTMLInputElement | null>(null);
  const contractsInputRef = useRef<HTMLInputElement | null>(null);

  const [companiesRaw, setCompaniesRaw] = useState<CompanyRow[]>([]);
  const [workersRaw, setWorkersRaw] = useState<WorkerRow[]>([]);
  const [contractsRaw, setContractsRaw] = useState<ContractRow[]>([]);

  const [companiesFileName, setCompaniesFileName] = useState("");
  const [workersFileName, setWorkersFileName] = useState("");
  const [contractsFileName, setContractsFileName] = useState("");

  const [search, setSearch] = useState("");
  const [selectedPromotion, setSelectedPromotion] = useState("all");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const promotions = useMemo<PromotionView[]>(() => {
    return companiesRaw.map((company) => ({
      id: company.UID ?? "",
      initials: company.Initials ?? "",
      name: company.Name ?? company.Initials ?? "Unknown Company",
      prestige: toNumber(company.Prestige),
      size: company.Size ?? "Unknown",
      ranking: toNumber(company.Ranking),
      momentum: toNumber(company.Momentum),
      basedIn: company.Based_In ?? "Unknown",
      money: toNumber(company.Money),
      currentlyOpen: company.Currently_Open ?? "",
      userControlled: company.User_Controlled ?? "",
    }));
  }, [companiesRaw]);

  const workers = useMemo<WorkerView[]>(() => {
    return workersRaw.map((worker) => {
      const contract = contractsRaw.find((item) => item.WorkerUID === worker.UID);

      return {
        id: worker.UID ?? "",
        name: worker.Name ?? "Unknown Worker",
        company: contract?.CompanyName || "Freelancer",
        companyId: contract?.CompanyUID || "",
        role: getWorkerRole(worker),
        alignment: getAlignment(contract),
        gimmick: contract?.Gimmick || "—",
        popularity: getAveragePopularity(worker),
        attributesAverage: getAttributesAverage(worker),
        activityAreas: getActivityAreas(worker),
        popularityRegions: getPopularityRegions(worker),
        nationality: worker.Nationality ?? "Unknown",
        basedIn: worker.Based_In ?? "Unknown",
        style: worker.Style ?? "Unknown",
        status: worker.Status ?? "Unknown",
        freelance: worker.Freelance ?? "Unknown",
        loyalty: worker.Loyalty ?? "Unknown",
        perception: contract?.Perception || "—",
        intendedRole: contract?.IntendedRole || "—",
        writtenContract: contract?.Written_Contract || "—",
        exclusiveContract: contract?.Exclusive_Contract || "—",
        amount: contract?.Amount || "—",
        brand: contract?.Brand || "—",
        momentum: contract?.Momentum || "—",
        attributes: getAttributes(worker),
      };
    });
  }, [workersRaw, contractsRaw]);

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

  const rosterCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const worker of workers) {
      map.set(worker.company, (map.get(worker.company) ?? 0) + 1);
    }
    return map;
  }, [workers]);

  const avgPromotionPrestige = promotions.length
    ? Math.round(
        promotions.reduce((sum, promotion) => sum + promotion.prestige, 0) /
          promotions.length
      )
    : 0;

  const avgWorkerPopularity = workers.length
    ? Math.round(
        workers.reduce((sum, worker) => sum + worker.popularity, 0) / workers.length
      )
    : 0;

  async function importCompaniesFile(file: File) {
    try {
      setErrorMessage("");
      const data = await parseCsvFile<CompanyRow>(file);
      setCompaniesRaw(data);
      setCompaniesFileName(file.name);
    } catch (error) {
      setErrorMessage(
        `Failed to import Companies CSV: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async function importWorkersFile(file: File) {
    try {
      setErrorMessage("");
      const data = await parseCsvFile<WorkerRow>(file);
      setWorkersRaw(data);
      setWorkersFileName(file.name);
      if (data.length > 0) setSelectedWorkerId(data[0].UID ?? "");
    } catch (error) {
      setErrorMessage(
        `Failed to import Workers CSV: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async function importContractsFile(file: File) {
    try {
      setErrorMessage("");
      const data = await parseCsvFile<ContractRow>(file);
      setContractsRaw(data);
      setContractsFileName(file.name);
    } catch (error) {
      setErrorMessage(
        `Failed to import Contracts CSV: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">
                TEW IX Helper / Tracker
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Real CSV import for Promotions and Workers, while keeping the full
                dashboard structure.
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row">
              <Button onClick={() => companiesInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Import Companies CSV
              </Button>
              <Button variant="outline" onClick={() => workersInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Import Workers CSV
              </Button>
              <Button variant="outline" onClick={() => contractsInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Import Contracts CSV
              </Button>
            </div>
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

          <input
            ref={companiesInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importCompaniesFile(file);
            }}
          />
          <input
            ref={workersInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importWorkersFile(file);
            }}
          />
          <input
            ref={contractsInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importContractsFile(file);
            }}
          />

          <div className="grid gap-3 md:grid-cols-3">
            <Card className="rounded-2xl">
              <CardContent className="flex items-start gap-3 p-4">
                {companiesRaw.length > 0 ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                ) : (
                  <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0" />
                )}
                <div className="text-sm">
                  <p className="font-medium">Companies import</p>
                  <p className="text-muted-foreground">
                    {companiesFileName || "Not imported yet"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardContent className="flex items-start gap-3 p-4">
                {workersRaw.length > 0 ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                ) : (
                  <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0" />
                )}
                <div className="text-sm">
                  <p className="font-medium">Workers import</p>
                  <p className="text-muted-foreground">
                    {workersFileName || "Not imported yet"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardContent className="flex items-start gap-3 p-4">
                {contractsRaw.length > 0 ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                ) : (
                  <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0" />
                )}
                <div className="text-sm">
                  <p className="font-medium">Contracts import</p>
                  <p className="text-muted-foreground">
                    {contractsFileName || "Not imported yet"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {errorMessage ? (
            <div className="flex items-start gap-3 rounded-2xl border p-4 text-sm">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{errorMessage}</p>
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Promotions"
            value={promotions.length}
            subtitle="Imported from Companies"
            icon={Building2}
          />
          <StatCard
            title="Workers"
            value={workers.length}
            subtitle="Imported from Workers"
            icon={Users}
          />
          <StatCard
            title="Avg Promotion Prestige"
            value={avgPromotionPrestige}
            subtitle="Imported companies"
            icon={BarChart3}
          />
          <StatCard
            title="Avg Worker Popularity"
            value={avgWorkerPopularity}
            subtitle="Regional average"
            icon={CalendarDays}
          />
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 rounded-2xl p-2">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="promotions">Promotions</TabsTrigger>
            <TabsTrigger value="workers">Workers</TabsTrigger>
            <TabsTrigger value="shows">Shows</TabsTrigger>
            <TabsTrigger value="matches">Matches</TabsTrigger>
            <TabsTrigger value="titles">Titles</TabsTrigger>
            <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-3">
              <Card className="rounded-2xl xl:col-span-2">
                <CardHeader>
                  <CardTitle>Imported promotions overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Initials</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Prestige</TableHead>
                        <TableHead>Roster</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {promotions.slice(0, 12).map((promotion) => (
                        <TableRow key={promotion.id}>
                          <TableCell>{promotion.initials}</TableCell>
                          <TableCell className="font-medium">{promotion.name}</TableCell>
                          <TableCell>{promotion.size}</TableCell>
                          <TableCell>{promotion.prestige}</TableCell>
                          <TableCell>{rosterCounts.get(promotion.name) ?? 0}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>MVP progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span>Companies import</span>
                      <span>{companiesRaw.length > 0 ? "100%" : "0%"}</span>
                    </div>
                    <Progress value={companiesRaw.length > 0 ? 100 : 0} />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span>Workers import</span>
                      <span>{workersRaw.length > 0 ? "100%" : "0%"}</span>
                    </div>
                    <Progress value={workersRaw.length > 0 ? 100 : 0} />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span>Contracts import</span>
                      <span>{contractsRaw.length > 0 ? "100%" : "0%"}</span>
                    </div>
                    <Progress value={contractsRaw.length > 0 ? 100 : 0} />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span>Shows / Matches / Titles</span>
                      <span>Pending</span>
                    </div>
                    <Progress value={15} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="promotions" className="space-y-6">
            <SectionTitle
              title="Promotions"
              description="Real data imported from Companies.csv."
            />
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
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Prestige</span>
                      <span>{promotion.prestige}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ranking</span>
                      <span>{promotion.ranking}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Momentum</span>
                      <span>{promotion.momentum}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Based In</span>
                      <span>{promotion.basedIn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Money</span>
                      <span>{promotion.money}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Roster Size</span>
                      <span>{rosterCounts.get(promotion.name) ?? 0}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="workers" className="space-y-6">
            <SectionTitle
              title="Workers"
              description="Real data from Workers.csv combined with Contracts.csv."
            />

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
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Role</p>
                          <p className="font-medium">{selectedWorker.role}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Alignment</p>
                          <p className="font-medium">{selectedWorker.alignment}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Gimmick</p>
                          <p className="font-medium">{selectedWorker.gimmick}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Popularity</p>
                          <p className="font-medium">{selectedWorker.popularity}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Attribute Avg</p>
                          <p className="font-medium">{selectedWorker.attributesAverage}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Nationality</p>
                          <p className="font-medium">{selectedWorker.nationality}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Based In</p>
                          <p className="font-medium">{selectedWorker.basedIn}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Style</p>
                          <p className="font-medium">{selectedWorker.style}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Perception</p>
                          <p className="font-medium">{selectedWorker.perception}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Intended Role</p>
                          <p className="font-medium">{selectedWorker.intendedRole}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Written Contract</p>
                          <p className="font-medium">{selectedWorker.writtenContract}</p>
                        </div>
                        <div className="rounded-xl border p-3">
                          <p className="text-muted-foreground">Exclusive</p>
                          <p className="font-medium">{selectedWorker.exclusiveContract}</p>
                        </div>
                      </div>

                      <div className="rounded-2xl border p-4">
                        <p className="mb-2 text-sm font-medium">Active Areas</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedWorker.activityAreas.length > 0 ? (
                            selectedWorker.activityAreas.map((area) => (
                              <Badge key={area} variant="secondary">
                                {area}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">No active areas found.</span>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Import Workers and select a worker to view details.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {selectedWorker ? (
              <div className="grid gap-6 xl:grid-cols-2">
                <Card className="rounded-2xl">
                  <CardHeader>
                    <CardTitle>Detailed attributes</CardTitle>
                  </CardHeader>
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
                  <CardHeader>
                    <CardTitle>Regional popularity</CardTitle>
                  </CardHeader>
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
            ) : null}
          </TabsContent>

          <TabsContent value="shows" className="space-y-6">
            <SectionTitle
              title="Shows"
              description="This tab will be powered by Previous_Shows.csv next."
            />
            <Card className="rounded-2xl">
              <CardContent className="p-6 text-sm text-muted-foreground">
                Previous Shows import is the next layer to connect.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="matches" className="space-y-6">
            <SectionTitle
              title="Matches"
              description="This tab will be powered by Match_Histories.csv and Match_Histories_Wrestlers.csv."
            />
            <Card className="rounded-2xl">
              <CardContent className="p-6 text-sm text-muted-foreground">
                Match history import is pending.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="titles" className="space-y-6">
            <SectionTitle
              title="Titles"
              description="This tab will be powered by Title_Belts.csv and Title_Histories.csv."
            />
            <Card className="rounded-2xl">
              <CardContent className="p-6 text-sm text-muted-foreground">
                Title import is pending.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roadmap" className="space-y-6">
            <SectionTitle
              title="Recommended roadmap"
              description="The right order to turn this into a full TEW IX helper."
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BookOpen className="h-4 w-4" /> 1. Promotions core
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Companies import is already live and feeding the Promotions tab.
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="h-4 w-4" /> 2. Workers core
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Workers + Contracts import is already live, including role,
                  alignment, attributes, activity areas, and regional popularity.
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="h-4 w-4" /> 3. Shows
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Next step: Previous_Shows.csv for attendance, venue, and show ratings.
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Target className="h-4 w-4" /> 4. Match history
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Then add Match_Histories.csv + Match_Histories_Wrestlers.csv for
                  worker histories, win/loss, and segment tracking.
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="h-4 w-4" /> 5. Titles
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  After that, Title_Belts.csv + Title_Histories.csv for champions and reigns.
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Building2 className="h-4 w-4" /> 6. Full tracker
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Final stage: dashboards, rivalries, booking analytics, and save progression.
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}