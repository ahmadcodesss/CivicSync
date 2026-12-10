"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { Area, Category, OrgMe, errorMessage } from "@/lib/types";

export default function CoverageManager({
  categories,
  areas,
  me,
  onChange,
}: {
  categories: Category[];
  areas: Area[];
  me: OrgMe;
  onChange: (me: OrgMe) => void;
}) {
  const [selCats, setSelCats] = useState<number[]>([]);
  const [selAreas, setSelAreas] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const categoryName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const areaName = Object.fromEntries(areas.map((a) => [a.id, a.name]));

  // current coverage grouped by category
  const grouped: Record<number, number[]> = {};
  for (const item of me.coverage) {
    (grouped[item.category_id] ??= []).push(item.area_id);
  }

  function toggle(list: number[], id: number, set: (v: number[]) => void) {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  async function submit(path: string, done: string) {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const res = await api.post(path, { category_ids: selCats, area_ids: selAreas });
      onChange(res.data);
      setSelCats([]);
      setSelAreas([]);
      setMessage(done);
    } catch (err) {
      setError(errorMessage(err, "Could not update coverage."));
    } finally {
      setBusy(false);
    }
  }

  const canSubmit = selCats.length > 0 && selAreas.length > 0 && !busy;

  return (
    <section className="bg-white border border-[#E4E0D8] rounded-lg px-5 py-5">
      <h2 className="text-[18px] font-bold tracking-tight mb-1">What you cover</h2>
      <p className="text-[13.5px] text-[#6B675F] mb-4">
        Reports in these categories and areas are assigned to you automatically.
      </p>

      {Object.keys(grouped).length === 0 ? (
        <p className="text-[14px] text-[#8A5A00] bg-[#FCE8C3] rounded-lg px-4 py-3 mb-5">
          You don&apos;t cover anything yet. Pick categories and areas below so reports can be assigned to you.
        </p>
      ) : (
        <ul className="mb-5 space-y-1.5 text-[14px]">
          {Object.entries(grouped).map(([catId, areaIds]) => (
            <li key={catId}>
              <span className="font-semibold">{categoryName[Number(catId)] ?? "Category"}:</span>{" "}
              {areaIds.map((id) => areaName[id] ?? "Area").join(", ")}
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <fieldset>
          <legend className="text-[13.5px] font-semibold mb-2">Categories</legend>
          <div className="space-y-1.5">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-[14px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selCats.includes(c.id)}
                  onChange={() => toggle(selCats, c.id, setSelCats)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-[13.5px] font-semibold mb-2">Areas</legend>
          <div className="space-y-1.5">
            {areas.map((a) => (
              <label key={a.id} className="flex items-center gap-2 text-[14px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selAreas.includes(a.id)}
                  onChange={() => toggle(selAreas, a.id, setSelAreas)}
                />
                {a.name}, {a.city}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="text-[12.5px] text-[#6B675F] mt-4">
        Every chosen category is combined with every chosen area.
      </p>

      <div className="flex gap-3 mt-3">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() =>
            submit("/organizations/me/coverage", "Coverage added. Waiting reports there were assigned to you.")
          }
          className="px-4 py-2.5 bg-[#0F5C56] text-white rounded-lg text-[14px] font-semibold hover:bg-[#0C4A45] disabled:opacity-50 transition-colors"
        >
          Add coverage
        </button>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() =>
            submit("/organizations/me/coverage/remove", "Coverage removed. Reports already assigned to you stay with you.")
          }
          className="px-4 py-2.5 bg-white border border-[#E4E0D8] text-[#15181B] rounded-lg text-[14px] font-semibold hover:bg-[#F4F1EA] disabled:opacity-50 transition-colors"
        >
          Remove coverage
        </button>
      </div>

      {message && <p className="text-[13.5px] text-[#1B7A43] mt-3">{message}</p>}
      {error && (
        <p className="text-[13.5px] text-[#B3261E] mt-3" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}