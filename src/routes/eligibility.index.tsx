import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PageShell } from "@/components/PageShell";
import { INDIAN_STATES, type Category } from "@/data/schemes";

type WizardSearch = {
  category?: string;
  state?: string;
  age?: string;
  income?: string;
  gender?: string;
  special?: string;
};

export const Route = createFileRoute("/eligibility/")({
  validateSearch: (s: Record<string, unknown>): WizardSearch => ({
    category: (s.category as string) || "",
    state: (s.state as string) || "",
    age: (s.age as string) || "",
    income: (s.income as string) || "",
    gender: (s.gender as string) || "",
    special: (s.special as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Eligibility Checker — ApplyWise" },
      { name: "description", content: "Answer 6 quick questions to discover every government scheme you're eligible for in India." },
      { property: "og:title", content: "Eligibility Checker — ApplyWise" },
      { property: "og:description", content: "Find every benefit you're entitled to in under a minute." },
      { property: "og:url", content: "/eligibility" },
    ],
    links: [{ rel: "canonical", href: "/eligibility" }],
  }),
  component: Wizard,
});

const CATEGORIES: { v: Category; emoji: string }[] = [
  { v: "Student", emoji: "🎓" },
  { v: "Farmer", emoji: "🌾" },
  { v: "Worker", emoji: "🔧" },
  { v: "Business Owner", emoji: "💼" },
  { v: "Senior Citizen", emoji: "👴" },
  { v: "Woman", emoji: "👩" },
  { v: "Other", emoji: "✨" },
];

const INCOME_RANGES = [
  "Below ₹1 lakh",
  "₹1–2.5 lakh",
  "₹2.5–5 lakh",
  "₹5–8 lakh",
  "Above ₹8 lakh",
];
const INCOME_VALUES = [100000, 250000, 500000, 800000, 2000000];

const GENDERS = ["Female", "Male", "Other"] as const;
const SPECIALS = ["None", "SC/ST", "OBC", "EWS", "Differently abled", "Minority"];

const TOTAL = 6;

function incomeIdxFromValue(val: number) {
  for (let i = 0; i < INCOME_VALUES.length; i++) {
    if (val <= INCOME_VALUES[i]) return i;
  }
  return INCOME_VALUES.length - 1;
}

function Wizard() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(() => {
    const initialAge = search.age ? Number(search.age) : 25;
    const initialIncome = search.income ? Number(search.income) : 100000;
    return {
      category: (search.category as Category) || ("" as Category | ""),
      state: search.state || "",
      age: Number.isFinite(initialAge) ? Math.max(5, Math.min(90, initialAge)) : 25,
      incomeIdx: incomeIdxFromValue(initialIncome),
      gender: (search.gender as (typeof GENDERS)[number]) || ("" as (typeof GENDERS)[number] | ""),
      special: search.special || "None",
    };
  });

  const next = () => {
    if (step < TOTAL - 1) setStep(step + 1);
    else {
      const params = new URLSearchParams({
        category: data.category,
        state: data.state,
        age: String(data.age),
        income: String(INCOME_VALUES[data.incomeIdx]),
        gender: data.gender,
        special: data.special,
      });
      navigate({ to: "/eligibility/results", search: Object.fromEntries(params) as never });
    }
  };
  const back = () => setStep(Math.max(0, step - 1));

  const canProceed = () => {
    if (step === 0) return !!data.category;
    if (step === 1) return !!data.state;
    if (step === 4) return !!data.gender;
    return true;
  };

  const progress = ((step + 1) / TOTAL) * 100;

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">Eligibility wizard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Just six quick questions.
          </h1>
        </div>

        {/* progress */}
        <div className="mt-10 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-saffron-gradient"
            />
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {step + 1} / {TOTAL}
          </span>
        </div>

        <div className="mt-10 min-h-[360px] rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              {step === 0 && (
                <Step title="Who are you?" subtitle="Pick the option that best describes you.">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {CATEGORIES.map((c) => (
                      <Choice
                        key={c.v}
                        active={data.category === c.v}
                        onClick={() => setData({ ...data, category: c.v })}
                      >
                        <span className="text-2xl">{c.emoji}</span>
                        <span className="mt-2 text-sm font-medium">{c.v}</span>
                      </Choice>
                    ))}
                  </div>
                </Step>
              )}

              {step === 1 && (
                <Step title="Which state?" subtitle="Some schemes are state-specific.">
                  <select
                    value={data.state}
                    onChange={(e) => setData({ ...data, state: e.target.value })}
                    className="mt-6 w-full rounded-2xl border border-border bg-background px-5 py-4 text-base font-medium text-foreground outline-none focus:border-saffron"
                  >
                    <option value="">Select your state…</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </Step>
              )}

              {step === 2 && (
                <Step title="How old are you?" subtitle="Age determines age-specific eligibility.">
                  <div className="mt-8 text-center">
                    <p className="text-6xl font-semibold tracking-tight text-foreground">{data.age}</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">years</p>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={90}
                    value={data.age}
                    onChange={(e) => setData({ ...data, age: Number(e.target.value) })}
                    className="mt-8 w-full accent-saffron"
                  />
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>5</span><span>90</span>
                  </div>
                </Step>
              )}

              {step === 3 && (
                <Step title="Annual family income?" subtitle="Used for income-linked schemes.">
                  <div className="mt-6 grid gap-2">
                    {INCOME_RANGES.map((r, i) => (
                      <Choice
                        key={r}
                        active={data.incomeIdx === i}
                        onClick={() => setData({ ...data, incomeIdx: i })}
                        row
                      >
                        <span className="text-sm font-medium">{r}</span>
                      </Choice>
                    ))}
                  </div>
                </Step>
              )}

              {step === 4 && (
                <Step title="Gender" subtitle="Used for gender-specific schemes.">
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    {GENDERS.map((g) => (
                      <Choice
                        key={g}
                        active={data.gender === g}
                        onClick={() => setData({ ...data, gender: g })}
                      >
                        <span className="text-sm font-medium">{g}</span>
                      </Choice>
                    ))}
                  </div>
                </Step>
              )}

              {step === 5 && (
                <Step title="Any special category?" subtitle="For reservation & welfare schemes.">
                  <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {SPECIALS.map((s) => (
                      <Choice
                        key={s}
                        active={data.special === s}
                        onClick={() => setData({ ...data, special: s })}
                      >
                        <span className="text-sm font-medium">{s}</span>
                      </Choice>
                    ))}
                  </div>
                </Step>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex justify-between gap-3">
          <button
            onClick={back}
            disabled={step === 0}
            className="rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-all hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Back
          </button>
          <button
            onClick={next}
            disabled={!canProceed()}
            className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-glow-navy disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            {step === TOTAL - 1 ? "Find My Schemes →" : "Continue →"}
          </button>
        </div>
      </section>
    </PageShell>
  );
}

function Step({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      {children}
    </div>
  );
}

function Choice({
  active,
  onClick,
  children,
  row,
}: { active: boolean; onClick: () => void; children: React.ReactNode; row?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`group relative ${row ? "flex items-center justify-between" : "flex flex-col items-center justify-center"} rounded-2xl border p-4 text-center transition-all ${
        active
          ? "border-saffron bg-saffron-soft text-navy shadow-glow-saffron"
          : "border-border bg-background hover:border-foreground/30 hover:bg-secondary"
      }`}
    >
      {children}
      {active && (
        <span className={`${row ? "" : "absolute right-3 top-3"} grid h-5 w-5 place-items-center rounded-full bg-saffron text-white`}>
          <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
        </span>
      )}
    </button>
  );
}
