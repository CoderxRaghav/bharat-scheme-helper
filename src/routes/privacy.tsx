import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — ApplyWise" },
      { name: "description", content: "How ApplyWise handles your data — we collect nothing for eligibility checks." },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <PageShell>
      <section className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Privacy Policy</h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>Your privacy is fundamental. ApplyWise does not require an account, login or signup to use any of its features.</p>
          <p>Eligibility wizard answers are processed entirely in your browser and used solely to rank matching schemes — they are not transmitted to or stored on any server.</p>
          <p>We use minimal anonymous analytics only to understand which schemes citizens find most useful, so we can improve coverage. No personally identifiable information is ever collected.</p>
        </div>
      </section>
    </PageShell>
  ),
});
