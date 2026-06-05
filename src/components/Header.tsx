import { Link } from "@tanstack/react-router";
import { AshokaChakra } from "./AshokaWatermark";
import { GlobalSearch } from "./GlobalSearch";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-primary-gradient shadow-glow-navy">
            <AshokaChakra className="h-6 w-6 text-saffron" spokes={24} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight text-foreground">ApplyWise</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:block">Citizen Guidance</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {[
            { to: "/services", label: "Services" },
            { to: "/exams", label: "Exams" },
            { to: "/eligibility", label: "Eligibility" },
            { to: "/news", label: "News" },
            { to: "/faq", label: "FAQs" },
            { to: "/about", label: "About" },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <GlobalSearch />
          <Link
            to="/eligibility"
            className="hidden rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-all hover:shadow-glow-navy hover:-translate-y-0.5 lg:inline-flex"
          >
            Check Eligibility
          </Link>
        </div>
      </div>
    </header>
  );
}
