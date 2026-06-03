export function AshokaChakra({ className = "", spokes = 24 }: { className?: string; spokes?: number }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="100" cy="100" r="14" fill="none" stroke="currentColor" strokeWidth="3" />
      {Array.from({ length: spokes }).map((_, i) => (
        <line
          key={i}
          x1="100"
          y1="100"
          x2="100"
          y2="14"
          stroke="currentColor"
          strokeWidth="1.5"
          transform={`rotate(${(360 / spokes) * i} 100 100)`}
        />
      ))}
    </svg>
  );
}

export function AshokaWatermark() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-india-gradient"
    >
      <div className="absolute inset-0 bg-hero-gradient" />
      <AshokaChakra className="absolute -right-32 top-1/3 w-[640px] text-navy/[0.04] animate-chakra" />
      <AshokaChakra className="absolute -left-40 -bottom-40 w-[520px] text-india-green/[0.05]" spokes={24} />
      {/* grain */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/></svg>\")",
        }}
      />
    </div>
  );
}
