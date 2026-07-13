import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

const DEVELOPER_EMAIL = "2k24.csds1c.2411129@gmail.com";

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim().slice(0, 100);
    const trimmedEmail = email.trim().slice(0, 254);
    const trimmedMessage = message.trim().slice(0, 4000);

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      alert("Please fill in your name, email, and message.");
      return;
    }

    const subject = `ApplyWise contact from ${trimmedName}`;
    const body = `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\nMessage:\n${trimmedMessage}`;

    const mailto = `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setSent(true);
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Get in touch.</h1>
        <p className="mt-6 text-base text-muted-foreground">
          We'd love your feedback on schemes, corrections, or new services to cover. Drop us a note and we'll get back within 2 working days.
        </p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-4">
          <input
            className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
          />
          <input
            className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={254}
            required
          />
          <textarea
            className="min-h-32 w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron"
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={4000}
            required
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-glow-navy"
          >
            Send message →
          </button>
          {sent && (
            <p className="pt-2 text-xs text-muted-foreground">
              Your email app should have opened with the message pre-filled to{" "}
              <a href={`mailto:${DEVELOPER_EMAIL}`} className="underline">{DEVELOPER_EMAIL}</a>. Press Send there to deliver it.
            </p>
          )}
          <p className="pt-1 text-xs text-muted-foreground">
            Prefer to write directly? Email us at{" "}
            <a href={`mailto:${DEVELOPER_EMAIL}`} className="underline">{DEVELOPER_EMAIL}</a>.
          </p>
        </form>
      </section>
    </PageShell>
  );
}
