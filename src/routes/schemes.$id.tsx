import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { SCHEMES, type Scheme } from "@/data/schemes";
import { downloadChecklistPdf } from "@/lib/pdf";

export const Route = createFileRoute("/schemes/$id")({
  loader: ({ params }): { scheme: Scheme } => {
    const scheme = SCHEMES.find((s) => s.id === params.id);
    if (!scheme) throw notFound();
    return { scheme };
  },
  head: ({ loaderData, params }) => {
    const s = loaderData?.scheme;
    return {
      meta: [
        { title: `${s?.name ?? "Scheme"} — ApplyWise` },
        { name: "description", content: s?.short ?? "Government scheme details." },
        { property: "og:title", content: `${s?.name} — ApplyWise` },
        { property: "og:description", content: s?.short ?? "" },
        { property: "og:url", content: `/schemes/${params.id}` },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: `/schemes/${params.id}` }],
    };
  },
  component: SchemeDetail,
  notFoundComponent: () => (
    <PageShell><div className="mx-auto max-w-2xl px-6 py-32 text-center"><h1 className="text-3xl font-semibold">Scheme not found</h1><Link to="/services" className="mt-4 inline-block text-saffron hover:underline">Browse all services →</Link></div></PageShell>
  ),
  errorComponent: () => (
    <PageShell><div className="mx-auto max-w-2xl px-6 py-32 text-center"><h1 className="text-3xl font-semibold">Something went wrong</h1></div></PageShell>
  ),
});

const sections = [
  { id: "overview", label: "Overview" },
  { id: "benefits", label: "Benefits" },
  { id: "eligibility", label: "Eligibility" },
  { id: "documents", label: "Documents" },
  { id: "steps", label: "How to Apply" },
  { id: "rejections", label: "Avoid Rejection" },
  { id: "faqs", label: "FAQs" },
];

function SchemeDetail() {
  const { scheme } = Route.useLoaderData() as { scheme: Scheme };
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const pct = scheme.documents.length ? (checkedCount / scheme.documents.length) * 100 : 0;

  return (
    <PageShell>
      <article className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link to="/services" className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground">
            ← All services
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {scheme.category.map((c) => (
              <span key={c} className="rounded-full bg-india-green-soft px-3 py-1 text-[11px] font-medium text-india-green">{c}</span>
            ))}
            <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-muted-foreground">{scheme.ministry}</span>
          </div>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{scheme.name}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{scheme.short}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={scheme.website}
              target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow-navy transition-all hover:-translate-y-0.5"
            >
              Apply on Official Portal ↗
            </a>
            <a
              href="#documents"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-all hover:bg-secondary"
            >
              See Document Checklist
            </a>
          </div>
        </motion.header>

        <div className="mt-12 grid gap-10 md:grid-cols-[220px_1fr]">
          {/* sidebar nav */}
          <nav className="md:sticky md:top-24 md:self-start">
            <ul className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-12">
            <Section id="overview" title="Overview">
              <p className="text-base leading-relaxed text-foreground/90">{scheme.short}</p>
            </Section>

            <Section id="benefits" title="Benefits">
              <ul className="space-y-3">
                {scheme.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-india-green text-white">✓</span>
                    <span className="text-sm leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="eligibility" title="Eligibility">
              <ul className="space-y-2">
                {scheme.eligibility.map((e) => (
                  <li key={e} className="flex items-start gap-2 text-sm leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
                    {e}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="documents" title="Required Documents">
              <div className="mb-4 rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Checklist progress</span>
                  <span className="text-muted-foreground">{checkedCount} / {scheme.documents.length}</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-saffron-gradient"
                  />
                </div>
              </div>

              <ul className="space-y-2">
                {scheme.documents.map((d) => (
                  <li key={d}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-saffron/40">
                      <input
                        type="checkbox"
                        checked={!!checked[d]}
                        onChange={(e) => setChecked({ ...checked, [d]: e.target.checked })}
                        className="peer sr-only"
                      />
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-border bg-background transition-all peer-checked:border-india-green peer-checked:bg-india-green peer-checked:text-white">
                        {checked[d] && <svg viewBox="0 0 12 12" className="h-3.5 w-3.5"><path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>}
                      </span>
                      <span className={`text-sm ${checked[d] ? "text-muted-foreground line-through" : "text-foreground"}`}>{d}</span>
                    </label>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  onClick={() => downloadChecklistPdf(scheme, checked)}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-glow-navy"
                >
                  ⬇ Download PDF checklist
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary"
                >
                  🖨 Print
                </button>
              </div>
            </Section>

            <Section id="steps" title="How to Apply">
              <ol className="space-y-3">
                {scheme.steps.map((step, i) => (
                  <li key={step} className="flex gap-4 rounded-xl border border-border bg-card p-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-gradient text-sm font-semibold text-primary-foreground">{i + 1}</span>
                    <p className="pt-1 text-sm leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="rejections" title="Common Rejection Reasons">
              <ul className="space-y-2">
                {scheme.rejectionReasons.map((r) => (
                  <li key={r} className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.04] p-3 text-sm leading-relaxed">
                    <span className="mt-0.5 text-destructive">⚠</span>{r}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="faqs" title="FAQs">
              <div className="space-y-2">
                {scheme.faqs.map((f) => (
                  <details key={f.q} className="group rounded-xl border border-border bg-card">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-sm font-medium">
                      {f.q}
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                  </details>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </article>
    </PageShell>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
      className="scroll-mt-24"
    >
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-5">{children}</div>
    </motion.section>
  );
}
