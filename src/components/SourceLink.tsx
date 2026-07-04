import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { checkSourceHealth } from "@/lib/sourceHealth.functions";
import type { NewsSourceId } from "@/config/newsSources";

/**
 * Renders an external source link with lightweight availability validation.
 * If the source failed the last reachability probe, we degrade to a
 * non-clickable "source unavailable" pill so users never hit a dead link.
 */
export function SourceLink({
  sourceId,
  url,
  label,
  className,
  children,
}: {
  sourceId?: NewsSourceId;
  url: string;
  label: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const health = useQuery({
    queryKey: ["source-health"],
    queryFn: () => checkSourceHealth(),
    staleTime: 10 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const reachable = sourceId ? health.data?.health?.[sourceId] : undefined;
  const unavailable = reachable === false;

  if (unavailable) {
    return (
      <span
        className={
          "inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/5 px-2 py-0.5 text-[11px] font-medium text-destructive " +
          (className ?? "")
        }
        title="This source didn't respond on our last check. Try again later."
        aria-label={`${label} — source currently unavailable`}
      >
        <AlertCircle className="h-3 w-3" aria-hidden />
        {label} · source unavailable
      </span>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={className}
      aria-label={`${label} (opens in new tab)`}
    >
      {children ?? label}
    </a>
  );
}
