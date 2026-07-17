import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useMotionPreset } from "@/hooks/useMotionPreset";
import { LiveBadge } from "@/components/LiveBadge";
import { fetchLiveNews } from "@/lib/liveNews.functions";
import { useLiveStream, type LiveStreamItem } from "@/hooks/useLiveStream";
import { NEWS_SOURCES, getSourceUrl, type NewsSourceId } from "@/config/newsSources";
import { checkSourceHealth } from "@/lib/sourceHealth.functions";
import { LIVE_NEWS_FRESHNESS_DAYS, type LiveFetchDebug } from "@/lib/liveNews.shared";

const liveNewsQueryOptions = queryOptions({
  queryKey: ["live-news"],
  queryFn: () => fetchLiveNews(),
  staleTime: 10_000,
});



export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "Trending Document News — ApplyWise" },
      { name: "description", content: "Latest updates on Aadhaar, PAN, passport, driving licence, ration cards and government scheme deadlines across India." },
      { property: "og:title", content: "Trending Document News — ApplyWise" },
      { property: "og:description", content: "Stay current with the latest changes to India's documents and schemes." },
      { property: "og:url", content: "/news" },
    ],
    links: [{ rel: "canonical", href: "/news" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(liveNewsQueryOptions),
  component: NewsPage,
});

type Tag = "Aadhaar" | "PAN" | "Passport" | "Scheme" | "Driving Licence" | "Ration" | "Tax" | "Pension";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  date: string;
  sourceId?: NewsSourceId;
  source: string;
  url: string;
  tag: Tag;
  hot?: boolean;
}

// Curated fallback list — source URLs come from src/config/newsSources.ts so
// dead links can be fixed in one place.
const src = (id: NewsSourceId) => ({ sourceId: id, source: NEWS_SOURCES[id].name, url: getSourceUrl(id) });

const NEWS: NewsItem[] = [
  { id: "1", title: "Free Aadhaar update deadline extended to 14 June 2026", summary: "UIDAI extends the free online demographic update window. Update your address and details on myAadhaar without paying the ₹50 fee.", date: "2026-05-29", tag: "Aadhaar", hot: true, ...src("uidai") },
  { id: "2", title: "PAN 2.0 rollout: QR-enabled cards now default", summary: "Income Tax Department's PAN 2.0 system issues new PAN cards with dynamic QR. Existing PANs remain valid; reprint is optional and free online.", date: "2026-05-22", tag: "PAN", hot: true, ...src("incomeTax") },
  { id: "3", title: "Tatkaal passport appointments now bookable 3 days in advance", summary: "Ministry of External Affairs widens the Tatkaal slot window from 1 to 3 working days, easing last-minute travel bookings.", date: "2026-05-18", tag: "Passport", ...src("passportSeva") },
  { id: "4", title: "PM-KISAN 17th installment credited to 9.5 crore farmers", summary: "₹2,000 instalment released via DBT. Beneficiaries with pending eKYC are urged to complete it on pmkisan.gov.in to avoid block in next cycle.", date: "2026-05-15", tag: "Scheme", hot: true, ...src("pmKisan") },
  { id: "5", title: "Driving Licence: Aadhaar-based contactless renewal live in 22 states", summary: "Parivahan rolls out fully online DL renewal — no RTO visit if biometric Aadhaar e-KYC succeeds and address is unchanged.", date: "2026-05-11", tag: "Driving Licence", ...src("parivahan") },
  { id: "6", title: "Ayushman Vay Vandana cards: 1.2 crore seniors enrolled", summary: "Universal ₹5L health cover for citizens 70+ crosses milestone. Apply at pmjay.gov.in or nearest CSC with Aadhaar only.", date: "2026-05-08", tag: "Scheme", ...src("pmjay") },
  { id: "7", title: "Ration card portability: One Nation One Ration covers all districts", summary: "Migrant workers can now lift their full PDS entitlement from any Fair Price Shop nationwide; biometric Aadhaar required at PoS.", date: "2026-05-03", tag: "Ration", ...src("nfsa") },
  { id: "8", title: "Income Tax: New Form 16 format mandates AIS reconciliation", summary: "Employers must issue revised Form 16 aligning with Annual Information Statement. Helps salaried taxpayers pre-fill ITRs accurately.", date: "2026-04-28", tag: "Tax", ...src("cbdt") },
  { id: "9", title: "NPS Vatsalya enrolment crosses 5 lakh accounts", summary: "Parents enrolling minors in National Pension Scheme reaches new milestone. Minimum ₹1,000/year; transfers to regular NPS at age 18.", date: "2026-04-24", tag: "Pension", ...src("nps") },
  { id: "10", title: "Scholarship portal NSP 2.0 opens for AY 2026-27", summary: "Pre-matric and post-matric applications now accept Digilocker documents directly. Deadline for fresh applications: 31 October.", date: "2026-04-20", tag: "Scheme", ...src("nsp") },
  { id: "11", title: "Aadhaar–Mobile linking: 10-fingerprint authentication phased in", summary: "UIDAI begins phased rollout of multi-finger fusion auth for high-trust transactions like bank account opening and SIM verification.", date: "2026-04-15", tag: "Aadhaar", ...src("uidai") },
  { id: "12", title: "PAN–Aadhaar linking final deadline: PAN inoperative without it", summary: "Unlinked PANs become inoperative — refunds withheld and TDS deducted at higher rates. Link instantly on incometax.gov.in for ₹1,000 fee.", date: "2026-04-10", tag: "PAN", ...src("incomeTax") },
];

