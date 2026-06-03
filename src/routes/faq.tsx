import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { SCHEMES } from "@/data/schemes";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQs — ApplyWise" },
      { name: "description", content: "Answers to common questions about Indian government schemes, documents, Aadhaar, PAN, scholarships, PM-KISAN and more." },
      { property: "og:title", content: "FAQs — ApplyWise" },
      { property: "og:description", content: "Common questions about government schemes, answered clearly." },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: SCHEMES.flatMap((s) =>
          s.faqs.map((f) => ({
            "@type": "Question",
            name: `${s.name}: ${f.q}`,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          }))
        ),
      }),
    }],
  }),
  component: Faq,
});

function Faq() {
  const categories = Array.from(new Set(SCHEMES.map((s) => s.name)));
  const [active, setActive] = useState<string>(categories[0]);
  const items = SCHEMES.find((s) => s.name === active)?.faqs ?? [];

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">FAQs</p>
          <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Citizen questions, calmly answered.
          </h1>
        </motion.div>

        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                active === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <motion.div
          key={active}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-8 space-y-3"
        >
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground">No FAQs yet for this scheme.</p>
          )}
          {items.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-border bg-card transition-all hover:shadow-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-medium">
                {f.q}
                <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </motion.div>
      </section>
    </PageShell>
  );
}
