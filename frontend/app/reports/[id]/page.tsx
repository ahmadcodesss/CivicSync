"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { Area, Category, HistoryEntry, Report, errorMessage } from "@/lib/types";
import { useAuthStore } from "@/store/authStore";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";

function ReportDetailContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const user = useAuthStore((s) => s.user);

  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [categories, setCategories] = useState<Record<number, string>>({});
  const [areas, setAreas] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [r, h, c, a] = await Promise.all([
          api.get(`/reports/${id}`),
          api.get(`/reports/${id}/history`),
          api.get("/categories/"),
          api.get("/areas/"),
        ]);
        setReport(r.data);
        setHistory(h.data);
        setCategories(Object.fromEntries(c.data.map((x: Category) => [x.id, x.name])));
        setAreas(Object.fromEntries(a.data.map((x: Area) => [x.id, `${x.name}, ${x.city}`])));
      } catch (err) {
        setError(errorMessage(err, "Could not load this report."));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const backHref = user?.role === "organization" ? "/org" : "/dashboard";
  const backLabel = user?.role === "organization" ? "← Dashboard" : "← My reports";

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#15181B]">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-6 py-10">
        <Link href={backHref} className="text-[13.5px] text-[#0F5C56] font-semibold hover:underline">
          {backLabel}
        </Link>

        {loading && <p className="text-[#6B675F] mt-6">Loading…</p>}

        {error && (
          <p className="text-[14px] text-[#B3261E] mt-6" role="alert">
            {error}
          </p>
        )}

        {report && (
          <>
            <div className="flex items-start justify-between gap-4 mt-4 mb-2">
              <h1 className="text-[28px] font-bold tracking-tight">{report.title}</h1>
              <StatusBadge status={report.status} />
            </div>
            <p className="text-[13.5px] text-[#6B675F] mb-6">
              {categories[report.category_id] ?? "Uncategorized"} ·{" "}
              {areas[report.area_id] ?? "Unknown area"} · Reported{" "}
              {format(new Date(report.created_at), "d MMM yyyy, h:mm a")}
            </p>

            {report.status === "waiting_for_org" && (
              <div className="bg-white border border-[#E4E0D8] rounded-lg px-5 py-4 mb-6 text-[14px] text-[#3F5266]">
                No organization covers this category in this area yet. It will be assigned
                automatically as soon as one does.
              </div>
            )}

            <section className="bg-white border border-[#E4E0D8] rounded-lg px-5 py-5 mb-6">
              <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#6B675F] mb-2">
                Description
              </h2>
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{report.description}</p>

              <dl className="grid grid-cols-2 gap-4 mt-5 text-[14px]">
                <div>
                  <dt className="text-[#6B675F]">Severity</dt>
                  <dd className="font-semibold capitalize">{report.severity}</dd>
                </div>
                {report.address && (
                  <div>
                    <dt className="text-[#6B675F]">Street or landmark</dt>
                    <dd className="font-semibold">{report.address}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section>
              <h2 className="text-[18px] font-bold tracking-tight mb-3">Timeline</h2>
              {history.length === 0 ? (
                <p className="text-[14px] text-[#6B675F]">
                  No updates from the organization yet.
                </p>
              ) : (
                <ul className="bg-white border border-[#E4E0D8] rounded-lg divide-y divide-[#E4E0D8]">
                  {history.map((h) => (
                    <li key={h.id} className="px-5 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <StatusBadge status={h.status} />
                        <span className="text-[12.5px] text-[#6B675F]">
                          {format(new Date(h.timestamp), "d MMM yyyy, h:mm a")}
                        </span>
                      </div>
                      {h.note && <p className="text-[14px] mt-2">{h.note}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function ReportDetailPage() {
  return (
    <ProtectedRoute>
      <ReportDetailContent />
    </ProtectedRoute>
  );
}