const styles: Record<string, string> = {
  submitted: "bg-[#E3E8EE] text-[#3F5266]",
  received: "bg-[#FCE8C3] text-[#8A5A00]",
  under_review: "bg-[#F3C75E] text-[#4A3000]",
  resolved: "bg-[#D5ECDD] text-[#1B7A43]",
};

const labels: Record<string, string> = {
  submitted: "Submitted",
  received: "Received",
  under_review: "Under review",
  resolved: "Resolved",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-[12px] font-semibold ${
        styles[status] ?? "bg-[#E3E8EE] text-[#3F5266]"
      }`}
    >
      {labels[status] ?? status}
    </span>
  );
}