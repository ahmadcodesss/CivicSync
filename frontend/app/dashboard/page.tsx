"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { api } from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";

type Report = {
  id: number;
  title: string;
  category_id: number;
  status: string;
  created_at: string;
};

type Category = { id: number; name: string };

function DashboardContent() {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [r, c] = await Promise.all([
          api.get("/reports/mine"),
          api.get("/categories/"),
        ]);
        const sorted = [...r.data].sort(
          (a: Report, b: Report) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setReports(sorted);
        setCategories(
          Object.fromEntries(c.data.map((x: Category) => [x.id, x.name]))
        );
      } catch {
        setError("Could not load your reports. Try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#15181B]">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[28px] font-bold tracking-tight">My reports</h1>
          <Link
            href="/reports/new"
            className="px-4 py-2.5 bg-[#D9900F] text-[#241A05] rounded-lg text-[14px] font-semibold hover:brightness-95 transition"
          >
            Report an issue
          </Link>
        </div>

        {loading && <p className="text-[#6B675F]">Loading your reports…</p>}

        {error && (
          <p className="text-[14px] text-[#B3261E]" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && reports.length === 0 && (
          <div className="bg-white border border-[#E4E0D8] rounded-lg px-6 py-12 text-center">
            <p className="font-semibold mb-1">You haven&apos;t reported anything yet</p>
            <p className="text-[14px] text-[#6B675F] mb-5">
              Spotted a problem in your area? Report it and track what happens next.
            </p>
            <Link
              href="/reports/new"
              className="inline-block px-4 py-2.5 bg-[#D9900F] text-[#241A05] rounded-lg text-[14px] font-semibold hover:brightness-95 transition"
            >
              Report an issue
            </Link>
          </div>
        )}

        {reports.length > 0 && (
          <ul className="bg-white border border-[#E4E0D8] rounded-lg divide-y divide-[#E4E0D8]">
            {reports.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/reports/${r.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#FAF8F3] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{r.title}</p>
                    <p className="text-[13px] text-[#6B675F] mt-0.5">
                      {categories[r.category_id] ?? "Uncategorized"} ·{" "}
                      {format(new Date(r.created_at), "d MMM yyyy")}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute allowedRole="citizen">
      <DashboardContent />
    </ProtectedRoute>
  );
}