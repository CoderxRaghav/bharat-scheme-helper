import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Copy, Loader2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { sendContactMessage } from "@/lib/contact.functions";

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

type SentResult = { referenceId: string; receivedAt: string };

function Contact() {
  const send = useServerFn(sendContactMessage);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<SentResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    };
    if (!payload.name || !payload.email || !payload.message) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await send({ data: payload });
      setSent({ referenceId: result.referenceId, receivedAt: result.receivedAt });
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const copyReference = async () => {
    if (!sent) return;
    try {
      await navigator.clipboard.writeText(sent.referenceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  if (sent) {
    const readable = new Date(sent.receivedAt).toLocaleString();
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
          <div className="rounded-3xl border border-border/70 bg-card/60 p-8 shadow-soft backdrop-blur-sm sm:p-10">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Message sent — thank you!</h1>
            <p className="mt-4 text-base text-muted-foreground">
              Your note is on its way to the ApplyWise team. We read every message and typically reply within 2 working days at the email you provided.
            </p>

            <div className="mt-8 rounded-2xl border border-border/70 bg-background/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your reference ID</p>
              <div className="mt-2 flex items-center gap-3">
                <code className="rounded-lg bg-muted px-3 py-2 font-mono text-sm">{sent.referenceId}</code>
                <button
                  onClick={copyReference}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                  aria-label="Copy reference ID"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Received {readable}. Quote this ID if you need to follow up.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => setSent(null)}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-glow-navy"
              >
                Send another message
              </button>
              <Link
                to="/"
                className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-muted"
              >
                Back to home
              </Link>
            </div>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Get in touch.</h1>
        <p className="mt-6 text-base text-muted-foreground">
          We'd love your feedback on schemes, corrections, or new services to cover. Drop us a note and we'll get back within 2 working days.
        </p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-4" noValidate>
          <input
            className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron disabled:opacity-60"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            disabled={submitting}
            required
          />
          <input
            className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron disabled:opacity-60"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={254}
            disabled={submitting}
            required
          />
          <textarea
            className="min-h-32 w-full rounded-2xl border border-border bg-card px-5 py-4 text-sm outline-none focus:border-saffron disabled:opacity-60"
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={4000}
            disabled={submitting}
            required
          />
          {error && (
            <p className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:shadow-glow-navy disabled:opacity-70"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? "Sending…" : "Send message →"}
          </button>
          <p className="pt-1 text-xs text-muted-foreground">
            Prefer to write directly? Email us at{" "}
            <a href={`mailto:${DEVELOPER_EMAIL}`} className="underline">{DEVELOPER_EMAIL}</a>.
          </p>
        </form>
      </section>
    </PageShell>
  );
}
