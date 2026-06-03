import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell } from "@/components/PageShell";
import { AshokaChakra } from "@/components/AshokaWatermark";
import { POPULAR_SERVICES, SCHEMES } from "@/data/schemes";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ApplyWise — Your Guide to Government Services in India" },
      { name: "description", content: "Discover government schemes, check eligibility, get document checklists and step-by-step application guidance for India's certificates, scholarships, pensions and citizen services." },
      { property: "og:title", content: "ApplyWise — Government Services Made Simple" },
      { property: "og:description", content: "Premium India-first civic-tech platform for discovering schemes and applying with confidence." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Landing,
});

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

function Landing() {
  return (
    <PageShell>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 md:grid-cols-12 md:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1.5 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-india-green" />
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Trusted citizen guidance · India
              </span>
            </div>
            <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl md:text-[68px]">
              Government schemes,{" "}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-br from-navy via-navy-soft to-india-green bg-clip-text text-transparent">
                  documents
                </span>
              </span>{" "}
              & applications made{" "}
              <span className="text-saffron">simple.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
              Check eligibility, discover benefits, and get step-by-step guidance for certificates,
              scholarships, pensions, farmer schemes and citizen services — all in one beautifully clear place.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/eligibility"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground shadow-glow-navy transition-all hover:-translate-y-0.5 hover:shadow-elevated"
              >
                Check What I'm Eligible For
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-7 py-4 text-base font-medium text-foreground backdrop-blur transition-all hover:bg-card hover:shadow-soft"
              >
                Explore Services
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border/60 pt-7">
              {[
                { k: "200+", v: "Schemes mapped" },
                { k: "36", v: "States & UTs" },
                { k: "100%", v: "Free guidance" },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{s.k}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{s.v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* Floating UI Cards */}
          <div className="relative md:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-md">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, ease: "linear", repeat: Infinity }}
                className="absolute inset-0 grid place-items-center"
              >
                <AshokaChakra className="h-[110%] w-[110%] text-navy/[0.06]" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24, rotate: -4 }}
                animate={{ opacity: 1, y: 0, rotate: -4 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="absolute left-2 top-8 w-64 rounded-2xl border border-border bg-card p-5 shadow-elevated"
              >
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-india-green-soft text-base">🌾</span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Eligible</p>
                    <p className="text-sm font-semibold">PM-KISAN</p>
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Benefit</p>
                    <p className="text-xl font-semibold tracking-tight">₹6,000<span className="text-xs text-muted-foreground">/yr</span></p>
                  </div>
                  <span className="rounded-full bg-india-green/10 px-2 py-1 text-[10px] font-medium text-india-green">98% match</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24, rotate: 3 }}
                animate={{ opacity: 1, y: 0, rotate: 3 }}
                transition={{ delay: 0.35, duration: 0.7 }}
                className="absolute right-0 top-32 w-60 rounded-2xl border border-border bg-card p-5 shadow-elevated"
              >
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Document Checklist</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {["Aadhaar Card", "Income Cert.", "Bank Passbook", "Photo"].map((d, i) => (
                    <li key={d} className="flex items-center gap-2">
                      <span className={`grid h-4 w-4 place-items-center rounded-full ${i < 3 ? "bg-india-green text-white" : "border border-border"}`}>
                        {i < 3 && <svg viewBox="0 0 12 12" className="h-2.5 w-2.5"><path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>}
                      </span>
                      <span className={i < 3 ? "text-foreground" : "text-muted-foreground"}>{d}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: -2 }}
                transition={{ delay: 0.5, duration: 0.7 }}
                className="absolute bottom-4 left-6 w-72 rounded-2xl border border-border bg-card p-5 shadow-elevated"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Scholarship · NSP</p>
                  <span className="rounded-full bg-saffron/15 px-2 py-1 text-[10px] font-medium text-saffron">Apply by 31 Oct</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "72%" }}
                    transition={{ delay: 0.9, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full bg-saffron-gradient"
                  />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">Application step 3 of 5</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fadeUp} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Popular Services</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Most-applied schemes & documents</h2>
          </div>
          <Link to="/services" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            View all services →
          </Link>
        </motion.div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {POPULAR_SERVICES.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to="/schemes/$id"
                params={{ id: s.id }}
                className="group block h-full rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-saffron/40 hover:shadow-elevated"
              >
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-xl transition-colors group-hover:bg-saffron-soft">
                  {s.emoji}
                </div>
                <p className="mt-4 text-sm font-semibold text-foreground">{s.title}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-saffron">
                  Open guide <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-india-green">How it works</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Four calm steps from "Am I eligible?" to "Application submitted."
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {[
            { n: "01", t: "Tell us about yourself", d: "Share a few basic details — category, state, age, income." },
            { n: "02", t: "Find matching schemes", d: "We map your profile against 200+ central & state schemes." },
            { n: "03", t: "Get required documents", d: "An interactive checklist of every document you'll need." },
            { n: "04", t: "Apply with confidence", d: "Step-by-step guide, official link and rejection-proofing tips." },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.08 }}
              className="relative rounded-2xl border border-border bg-card/70 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:shadow-soft"
            >
              <span className="font-mono text-xs font-medium text-saffron">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">What you can do</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Everything a citizen needs, in one place.</h2>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            { t: "Eligibility Checker", d: "A friendly wizard that scores your fit for each scheme.", c: "saffron" },
            { t: "Document Checklist", d: "Auto-generated, printable, downloadable as PDF.", c: "green" },
            { t: "Application Guide", d: "Plain-English step-by-step instructions for every scheme.", c: "navy" },
            { t: "State-specific services", d: "Filters for all 28 states + 8 UTs and their unique schemes.", c: "saffron" },
            { t: "Citizen FAQs", d: "Common questions, common rejections — answered clearly.", c: "green" },
            { t: "Trusted support", d: "Independent guidance, no data collection, no fees, ever.", c: "navy" },
          ].map((f, i) => (
            <motion.div
              key={f.t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.05 }}
              className="group rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className={`grid h-10 w-10 place-items-center rounded-xl ${
                f.c === "saffron" ? "bg-saffron-soft text-saffron"
                : f.c === "green" ? "bg-india-green-soft text-india-green"
                : "bg-primary-gradient text-primary-foreground"
              }`}>
                <svg viewBox="0 0 24 24" className="h-5 w-5"><path d="M4 12l5 5L20 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ PREVIEW */}
      <section className="relative mx-auto max-w-4xl px-5 py-24 sm:px-8">
        <motion.div {...fadeUp} className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-india-green">FAQ</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Common questions, clear answers.</h2>
        </motion.div>

        <div className="mt-12 space-y-3">
          {[
            { q: "Is ApplyWise a government website?", a: "No. ApplyWise is an independent civic-tech guidance platform. We link directly to official government portals for every application." },
            { q: "Do I need to create an account?", a: "Not at all. You can check eligibility, view document checklists and read scheme guides without signing up." },
            { q: "Are the schemes free to apply for?", a: "Most central schemes are free or charge a nominal government fee. We never charge for guidance." },
            { q: "How current is the scheme information?", a: "Our scheme data is reviewed against ministry notifications and updated regularly with new launches and changes." },
          ].map((item) => (
            <motion.details
              key={item.q}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="group rounded-2xl border border-border bg-card/80 backdrop-blur transition-all hover:shadow-soft"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-medium text-foreground">
                {item.q}
                <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </motion.details>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/faq" className="text-sm font-medium text-saffron hover:underline underline-offset-4">
            Read all FAQs →
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-3xl border border-border bg-primary-gradient p-10 text-primary-foreground sm:p-16"
        >
          <AshokaChakra className="absolute -right-20 -top-20 h-80 w-80 text-saffron/10" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Start now</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
              Find every benefit you're entitled to — in under a minute.
            </h2>
            <p className="mt-5 text-base text-primary-foreground/70">
              No login. No paperwork. Just a clear, calm guide through India's citizen services.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/eligibility"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-saffron px-7 py-4 text-base font-semibold text-navy shadow-glow-saffron transition-all hover:-translate-y-0.5"
              >
                Check My Eligibility →
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-foreground/20 px-7 py-4 text-base font-medium text-primary-foreground transition-all hover:bg-primary-foreground/10"
              >
                Browse {SCHEMES.length}+ Services
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </PageShell>
  );
}
