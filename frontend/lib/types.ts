export type Category = { id: number; name: string };

export type Area = { id: number; name: string; city: string };

export type Severity = "low" | "medium" | "high";

export type Report = {
  id: number;
  title: string;
  description: string;
  category_id: number;
  area_id: number;
  severity: Severity;
  address: string | null;
  status: string;
  reporter_id: number;
  organization_id: number | null;
  created_at: string;
  updated_at: string;
};

export type HistoryEntry = {
  id: number;
  report_id: number;
  status: string;
  note: string | null;
  changed_by_id: number;
  timestamp: string;
};

export type CoverageItem = {
  id: number;
  category_id: number;
  area_id: number;
};

export type OrgMe = {
  id: number;
  organization_name: string;
  org_type: string | null;
  description: string | null;
  coverage: CoverageItem[];
  report_counts: Record<string, number>;
};

export function errorMessage(err: unknown, fallback: string): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response
    ?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}