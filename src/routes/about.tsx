import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

function makePage(title: string, body: string) {
  return function Page() {
    return (
      <PageShell>
        <section className="mx-auto max-w-3xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{body}</p>
        </section>
      </PageShell>
    );
  };
}

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — ApplyWise" },
      { name: "description", content: "ApplyWise is an independent civic-tech guidance platform helping Indian citizens navigate government services with clarity." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: makePage(
    "Built for every Indian citizen.",
    "ApplyWise is an independent, India-first civic-tech platform that helps you discover government schemes, understand eligibility, and apply with confidence. We exist because government services should feel as clear, calm and modern as the country they serve. We don't store your data, we don't charge fees, and we link directly to official portals for every application."
  ),
});
