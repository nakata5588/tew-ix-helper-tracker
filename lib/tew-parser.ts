import Papa, { ParseResult } from "papaparse";

export type CompanyRow = Record<string, string>;
export type WorkerRow = Record<string, string>;
export type ContractRow = Record<string, string>;

export type PromotionView = {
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

export type WorkerView = {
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

export function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function isYes(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.toString().trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
}

export function formatLabel(value: string): string {
  return value.replaceAll("_", " ");
}

export function parseCsvFile<T extends Record<string, string>>(file: File): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<T>) => resolve(results.data ?? []),
      error: (error: Error) => reject(error),
    });
  });
}

export function getWorkerRole(worker: WorkerRow): string {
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

export function getAlignment(contract?: ContractRow): string {
  if (!contract) return "Unknown";
  if (isYes(contract.Babyface)) return "Face";
  if (contract.Babyface === "0") return "Heel";
  return "Unknown";
}

export function getActivityAreas(worker: WorkerRow): string[] {
  return activityColumns.filter((area) => isYes(worker[area])).map(formatLabel);
}

export function getPopularityRegions(worker: WorkerRow) {
  return popularityColumns.map((region) => ({
    region: formatLabel(region),
    value: toNumber(worker[region]),
  }));
}

export function getAveragePopularity(worker: WorkerRow): number {
  const values = popularityColumns
    .map((region) => toNumber(worker[region]))
    .filter((value) => value > 0);

  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function getAttributes(worker: WorkerRow) {
  return attributeColumns.map((name) => ({
    name: formatLabel(name),
    value: toNumber(worker[name]),
  }));
}

export function getAttributesAverage(worker: WorkerRow): number {
  const values = attributeColumns
    .map((name) => toNumber(worker[name]))
    .filter((value) => value > 0);

  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function mapPromotions(companiesRaw: CompanyRow[]): PromotionView[] {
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
}

export function mapWorkers(workersRaw: WorkerRow[], contractsRaw: ContractRow[]): WorkerView[] {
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
}