import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — ApplyWise" },
      { name: "description", content: "Reach the ApplyWise team for feedback, partnerships or corrections." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Get in touch.</h1>
        <p className="mt-6 text-base text-muted-foreground">
          We'd love your feedback on schemes, corrections, or new services to cover. Drop us a note and we'll get back within 2 working days.
        </p>
        <form
          onSubmit={(e) => { e.preventDefault(); alert("Thanks! We'll be in touch."); }}
          className="mt-10 space-y-4"
        >
          <input className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron" placeholder="Your name" />
          <input className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron" placeholder="Email" type="email" />
          <textarea className="min-h-32 w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron" placeholder="Message" />
          <button className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-glow-navy">
            Send message →
          </button>
        </form>
      </section>
    </PageShell>
  );
}
