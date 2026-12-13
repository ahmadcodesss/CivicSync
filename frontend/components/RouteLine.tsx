import { Fragment } from "react";

const STOPS = ["Reported", "Assigned", "In progress", "Resolved"];

const INDEX: Record<string, number> = {
  waiting_for_org: 0,
  assigned: 1,
  in_progress: 2,
  resolved: 3,
};

export const STATUS_LABEL: Record<string, string> = {
  waiting_for_org: "Waiting for a team",
  assigned: "Assigned",
  in_progress: "In progress",
  resolved: "Resolved",
};

export default function RouteLine({
  status,
  color,
  size = "lg",
}: {
  status: string;
  color: string;
  size?: "sm" | "lg";
}) {
  const current = INDEX[status] ?? 0;
  const large = size === "lg";
  const stop = large ? 22 : 12;
  const bar = large ? 4 : 3;

  return (
    <div
      role="img"
      aria-label={`Progress: ${STOPS[current]}, step ${current + 1} of ${STOPS.length}`}
    >
      <div className="flex items-center">
        {STOPS.map((label, i) => (
          <Fragment key={label}>
            <span
              className="shrink-0 rounded-full transition-colors duration-300"
              style={{
                width: stop,
                height: stop,
                border: `3px solid ${i <= current ? color : "var(--line)"}`,
                background: i < current ? color : "var(--paper)",
                boxShadow:
                  i === current
                    ? `0 0 0 4px color-mix(in srgb, ${color} 25%, transparent)`
                    : undefined,
              }}
            />
            {i < STOPS.length - 1 && (
              <span
                className="flex-1 transition-colors duration-300"
                style={{
                  height: bar,
                  background: i < current ? color : "var(--line)",
                }}
              />
            )}
          </Fragment>
        ))}
      </div>

      {large && (
        <div className="relative h-5 mt-3 text-[12.5px] sm:text-[13.5px]">
          {STOPS.map((label, i) => {
            const isCurrent = i === current;
            const position: React.CSSProperties =
              i === 0
                ? { left: 0 }
                : i === STOPS.length - 1
                  ? { right: 0 }
                  : {
                      left: `calc(${i} * (100% - ${stop}px) / ${STOPS.length - 1} + ${stop / 2}px)`,
                      transform: "translateX(-50%)",
                    };
            return (
              <span
                key={label}
                className={`absolute whitespace-nowrap ${
                  isCurrent ? "font-bold text-navy" : "text-slate"
                }`}
                style={position}
              >
                {label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}