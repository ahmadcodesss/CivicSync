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
import CategoryMark, { categoryColor } from "@/components/CategoryMark";
import RouteLine, { STATUS_LABEL } from "@/components/RouteLine";

const STATUS_SENTENCE: Record<string, string> = {
  waiting_for_org:
    "No organization covers this category in this area yet. It will be assigned automatically as soon as one does.",
  assigned: "An organization has received this report and will start work.",
  in_progress: "The organization is working on this now.",
  resolved: "The organization marked this as fixed.",
};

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
        setError(errorMessage(err, "Could not load this report. Refresh to try again."));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const isOrg = user?.role === "organization";
  const categoryName = report ? categories[report.category_id] : undefined;
  const color = categoryColor(categoryName);

  return (
    <div className="min-h-screen bg-concrete text-navy">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <Link
          href={isOrg ? "/org" : "/dashboard"}
          className="text-[14px] font-semibold underline underline-offset-4 hover:no-underline"
        >
          {isOrg ? "Back to dashboard" : "Back to my reports"}
        </Link>

        {loading && <p className="text-slate mt-8">Loading report…</p>}

        {error && (
          <p className="text-[15px] font-semibold text-[#B3261E] mt-8" role="alert">
            {error}
          </p>
        )}

        {report && (
          <>
            <div className="mt-8">
              <CategoryMark name={categoryName} />
              <h1 className="font-serif text-[32px] sm:text-[38px] leading-[1.15] font-semibold mt-2">
                {report.title}
              </h1>
              <p className="text-slate mt-2 text-[15px]">
                {areas[report.area_id] ?? "Unknown area"}. Reported{" "}
                {format(new Date(report.created_at), "d MMM yyyy")}.
              </p>
            </div>

            <section className="bg-paper rounded-[4px] border border-line px-6 py-6 mt-8">
              <RouteLine status={report.status} color={color} />
              <p className="mt-6 text-[15px]">
                <span className="font-bold">{STATUS_LABEL[report.status] ?? report.status}.</span>{" "}
                <span className="text-slate">{STATUS_SENTENCE[report.status]}</span>
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-[20px] font-bold tracking-tight mb-3">What was reported</h2>
              <p className="font-serif text-[18px] leading-[1.65] max-w-[62ch] whitespace-pre-wrap">
                {report.description}
              </p>
              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-[15px] max-w-[62ch]">
                <div>
                  <dt className="text-slate">How serious</dt>
                  <dd className="font-semibold capitalize">{report.severity}</dd>
                </div>
                {report.address && (
                  <div>
                    <dt className="text-slate">Street or landmark</dt>
                    <dd className="font-semibold">{report.address}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="mt-10">
              <h2 className="text-[20px] font-bold tracking-tight mb-4">Updates</h2>
              {history.length === 0 ? (
                <p className="text-slate text-[15px]">
                  No updates yet. Each change the organization makes will appear here.
                </p>
              ) : (
                <ol className="border-l-4 ml-1.5" style={{ borderColor: color }}>
                  {history.map((h) => (
                    <li key={h.id} className="pl-6 pb-6 last:pb-0">
                      <p className="font-bold text-[16px]">
                        {STATUS_LABEL[h.status] ?? h.status}
                      </p>
                      <p className="text-slate text-[13.5px]">
                        {format(new Date(h.timestamp), "d MMM yyyy, h:mm a")}
                      </p>
                      {h.note && (
                        <p className="font-serif text-[16px] leading-relaxed mt-1.5 max-w-[62ch]">
                          {h.note}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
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