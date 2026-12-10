"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Area, Category, Severity, errorMessage } from "@/lib/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppHeader from "@/components/AppHeader";

const inputClass =
  "w-full px-4 py-3 bg-white border border-[#E4E0D8] rounded-lg text-[15px] outline-none focus:border-[#0F5C56] focus:ring-2 focus:ring-[#0F5C56]/15 transition-colors";

function NewReportContent() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [areaId, setAreaId] = useState("");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdId, setCreatedId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [c, a] = await Promise.all([
          api.get("/categories/"),
          api.get("/areas/"),
        ]);
        setCategories(c.data);
        setAreas(a.data);
      } catch {
        setError("Could not load categories and areas. Refresh and try again.");
      } finally {
        setLoadingOptions(false);
      }
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/reports/", {
        title: title.trim(),
        description: description.trim(),
        category_id: Number(categoryId),
        area_id: Number(areaId),
        severity,
        address: address.trim() || null,
      });
      const id: number = res.data.id;

      if (file) {
        try {
          const form = new FormData();
          form.append("file", file);
          await api.post(`/reports/${id}/media`, form);
        } catch (err) {
          setCreatedId(id);
          setError(
            `Your report was submitted, but the file could not be uploaded. ${errorMessage(err, "")}`.trim()
          );
          setSubmitting(false);
          return;
        }
      }

      router.push(`/reports/${id}`);
    } catch (err) {
      setError(errorMessage(err, "Could not submit your report. Check the details and try again."));
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#15181B]">
      <AppHeader />
      <main className="max-w-xl mx-auto px-6 py-10">
        <Link href="/dashboard" className="text-[13.5px] text-[#0F5C56] font-semibold hover:underline">
          ← My reports
        </Link>
        <h1 className="text-[28px] font-bold tracking-tight mt-3 mb-2">Report an issue</h1>
        <p className="text-[14.5px] text-[#6B675F] mb-8">
          Pick the category and your area. The report goes to the responsible organization automatically.
        </p>

        {loadingOptions ? (
          <p className="text-[#6B675F]">Loading…</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-[13.5px] font-semibold mb-1.5">
                Title
              </label>
              <input
                id="title"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Streetlight not working"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-[13.5px] font-semibold mb-1.5">
                  Category
                </label>
                <select
                  id="category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="area" className="block text-[13.5px] font-semibold mb-1.5">
                  Area
                </label>
                <select
                  id="area"
                  required
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Choose your area
                  </option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}, {a.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="severity" className="block text-[13.5px] font-semibold mb-1.5">
                How serious is it?
              </label>
              <select
                id="severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className={inputClass}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="address" className="block text-[13.5px] font-semibold mb-1.5">
                Street or landmark <span className="font-normal text-[#6B675F]">(optional)</span>
              </label>
              <input
                id="address"
                maxLength={255}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near the main market, Block C"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-[13.5px] font-semibold mb-1.5">
                Describe the problem
              </label>
              <textarea
                id="description"
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is wrong, and since when?"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="file" className="block text-[13.5px] font-semibold mb-1.5">
                Photo or video <span className="font-normal text-[#6B675F]">(optional)</span>
              </label>
              <input
                id="file"
                type="file"
                accept="image/*,video/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-[14px] text-[#6B675F] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#E9E5DA] file:text-[#15181B] file:font-semibold hover:file:bg-[#E0DBCE]"
              />
            </div>

            {error && (
              <p className="text-[13.5px] text-[#B3261E]" role="alert">
                {error}
              </p>
            )}

            {createdId !== null && (
              <Link
                href={`/reports/${createdId}`}
                className="inline-block text-[13.5px] font-semibold text-[#0F5C56] hover:underline"
              >
                View your report →
              </Link>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#0F5C56] text-white rounded-lg text-[15px] font-semibold hover:bg-[#0C4A45] disabled:opacity-60 transition-colors"
            >
              {submitting ? "Submitting…" : "Submit report"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

export default function NewReportPage() {
  return (
    <ProtectedRoute allowedRole="citizen">
      <NewReportContent />
    </ProtectedRoute>
  );
}