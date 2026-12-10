"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { Area, Category, OrgMe, Report, errorMessage } from "@/lib/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import CoverageManager from "@/components/CoverageManager";

const STATUSES = [
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
];
const FILTERS = [{ value: "all", label: "All" }, ...STATUSES];

function OrgContent() {
  const [me, setMe] = useState<OrgMe | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadReports = useCallback(async (f: string) => {
    const res = await api.get("/reports/", {
      params: f === "all" ? {} : { status: f },
    });
    setReports(res.data);
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const [m, c, a] = await Promise.all([
          api.get("/organizations/me"),
          api.get("/categories/"),
          api.get("/areas/"),
        ]);
        setMe(m.data);
        setCategories(c.data);
        setAreas(a.data);
      } catch (err) {
        setError(errorMessage(err, "Could not load your dashboard."));
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  useEffect(() => {
    loadReports(filter).catch((err) =>
      setError(errorMessage(err, "Could not load reports."))
    );
  }, [filter, loadReports]);

  async function changeStatus(id: number, status: string) {
    setError("");
    setUpdatingId(id);
    try {
      await api.patch(`/reports/${id}/status`, { status });
      const [m] = await Promise.all([api.get("/organizations/me"), loadReports(filter)]);
      setMe(m.data);
    } catch (err) {
      setError(errorMessage(err, "Could not update the status."));
    } finally {
      setUpdatingId(null);
    }
  }

  function handleCoverageChange(updated: OrgMe) {
    setMe(updated);
    loadReports(filter).catch(() => {});
  }

  const categoryName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const areaName = Object.fromEntries(areas.map((a) => [a.id, a.name]));

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#15181B]">
      <AppHeader />
      <main className="max-w-4xl mx-auto px-6 py-10">
        {loading && <p className="text-[#6B675F]">Loading…</p>}

        {me && (
          <>
            <h1 className="text-[28px] font-bold tracking-tight">{me.organization_name}</h1>
            <p className="text-[14.5px] text-[#6B675F] mb-6">Reports assigned to your organization</p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {STATUSES.map((s) => (
                <div key={s.value} className="bg-white border border-[#E4E0D8] rounded-lg px-5 py-4">
                  <div className="text-[26px] font-bold">{me.report_counts[s.value] ?? 0}</div>
                  <div className="text-[13px] text-[#6B675F]">{s.label}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {error && (
          <p className="text-[13.5px] text-[#B3261E] mb-4" role="alert">
            {error}
          </p>
        )}

        {me && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold border transition-colors ${
                    filter === f.value
                      ? "bg-[#0F5C56] text-white border-[#0F5C56]"
                      : "bg-white text-[#15181B] border-[#E4E0D8] hover:bg-[#E9E5DA]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {reports.length === 0 ? (
              <p className="text-[14.5px] text-[#6B675F] bg-white border border-[#E4E0D8] rounded-lg px-5 py-6 mb-8">
                No reports here yet. Reports appear once you cover a category and area below.
              </p>
            ) : (
              <ul className="space-y-3 mb-8">
                {reports.map((r) => (
                  <li key={r.id} className="bg-white border border-[#E4E0D8] rounded-lg px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/reports/${r.id}`}
                          className="text-[16px] font-semibold hover:underline"
                        >
                          {r.title}
                        </Link>
                        <p className="text-[13px] text-[#6B675F] mt-0.5">
                          {categoryName[r.category_id] ?? "Uncategorized"} ·{" "}
                          {areaName[r.area_id] ?? "Unknown area"} ·{" "}
                          <span className="capitalize">{r.severity}</span> ·{" "}
                          {format(new Date(r.created_at), "d MMM yyyy")}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                      {STATUSES.filter((s) => s.value !== r.status).map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          disabled={updatingId === r.id}
                          onClick={() => changeStatus(r.id, s.value)}
                          className="px-3 py-1.5 rounded-lg border border-[#E4E0D8] text-[13px] font-semibold hover:bg-[#F4F1EA] disabled:opacity-50 transition-colors"
                        >
                          Mark as {s.label.toLowerCase()}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <CoverageManager
              categories={categories}
              areas={areas}
              me={me}
              onChange={handleCoverageChange}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default function OrgPage() {
  return (
    <ProtectedRoute allowedRole="organization">
      <OrgContent />
    </ProtectedRoute>
  );
}