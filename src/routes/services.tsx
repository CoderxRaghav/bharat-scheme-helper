import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell } from "@/components/PageShell";
import { SCHEMES } from "@/data/schemes";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "All Services — ApplyWise" },
      { name: "description", content: "Browse every government scheme, document and citizen service guide on ApplyWise." },
      { property: "og:title", content: "All Services — ApplyWise" },
      { property: "og:description", content: "Every scheme, document and citizen service in one place." },
      { property: "og:url", content: "/services" },
    ],
    links: [{ rel: "canonical", href: "/services" }],
  }),
  component: Services,
});

function Services() {
  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Services</p>
          <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Every scheme, document & service we've mapped.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Tap any service for benefits, eligibility, documents and a step-by-step application guide.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SCHEMES.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 6) * 0.04 }}
            >
              <Link
                to="/schemes/$id"
                params={{ id: s.id }}
                className="group block h-full rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-saffron/40 hover:shadow-elevated"
              >
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{s.ministry}</p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{s.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{s.short}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {s.category.slice(0, 3).map((c) => (
                    <span key={c} className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
                <p className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-saffron">
                  Open guide <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
