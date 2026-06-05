import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell } from "@/components/PageShell";
import { EXAMS, EXAM_STATES, type Exam } from "@/data/exams";
import { slugifyState, stateFromSlug } from "@/lib/stateSlug";
import { useMotionPreset } from "@/hooks/useMotionPreset";

export const Route = createFileRoute("/exams/state/$state")({
  loader: ({ params }) => {
    const state = stateFromSlug(params.state);
    if (!state) throw notFound();
    const exams = EXAMS.filter((e) => e.state === state);
    return { state, exams };
  },
  head: ({ params, loaderData }) => {
    const state = loaderData?.state ?? params.state;
    const exams = loaderData?.exams ?? [];
    const title = `${state} Government Exams 2026 — Dates, Fees, Eligibility | ApplyWise`;
    const description = `Trending ${state} government exams with application windows, fees, eligibility, age limits, required documents and official links. Updated for 2026.`;
    const path = `/exams/state/${params.state}`;

    const faqs = buildFaqs(state, exams);

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "keywords", content: `${state} government exams, ${state} PSC, ${state} recruitment 2026, sarkari naukri ${state}, ${state} exam application form` },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: path },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: path }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "/" },
                  { "@type": "ListItem", position: 2, name: "Exams", item: "/exams" },
                  { "@type": "ListItem", position: 3, name: state, item: path },
                ],
              },
              {
                "@type": "ItemList",
                name: `${state} Government Exams 2026`,
                itemListElement: exams.map((e: Exam, i: number) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: e.name,
                  url: e.website,
                })),
              },
              {
                "@type": "FAQPage",
                mainEntity: faqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: StateExamsPage,
});

function buildFaqs(state: string, exams: Exam[]): { q: string; a: string }[] {
  const names = exams.map((e) => e.name).join(", ") || "state PCS, police, and recruitment exams";
  const open = exams.filter((e) => /open/i.test(e.applicationOpen));
  const openList = open.map((e) => `${e.name} (${e.applicationOpen})`).join("; ") || "Check the list above for current openings.";
  return [
    {
      q: `Which government exams are open in ${state} right now?`,
      a: `Currently trending exams for ${state} include: ${openList}. Always verify the latest deadlines on the official commission website before applying.`,
    },
    {
      q: `What is the eligibility for ${state} state government exams?`,
      a: `Most ${state} state services (PCS / civil services) require a bachelor's degree from a recognised university, domicile of ${state} for reserved category benefits, and age between 21–40 years (with category-wise relaxations). Specific posts may also require knowledge of the local language.`,
    },
    {
      q: `What documents are required to apply for ${state} exams?`,
      a: `You typically need Aadhaar, Class 10 and 12 certificates, graduation mark sheet/degree, ${state} domicile certificate, caste/EWS/PwBD certificate (if applicable), a recent passport-size photograph, and signature in the prescribed format.`,
    },
    {
      q: `How much is the application fee for ${state} government exams?`,
      a: `Application fees vary by exam and commission. General/OBC candidates typically pay ₹100–₹2,500 while SC/ST/PwBD/Women candidates often pay reduced or zero fee. Each exam card above lists the exact fee structure.`,
    },
    {
      q: `Where can I find official notifications for ${state} exams?`,
      a: `Official notifications are published on the respective state commission or recruitment board websites. ApplyWise links every exam to its official source so you never end up on an unofficial portal. Exams listed for ${state}: ${names}.`,
    },
  ];
}

function StateExamsPage() {
  const m = useMotionPreset();
  const { state, exams } = Route.useLoaderData();

  const others = EXAM_STATES.filter((s) => s !== state);

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8 sm:pt-20">
        <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/exams" className="hover:text-foreground">Exams</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{state}</span>
        </nav>

        <motion.header
          initial={{ opacity: 0, y: m.reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: m.duration(0.5) }}
          className="mt-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">State exam hub</p>
          <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {state} government exams 2026
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Live tracker of {exams.length} trending {state} government exams — application dates,
            fees, eligibility, age limits and required documents, with direct links to every
            official notification.
          </p>
        </motion.header>

        {exams.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
            No exams currently tracked for {state}. Browse <Link to="/exams" className="underline">all India exams</Link>.
          </p>
        ) : (
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {exams.map((e: Exam, i: number) => (
              <motion.li
                key={e.id}
                initial={{ opacity: 0, y: m.reduced ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: m.duration(0.35), delay: m.stagger(i * 0.04) }}
                className="rounded-2xl border border-border bg-card p-5 transition-all hover:shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">{e.name}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{e.conductingBody}</p>
                  </div>
                  {e.hot && (
                    <span className="rounded-full bg-saffron/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-saffron">
                      Hot
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{e.short}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Application</dt>
                    <dd className="font-medium">{e.applicationOpen}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Exam</dt>
                    <dd className="font-medium">{e.examDate}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Fee (Gen)</dt>
                    <dd className="font-medium">{e.fees.general}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Age</dt>
                    <dd className="font-medium">{e.ageLimit}</dd>
                  </div>
                </dl>
                <a
                  href={e.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex text-xs font-semibold text-primary hover:underline"
                >
                  Official website ↗
                </a>
              </motion.li>
            ))}
          </ul>
        )}

        <section className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {buildFaqs(state, exams).map((f) => (
              <details key={f.q} className="group rounded-2xl border border-border bg-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-medium">
                  {f.q}
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-lg font-semibold tracking-tight">Explore exams in other states</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {others.map((s) => (
              <Link
                key={s}
                to="/exams/state/$state"
                params={{ state: slugifyState(s) }}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                {s}
              </Link>
            ))}
          </div>
        </section>
      </section>
    </PageShell>
  );
}
