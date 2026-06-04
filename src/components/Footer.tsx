import { Link } from "@tanstack/react-router";
import { AshokaChakra } from "./AshokaWatermark";

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border/60 bg-background/40 backdrop-blur-sm">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-gradient">
              <AshokaChakra className="h-6 w-6 text-saffron" />
            </span>
            <span className="text-base font-semibold tracking-tight">ApplyWise</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Your premium guide to Government of India schemes, documents and citizen services — built with clarity and care.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Explore</h4>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li><Link to="/services" className="hover:text-foreground">Services</Link></li>
            <li><Link to="/eligibility" className="hover:text-foreground">Eligibility</Link></li>
            <li><Link to="/news" className="hover:text-foreground">News</Link></li>
            <li><Link to="/faq" className="hover:text-foreground">FAQs</Link></li>
            <li><Link to="/about" className="hover:text-foreground">About</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Legal</h4>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li><Link to="/disclaimer" className="hover:text-foreground">Disclaimer</Link></li>
            <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <p>© 2026 Copyright All Rights Reserved by Raghav Ventures</p>
          <p className="opacity-70">ApplyWise is an independent guidance platform — not affiliated with the Government of India.</p>
        </div>
      </div>
    </footer>
  );
}
