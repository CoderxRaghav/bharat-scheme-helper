import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Search, FileText, MapPin, Sparkles, X } from "lucide-react";
import { SCHEMES, INDIAN_STATES } from "@/data/schemes";
import { useMotionPreset } from "@/hooks/useMotionPreset";

interface Result {
  id: string;
  kind: "scheme" | "state" | "page";
  title: string;
  sub: string;
  to: string;
}

const STATIC_PAGES: Result[] = [
  { id: "p-eligibility", kind: "page", title: "Eligibility Checker", sub: "Find schemes that match you", to: "/eligibility" },
  { id: "p-services", kind: "page", title: "All Services", sub: "Browse every scheme & document", to: "/services" },
  { id: "p-news", kind: "page", title: "Document News", sub: "Latest updates on Aadhaar, PAN & more", to: "/news" },
  { id: "p-faq", kind: "page", title: "FAQs", sub: "Common questions answered", to: "/faq" },
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const motionPreset = useMotionPreset();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const query = q.trim().toLowerCase();
    const schemeResults: Result[] = SCHEMES.map((s) => ({
      id: s.id,
      kind: "scheme" as const,
      title: s.name,
      sub: s.ministry,
      to: `/schemes/${s.id}`,
      _hay: `${s.name} ${s.short} ${s.ministry} ${s.category.join(" ")} ${s.documents.join(" ")}`.toLowerCase(),
    }));
    const stateResults: Result[] = INDIAN_STATES.map((st) => ({
      id: `state-${st}`,
      kind: "state" as const,
      title: st,
      sub: "Browse state-specific services",
      to: `/services?state=${encodeURIComponent(st)}`,
      _hay: st.toLowerCase(),
    }));
    const pages = STATIC_PAGES.map((p) => ({ ...p, _hay: `${p.title} ${p.sub}`.toLowerCase() }));

    const all = [...pages, ...schemeResults, ...stateResults];
    if (!query) return [...pages, ...schemeResults.slice(0, 5)] as Result[];
    return all
      .filter((r) => (r as Result & { _hay: string })._hay.includes(query))
      .slice(0, 12) as Result[];
  }, [q]);

  const go = (to: string) => {
    setOpen(false);
    navigate({ to });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-2 text-xs text-muted-foreground backdrop-blur transition-all hover:border-saffron/40 hover:text-foreground sm:px-3.5 sm:text-sm"
        aria-label="Search services, schemes and states"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search schemes, states…</span>
        <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground md:inline-block">
          ⌘K
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionPreset.duration(0.18) }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-navy/40 px-4 pt-[10vh] backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: motionPreset.reduced ? 0 : -10, scale: motionPreset.reduced ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: motionPreset.reduced ? 0 : -8, scale: 0.98 }}
              transition={{ duration: motionPreset.duration(0.22), ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-elevated"
              role="dialog"
              aria-label="Search"
            >
              <div className="flex items-center gap-3 border-b border-border px-4">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search PM-KISAN, Aadhaar, Maharashtra, scholarship…"
                  className="flex-1 bg-transparent py-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[55vh] overflow-y-auto p-2">
                {results.length === 0 ? (
                  <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No matches for "<span className="text-foreground">{q}</span>". Try a scheme name or state.
                  </div>
                ) : (
                  <ul>
                    <AnimatePresence initial={false}>
                      {results.map((r, i) => (
                        <motion.li
                          key={r.id}
                          layout={!motionPreset.reduced}
                          initial={{ opacity: 0, y: motionPreset.reduced ? 0 : 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: motionPreset.duration(0.18),
                            delay: motionPreset.stagger(0.015) * i,
                          }}
                        >
                          <button
                            onClick={() => go(r.to)}
                            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary"
                          >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground group-hover:bg-card">
                              {r.kind === "scheme" ? <FileText className="h-4 w-4" /> : r.kind === "state" ? <MapPin className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-foreground">{r.title}</span>
                              <span className="block truncate text-xs text-muted-foreground">{r.sub}</span>
                            </span>
                            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                              {r.kind}
                            </span>
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border bg-background/60 px-4 py-2.5 text-[11px] text-muted-foreground">
                <span>Press <kbd className="rounded border border-border bg-card px-1">Esc</kbd> to close</span>
                <span>{SCHEMES.length} schemes · {INDIAN_STATES.length} states</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