const TAGS: ("All" | Tag)[] = ["All", "Aadhaar", "PAN", "Passport", "Scheme", "Driving Licence", "Ration", "Tax", "Pension"];

function NewsPage() {
  const [tag, setTag] = useState<(typeof TAGS)[number]>("All");
  const m = useMotionPreset();
  const queryClient = useQueryClient();

  const liveQuery = useQuery({
    queryKey: ["live-news"],
    queryFn: () => fetchLiveNews(),
    // Polling is a safety net; the SSE stream (below) is the primary channel.
    refetchInterval: 120_000,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });

  // Real-time push channel — merges new items into the query cache instantly.
  const { connected: streamConnected, lastEventAt } = useLiveStream({
    channel: "news",
    event: "news",
    onPayload: (payload) => {
      queryClient.setQueryData<{ items: LiveStreamItem[]; fetchedAt: string; freshAfter?: string; debug?: LiveFetchDebug } | undefined>(
        ["live-news"],
        (prev) => {
          const existing = prev?.items ?? [];
          if (payload.initial) {
            return { items: payload.items, fetchedAt: payload.fetchedAt, freshAfter: payload.freshAfter, debug: payload.debug };
          }
          const seenIds = new Set(existing.map((i) => i.id));
          const additions = payload.items.filter((i) => !seenIds.has(i.id));
          if (additions.length === 0) {
            return { items: existing, fetchedAt: payload.fetchedAt, freshAfter: payload.freshAfter, debug: payload.debug ?? prev?.debug };
          }
          const merged = [...additions, ...existing]
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .slice(0, 60);
          return { items: merged, fetchedAt: payload.fetchedAt, freshAfter: payload.freshAfter, debug: payload.debug ?? prev?.debug };
        },
      );
    },
  });



  // Link-validation — pings every source in the config every 15 min so we
  // can degrade dead links to a "source unavailable" pill.
  const healthQuery = useQuery({
    queryKey: ["source-health"],
    queryFn: () => checkSourceHealth(),
    staleTime: 10 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
  const isUnavailable = (sourceId?: NewsSourceId) =>
    !!sourceId && healthQuery.data?.health?.[sourceId] === false;


  const merged = useMemo(() => {
    const freshAfterMs = liveQuery.data?.freshAfter
      ? new Date(liveQuery.data.freshAfter).getTime()
      : Date.now() - LIVE_NEWS_FRESHNESS_DAYS * 24 * 60 * 60 * 1000;
    const live = (liveQuery.data?.items ?? []).map((n) => ({
      id: n.id,
      title: n.title,
      summary: n.summary || "Tap to read the full update from the source.",
      date: n.date,
      sourceId: undefined as NewsSourceId | undefined,
      source: n.source,
      url: n.url,
      tag: n.tag,
      hot: (Date.now() - new Date(n.date).getTime()) < 1000 * 60 * 60 * 24,
    })).filter((n) => new Date(n.date).getTime() >= freshAfterMs);
    // De-dup by title (case-insensitive) — prefer live
    const seen = new Set(live.map((x) => x.title.toLowerCase()));
    const curated = NEWS.filter((n) => !seen.has(n.title.toLowerCase()) && new Date(n.date).getTime() >= freshAfterMs);
    return [...live, ...curated].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [liveQuery.data]);

  const items = useMemo(() => (tag === "All" ? merged : merged.filter((n) => n.tag === tag)), [tag, merged]);
  const hot = merged.filter((n) => n.hot).slice(0, 3);
  const updatedAt =
    lastEventAt ??
    liveQuery.data?.fetchedAt ??
    (liveQuery.dataUpdatedAt ? new Date(liveQuery.dataUpdatedAt).toISOString() : null);
  const liveLabel = streamConnected ? "Live · streaming" : "Live";
  const debug = liveQuery.data?.debug;
  const renderedDebugItems = items.slice(0, 12).map((item) => ({ id: item.id, date: item.date, source: item.source }));


  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-16 sm:px-8 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: m.reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: m.duration(0.5) }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Trending now</p>
            <LiveBadge
              updatedAt={updatedAt}
              isFetching={liveQuery.isFetching}
              onRefresh={() => liveQuery.refetch()}
              label={liveLabel}
            />
          </div>
          <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Latest document & scheme news
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Deadlines, rule changes, and rollouts that affect your Aadhaar, PAN, passport, ration card and welfare benefits — pushed to your browser the moment they hit the wire.
          </p>

        </motion.div>

        <LiveNewsDebugPanel
          debug={debug}
          isFetching={liveQuery.isFetching}
          renderedItems={renderedDebugItems}
          updatedAt={updatedAt}
        />

        {/* Hot strip */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {hot.map((n, i) => {
            const dead = isUnavailable(n.sourceId);
            const Tag = dead ? motion.div : motion.a;
            const linkProps = dead
              ? { "aria-disabled": true as const, role: "article" as const }
              : { href: n.url, target: "_blank" as const, rel: "noreferrer" };
            return (
              <Tag
                key={n.id}
                {...linkProps}
                initial={{ opacity: 0, y: m.reduced ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: m.duration(0.45), delay: m.stagger(0.06) * i }}
                className={`group block rounded-2xl border p-5 transition-all ${
                  dead
                    ? "cursor-not-allowed border-destructive/30 bg-destructive/5 opacity-90"
                    : "border-saffron/30 bg-saffron-soft/40 hover:-translate-y-0.5 hover:border-saffron hover:shadow-elevated"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`inline-flex h-1.5 w-1.5 rounded-full ${dead ? "bg-destructive" : "bg-saffron motion-safe:animate-pulse"}`} />
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${dead ? "text-destructive" : "text-saffron"}`}>
                    {dead ? `Source unavailable · ${n.tag}` : `Hot · ${n.tag}`}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">{n.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{n.summary}</p>
                <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  {dead && <AlertCircle className="h-3 w-3 text-destructive" aria-hidden />}
                  {formatDate(n.date)} · {n.source}
                  {dead && <span className="ml-1 text-destructive">(link temporarily down)</span>}
                </p>
              </Tag>
            );
          })}
        </div>

        {/* Tag filter */}
        <div className="mt-12 flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                tag === t
                  ? "border-navy bg-navy text-primary-foreground shadow-soft"
                  : "border-border bg-card text-muted-foreground hover:border-saffron/40 hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* List */}
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {items.map((n, i) => {
            const dead = isUnavailable(n.sourceId);
            const cardClass = `group flex h-full flex-col rounded-2xl border p-5 transition-all ${
              dead
                ? "cursor-not-allowed border-destructive/30 bg-destructive/5"
                : "border-border bg-card hover:-translate-y-0.5 hover:border-saffron/40 hover:shadow-soft"
            }`;
            const body = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-india-green-soft px-2.5 py-0.5 text-[10px] font-medium text-india-green">{n.tag}</span>
                  <span className="text-[11px] text-muted-foreground">{formatDate(n.date)}</span>
                </div>
                <h3 className={`mt-3 text-base font-semibold leading-snug text-foreground ${dead ? "" : "group-hover:text-saffron"}`}>{n.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{n.summary}</p>
                {dead ? (
                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden />
                    {n.source} · source unavailable right now
                  </p>
                ) : (
                  <p className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    Source: {n.source} <span className="transition-transform group-hover:translate-x-0.5">↗</span>
                  </p>
                )}
              </>
            );
            return (
              <motion.li
                key={n.id}
                initial={{ opacity: 0, y: m.reduced ? 0 : 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: m.duration(0.4), delay: m.stagger(0.04) * (i % 6) }}
              >
                {dead ? (
                  <div className={cardClass} role="article" aria-label={`${n.title} — source unavailable`}>
                    {body}
                  </div>
                ) : (
                  <a href={n.url} target="_blank" rel="noreferrer" className={cardClass} data-news-item-id={n.id}>
                    {body}
                  </a>
                )}
              </motion.li>
            );
          })}
        </ul>

        {items.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
            <p className="text-sm font-medium text-foreground">No fresh live news items returned yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              The page is filtering out older results and only accepts items newer than {debug?.freshAfter ? formatDate(debug.freshAfter) : `${LIVE_NEWS_FRESHNESS_DAYS} days ago`}.
            </p>
          </div>
        )}

        <div className="mt-12 rounded-2xl border border-border bg-card/70 p-6 text-center backdrop-blur">
          <p className="text-sm text-muted-foreground">
            Looking for a specific service? <Link to="/services" className="font-medium text-saffron hover:underline">Browse all services</Link> or <Link to="/eligibility" className="font-medium text-saffron hover:underline">check eligibility</Link>.
          </p>
        </div>
      </section>
    </PageShell>
  );
}

function LiveNewsDebugPanel({
  debug,
  isFetching,
  renderedItems,
  updatedAt,
}: {
  debug?: LiveFetchDebug;
  isFetching: boolean;
  renderedItems: { id: string; date: string; source: string }[];
  updatedAt: string | null;
}) {
  return (
    <details open className="mt-6 rounded-2xl border border-border bg-card/70 p-4 text-left backdrop-blur">
      <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Live-news debug · {isFetching ? "fetching" : "ready"}
      </summary>
      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
            <DebugStat label="Request" value={debug?.requestId ?? "waiting"} />
            <DebugStat label="Fetched" value={updatedAt ? formatDateTime(updatedAt) : "waiting"} />
            <DebugStat label="Fresh after" value={debug?.freshAfter ? formatDateTime(debug.freshAfter) : `${LIVE_NEWS_FRESHNESS_DAYS} days window`} />
            <DebugStat label="Accepted / rejected old" value={debug ? `${debug.acceptedItemCount} / ${debug.rejectedOldItemCount}` : "waiting"} />
            <DebugStat label="Newest item" value={debug?.newestItemDate ? formatDateTime(debug.newestItemDate) : "none"} />
            <DebugStat label="Oldest accepted" value={debug?.oldestItemDate ? formatDateTime(debug.oldestItemDate) : "none"} />
          </div>
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Rendered item IDs</p>
            <ul className="mt-2 max-h-44 space-y-1 overflow-auto rounded-lg bg-muted/50 p-2 text-[11px]">
              {renderedItems.length > 0 ? (
                renderedItems.map((item) => (
                  <li key={item.id} className="grid gap-1 border-b border-border/60 py-1 last:border-b-0 sm:grid-cols-[1fr_auto]">
                    <code className="break-all font-mono text-foreground">{item.id}</code>
                    <span className="text-muted-foreground">{formatDate(item.date)} · {item.source}</span>
                  </li>
                ))
              ) : (
                <li className="text-muted-foreground">No rendered live item IDs yet.</li>
              )}
            </ul>
          </div>
        </div>
        <div className="rounded-xl border border-border/70 bg-background/60 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Fetched source URLs</p>
          <ul className="mt-2 max-h-72 space-y-2 overflow-auto text-[11px]">
            {(debug?.feeds ?? []).map((feed) => (
              <li key={`${feed.tag}-${feed.url}`} className="rounded-lg bg-muted/50 p-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">{feed.tag}</span>
                  <span className="text-muted-foreground">HTTP {feed.status}</span>
                  <span className="text-muted-foreground">items {feed.acceptedCount}/{feed.receivedCount}</span>
                </div>
                <a href={feed.url} target="_blank" rel="noreferrer" className="mt-1 block break-all font-mono text-saffron hover:underline">
                  {feed.url}
                </a>
                {feed.itemIds.length > 0 && (
                  <p className="mt-1 break-all font-mono text-muted-foreground">IDs: {feed.itemIds.join(", ")}</p>
                )}
                {feed.error && <p className="mt-1 text-destructive">{feed.error}</p>}
              </li>
            ))}
            {!debug && <li className="rounded-lg bg-muted/50 p-2 text-muted-foreground">Waiting for the first live fetch.</li>}
          </ul>
        </div>
      </div>
    </details>
  );
}

function DebugStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</div>
      <div className="mt-0.5 break-words font-mono text-[11px] text-foreground">{value}</div>
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
