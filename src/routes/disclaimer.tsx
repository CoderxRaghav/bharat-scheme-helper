import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: [
      { title: "Disclaimer — ApplyWise" },
      { name: "description", content: "ApplyWise is an independent guidance platform, not affiliated with the Government of India." },
      { property: "og:url", content: "/disclaimer" },
    ],
    links: [{ rel: "canonical", href: "/disclaimer" }],
  }),
  component: () => (
    <PageShell>
      <section className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Disclaimer</h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>ApplyWise is an independent civic-tech information platform. We are not affiliated with, endorsed by, or operated by the Government of India or any of its ministries, departments or agencies.</p>
          <p>All scheme details, eligibility criteria, document lists and application steps are compiled from public ministry notifications and official portals. While we strive for accuracy, please always verify against the official source before applying.</p>
          <p>We never collect, store or transmit your personal information for eligibility checks.</p>
        </div>
      </section>
    </PageShell>
  ),
});
