import { useEffect, useState } from "react";

function relative(from: Date, now: Date) {
  const s = Math.max(0, Math.floor((now.getTime() - from.getTime()) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function LiveBadge({
  updatedAt,
  isFetching,
  onRefresh,
  label = "Live",
}: {
  updatedAt: Date | string | null;
  isFetching?: boolean;
  onRefresh?: () => void;
  label?: string;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const at = updatedAt ? (typeof updatedAt === "string" ? new Date(updatedAt) : updatedAt) : null;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-india-green/30 bg-india-green-soft/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-india-green">
      <span className="relative flex h-1.5 w-1.5">
        <span className={`absolute inline-flex h-full w-full rounded-full bg-india-green opacity-75 ${isFetching ? "animate-ping" : "motion-safe:animate-pulse"}`} />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-india-green" />
      </span>
      <span>{label}</span>
      {at && (
        <span className="font-medium normal-case tracking-normal text-india-green/80">
          · Updated {relative(at, now)}
        </span>
      )}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className="ml-1 rounded-full bg-india-green/10 px-2 py-0.5 text-[10px] font-semibold tracking-normal text-india-green transition-colors hover:bg-india-green/20 disabled:opacity-60"
          aria-label="Refresh now"
        >
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      )}
    </div>
  );
}
