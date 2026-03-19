"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  CompanyRow,
  ContractRow,
  WorkerRow,
  mapPromotions,
  mapWorkers,
  PromotionView,
  WorkerView,
} from "./tew-parser";

type TewDataContextType = {
  companiesRaw: CompanyRow[];
  workersRaw: WorkerRow[];
  contractsRaw: ContractRow[];
  promotions: PromotionView[];
  workers: WorkerView[];
  companiesFileName: string;
  workersFileName: string;
  contractsFileName: string;
  setCompaniesRaw: React.Dispatch<React.SetStateAction<CompanyRow[]>>;
  setWorkersRaw: React.Dispatch<React.SetStateAction<WorkerRow[]>>;
  setContractsRaw: React.Dispatch<React.SetStateAction<ContractRow[]>>;
  setCompaniesFileName: React.Dispatch<React.SetStateAction<string>>;
  setWorkersFileName: React.Dispatch<React.SetStateAction<string>>;
  setContractsFileName: React.Dispatch<React.SetStateAction<string>>;
};

const TewDataContext = createContext<TewDataContextType | null>(null);

export function TewDataProvider({ children }: { children: React.ReactNode }) {
  const [companiesRaw, setCompaniesRaw] = useState<CompanyRow[]>([]);
  const [workersRaw, setWorkersRaw] = useState<WorkerRow[]>([]);
  const [contractsRaw, setContractsRaw] = useState<ContractRow[]>([]);

  const [companiesFileName, setCompaniesFileName] = useState("");
  const [workersFileName, setWorkersFileName] = useState("");
  const [contractsFileName, setContractsFileName] = useState("");

  const promotions = useMemo(() => mapPromotions(companiesRaw), [companiesRaw]);
  const workers = useMemo(() => mapWorkers(workersRaw, contractsRaw), [workersRaw, contractsRaw]);

  const value: TewDataContextType = {
    companiesRaw,
    workersRaw,
    contractsRaw,
    promotions,
    workers,
    companiesFileName,
    workersFileName,
    contractsFileName,
    setCompaniesRaw,
    setWorkersRaw,
    setContractsRaw,
    setCompaniesFileName,
    setWorkersFileName,
    setContractsFileName,
  };

  return <TewDataContext.Provider value={value}>{children}</TewDataContext.Provider>;
}

export function useTewData() {
  const context = useContext(TewDataContext);
  if (!context) {
    throw new Error("useTewData must be used inside TewDataProvider");
  }
  return context;
}