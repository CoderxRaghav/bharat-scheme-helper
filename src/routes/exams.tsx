import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageShell } from "@/components/PageShell";
import { useMotionPreset } from "@/hooks/useMotionPreset";
import { LiveBadge } from "@/components/LiveBadge";
import { fetchLiveExamUpdates } from "@/lib/liveNews.functions";
import { useLiveStream, type LiveStreamItem } from "@/hooks/useLiveStream";
import { EXAMS, EXAM_STATES, type Exam } from "@/data/exams";



export const Route = createFileRoute("/exams")({
  head: () => ({
    meta: [
      { title: "Trending Government Exams — ApplyWise" },
      { name: "description", content: "Live tracker of trending Indian government exams: applications open, fees, eligibility, documents and state-wise filters for UPSC, SSC, banking, railways and every state PCS." },
      { property: "og:title", content: "Trending Government Exams — ApplyWise" },
      { property: "og:description", content: "Find which government exams are open right now across India and your state." },
      { property: "og:url", content: "/exams" },
    ],
    links: [{ rel: "canonical", href: "/exams" }],
  }),
  component: ExamsPage,
});

type Scope = "All India" | "State-wise";

function ExamsPage() {
  const m = useMotionPreset();
  const [scope, setScope] = useState<Scope>("All India");
  const [state, setState] = useState<string>(EXAM_STATES[0] ?? "");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const liveQuery = useQuery({
    queryKey: ["live-exam-updates"],
    queryFn: () => fetchLiveExamUpdates(),
    // Safety net — the SSE stream below is the primary source.
    refetchInterval: 120_000,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });

  const { connected: streamConnected, lastEventAt } = useLiveStream({
    channel: "exams",
    event: "exams",
    onPayload: (payload) => {
      queryClient.setQueryData<{ items: LiveStreamItem[]; fetchedAt: string } | undefined>(
        ["live-exam-updates"],
        (prev) => {
          const existing = prev?.items ?? [];
          if (payload.initial) {
            return { items: payload.items, fetchedAt: payload.fetchedAt };
          }
          const seenIds = new Set(existing.map((i) => i.id));
          const additions = payload.items.filter((i) => !seenIds.has(i.id));
          if (additions.length === 0) return { items: existing, fetchedAt: payload.fetchedAt };
          const merged = [...additions, ...existing]
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .slice(0, 40);
          return { items: merged, fetchedAt: payload.fetchedAt };
        },
      );
    },
  });

  const liveItems = liveQuery.data?.items ?? [];
  const updatedAt =
    lastEventAt ??
    liveQuery.data?.fetchedAt ??
    (liveQuery.dataUpdatedAt ? new Date(liveQuery.dataUpdatedAt).toISOString() : null);
  const liveLabel = streamConnected ? "Live · streaming" : "Live";



  const list = useMemo(() => {
    let pool: Exam[] =
      scope === "All India"
        ? EXAMS.filter((e) => e.level === "National")
        : EXAMS.filter((e) => e.state === state);
    if (query.trim()) {
      const q = query.toLowerCase();
      pool = pool.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.conductingBody.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    // hot first
    return [...pool].sort((a, b) => Number(!!b.hot) - Number(!!a.hot));
  }, [scope, state, query]);

  const hotCount = EXAMS.filter((e) => e.hot).length;

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:px-8 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 * m.scale }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: m.duration(0.5) }}
          className="max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-saffron opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-saffron" />
              </span>
              {hotCount} trending now
            </span>
            <LiveBadge
              updatedAt={updatedAt}
              isFetching={liveQuery.isFetching}
              onRefresh={() => liveQuery.refetch()}
              label={liveLabel}
            />

          </div>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Government Exams. <span className="bg-gradient-to-r from-saffron via-saffron to-india-green bg-clip-text text-transparent">Open right now.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Track every major Indian government exam in one place — UPSC, SSC, Banking, Railways, Defence, Teaching and every state PCS. See fees, eligibility, documents and deadlines at a glance.
          </p>
        </motion.div>

        {/* Controls */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-full bg-muted p-1">
            {(["All India", "State-wise"] as Scope[]).map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  scope === s ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {scope === s && (
                  <motion.span
                    layoutId="examScope"
                    className="absolute inset-0 rounded-full bg-primary shadow-soft"
                    transition={{ type: "spring", bounce: 0.2, duration: m.duration(0.5) }}
                  />
                )}
                <span className="relative z-10">{s}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            {scope === "State-wise" && (
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-soft focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {EXAM_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exam, body or tag…"
              className="w-full rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground shadow-soft placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary sm:w-72"
            />
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "Exams tracked", v: EXAMS.length },
            { k: "National exams", v: EXAMS.filter((e) => e.level === "National").length },
            { k: "States covered", v: EXAM_STATES.length },
            { k: "Open today", v: EXAMS.filter((e) => e.applicationOpen.toLowerCase().includes("open")).length },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border border-border/60 bg-card/50 px-4 py-3 backdrop-blur-md">
              <div className="text-2xl font-semibold tracking-tight text-foreground">{s.v}</div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{s.k}</div>
            </div>
          ))}
        </div>

        {/* Live updates ticker */}
        {liveItems.length > 0 && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-india-green/20 bg-gradient-to-r from-india-green-soft/40 via-card/60 to-saffron-soft/30 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-india-green">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-india-green opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-india-green" />
                </span>
                Live exam updates
              </div>
              <span className="text-[10px] font-medium text-muted-foreground">{streamConnected ? "Streaming live" : "Reconnecting…"}</span>
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {liveItems.slice(0, 6).map((n) => (
                <li key={n.id}>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-2 rounded-xl border border-transparent bg-card/60 px-3 py-2 transition-colors hover:border-saffron/30 hover:bg-card"
                  >
                    <span className="mt-1 rounded-full bg-saffron/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-saffron">{n.tag}</span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium leading-snug text-foreground group-hover:text-saffron">{n.title}</p>
                      <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{n.source}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}



        {/* List */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((e, i) => (
              <motion.button
                key={e.id}
                layout
                initial={{ opacity: 0, y: 12 * m.scale }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 * m.scale }}
                transition={{ duration: m.duration(0.35), delay: m.stagger(0.04) * i }}
                onClick={() => setOpenId(openId === e.id ? null : e.id)}
                className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/70 p-5 text-left backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow-navy"
              >
                {e.hot && (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-saffron/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-saffron">
                    🔥 Hot
                  </span>
                )}
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">{e.level}</span>
                  {e.state && <span>· {e.state}</span>}
                </div>
                <h3 className="mt-2 text-lg font-semibold leading-tight text-foreground">{e.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.short}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <Stat label="Application" value={e.applicationOpen} />
                  <Stat label="Exam" value={e.examDate} />
                  <Stat label="Fee (Gen)" value={e.fees.general} />
                  <Stat label="Age" value={e.ageLimit} />
                </div>

                <AnimatePresence initial={false}>
                  {openId === e.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: m.duration(0.3) }}
                      className="overflow-hidden"
                    >
                      <div className="mt-5 space-y-4 border-t border-border/60 pt-4">
                        <Section title="Eligibility" items={e.eligibility} />
                        <Section title="Documents required" items={e.documents} />
                        <div className="rounded-xl bg-muted/50 p-3 text-xs">
                          <div className="font-semibold text-foreground">Fees</div>
                          <div className="mt-1 text-muted-foreground">General/OBC: {e.fees.general}</div>
                          <div className="text-muted-foreground">Reserved: {e.fees.reserved}</div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="text-xs text-muted-foreground">By {e.conductingBody}</div>
                          <a
                            href={e.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(ev) => ev.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-soft transition-all hover:shadow-glow-navy"
                          >
                            Apply on official site →
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {e.tags.map((t) => (
                    <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {t}
                    </span>
                  ))}
                  <span className="ml-auto text-[11px] font-medium text-primary group-hover:underline">
                    {openId === e.id ? "Hide details" : "View details"}
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {list.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
            <div className="text-3xl">🔍</div>
            <p className="mt-2 text-sm text-muted-foreground">
              No exams match your filters yet. Try another state or clear the search.
            </p>
          </div>
        )}

        {/* State exam landing hubs — SEO */}
        <section className="mt-16 border-t border-border/60 pt-10">
          <h2 className="text-lg font-semibold tracking-tight">Browse exams by state</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Dedicated guides with fees, eligibility, documents and FAQs for every state.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAM_STATES.map((s) => (
              <StateChip key={s} state={s} />
            ))}
          </div>
        </section>
      </section>
    </PageShell>
  );
}

import { Link } from "@tanstack/react-router";
import { slugifyState } from "@/lib/stateSlug";

function StateChip({ state }: { state: string }) {
  return (
    <Link
      to="/exams/state/$state"
      params={{ state: slugifyState(state) }}
      className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      {state} exams →
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/40 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-xs font-medium text-foreground">{value}</div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wider text-foreground">{title}</div>
      <ul className="mt-2 space-y-1">
        {items.map((it) => (
          <li key={it} className="flex gap-2 text-xs text-muted-foreground">
            <span className="mt-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-saffron" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
