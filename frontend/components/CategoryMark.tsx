const CATEGORY_COLORS: Record<string, string> = {
  Electricity: "var(--electric)",
  Gas: "var(--gas)",
  Water: "var(--water)",
  Sewerage: "var(--sewer)",
  Garbage: "var(--garbage)",
};

export function categoryColor(name?: string): string {
  return (name && CATEGORY_COLORS[name]) || "var(--slate)";
}

export default function CategoryMark({ name }: { name?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-navy">
      <span
        aria-hidden="true"
        className="inline-block w-3 h-3 rounded-[2px]"
        style={{ background: categoryColor(name) }}
      />
      {name ?? "Uncategorized"}
    </span>
  );
}