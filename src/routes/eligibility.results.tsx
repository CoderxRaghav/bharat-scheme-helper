import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell } from "@/components/PageShell";
import { SCHEMES, type Category } from "@/data/schemes";

type Search = {
  category?: string;
  state?: string;
  age?: string;
  income?: string;
  gender?: string;
  special?: string;
};

export const Route = createFileRoute("/eligibility/results")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    category: (s.category as string) || "",
    state: (s.state as string) || "",
    age: (s.age as string) || "",
    income: (s.income as string) || "",
    gender: (s.gender as string) || "",
    special: (s.special as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Your Eligible Schemes — ApplyWise" },
      { name: "description", content: "Schemes you're eligible for, ranked by fit." },
      { property: "og:url", content: "/eligibility/results" },
    ],
    links: [{ rel: "canonical", href: "/eligibility/results" }],
  }),
  component: Results,
});

function score(scheme: (typeof SCHEMES)[number], q: Search) {
  let s = 0;
  let max = 0;

  // category
  max += 40;
  if (q.category && scheme.category.includes(q.category as Category)) s += 40;
  else if (scheme.category.includes("Other")) s += 18;

  // age
  max += 20;
  const age = Number(q.age || 0);
  const minOk = scheme.minAge ? age >= scheme.minAge : true;
  const maxOk = scheme.maxAge ? age <= scheme.maxAge : true;
  if (minOk && maxOk) s += 20;

  // income
  max += 25;
  const inc = Number(q.income || 0);
  if (!scheme.maxIncome || inc <= scheme.maxIncome) s += 25;

  // baseline
  max += 15;
  s += 15;

  return Math.round((s / max) * 100);
}

function Results() {
  const q = Route.useSearch();
  const ranked = SCHEMES.map((s) => ({ s, score: score(s, q) }))
    .sort((a, b) => b.score - a.score);

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-16 sm:px-8 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
                We found <span className="text-saffron">{ranked.filter(r => r.score >= 60).length}</span> strong matches for you.
              </h1>
              <p className="mt-4 max-w-2xl text-muted-foreground">
                Based on your profile: {[q.category, q.state, q.gender, q.special].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Link
              to="/eligibility"
              search={q}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:-translate-y-0.5 hover:border-saffron hover:bg-saffron-soft hover:text-navy hover:shadow-glow-saffron"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
              </svg>
              Edit answers
            </Link>
          </div>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {ranked.map(({ s, score: sc }, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{s.ministry}</p>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight">{s.name}</h3>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-2xl font-semibold tracking-tight ${sc >= 80 ? "text-india-green" : sc >= 60 ? "text-saffron" : "text-muted-foreground"}`}>
                    {sc}%
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">match</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.short}</p>

              <ul className="mt-5 space-y-1.5">
                {s.benefits.slice(0, 2).map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="mt-0.5 text-india-green">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{s.documents.length} documents needed</p>
                <Link
                  to="/schemes/$id"
                  params={{ id: s.id }}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-all group-hover:shadow-glow-navy"
                >
                  View details →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
