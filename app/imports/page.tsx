"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTewData } from "@/lib/tew-data";
import { parseCsvFile, CompanyRow, WorkerRow, ContractRow } from "@/lib/tew-parser";
import { CheckCircle2, FileSpreadsheet, Upload } from "lucide-react";
import { useRef } from "react";

export default function ImportsPage() {
  const companiesInputRef = useRef<HTMLInputElement | null>(null);
  const workersInputRef = useRef<HTMLInputElement | null>(null);
  const contractsInputRef = useRef<HTMLInputElement | null>(null);

  const {
    companiesRaw,
    workersRaw,
    contractsRaw,
    companiesFileName,
    workersFileName,
    contractsFileName,
    setCompaniesRaw,
    setWorkersRaw,
    setContractsRaw,
    setCompaniesFileName,
    setWorkersFileName,
    setContractsFileName,
  } = useTewData();

  async function importCompanies(file: File) {
    const data = await parseCsvFile<CompanyRow>(file);
    setCompaniesRaw(data);
    setCompaniesFileName(file.name);
  }

  async function importWorkers(file: File) {
    const data = await parseCsvFile<WorkerRow>(file);
    setWorkersRaw(data);
    setWorkersFileName(file.name);
  }

  async function importContracts(file: File) {
    const data = await parseCsvFile<ContractRow>(file);
    setContractsRaw(data);
    setContractsFileName(file.name);
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        <AppSidebar />
        <main className="space-y-6">
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <h1 className="text-3xl font-semibold tracking-tight">Imports</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Import each TEW IX CSV separately.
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

          <input
            ref={companiesInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importCompanies(file);
            }}
          />
          <input
            ref={workersInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importWorkers(file);
            }}
          />
          <input
            ref={contractsInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importContracts(file);
            }}
          />

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="rounded-2xl">
              <CardHeader><CardTitle>Companies</CardTitle></CardHeader>
              <CardContent className="flex items-start gap-3 text-sm">
                {companiesRaw.length > 0 ? <CheckCircle2 className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                <div>
                  <p>{companiesFileName || "Not imported yet"}</p>
                  <p className="text-muted-foreground">{companiesRaw.length} rows</p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader><CardTitle>Workers</CardTitle></CardHeader>
              <CardContent className="flex items-start gap-3 text-sm">
                {workersRaw.length > 0 ? <CheckCircle2 className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                <div>
                  <p>{workersFileName || "Not imported yet"}</p>
                  <p className="text-muted-foreground">{workersRaw.length} rows</p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader><CardTitle>Contracts</CardTitle></CardHeader>
              <CardContent className="flex items-start gap-3 text-sm">
                {contractsRaw.length > 0 ? <CheckCircle2 className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                <div>
                  <p>{contractsFileName || "Not imported yet"}</p>
                  <p className="text-muted-foreground">{contractsRaw.length} rows</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}