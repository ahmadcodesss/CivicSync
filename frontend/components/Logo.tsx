export default function Logo({ light = false }: { light?: boolean }) {
  const ink = light ? "#ffffff" : "#1b2a41";
  const fill = light ? "#1b2a41" : "#ffffff";
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="34" height="14" viewBox="0 0 34 14" aria-hidden="true">
        <line x1="5" y1="7" x2="29" y2="7" stroke={ink} strokeWidth="3" />
        <circle cx="5" cy="7" r="4" fill={fill} stroke={ink} strokeWidth="3" />
        <circle cx="29" cy="7" r="4" fill={ink} stroke={ink} strokeWidth="3" />
      </svg>
      <span className="font-extrabold text-[19px] tracking-tight" style={{ color: ink }}>
        CivicSync
      </span>
    </span>
  );
}