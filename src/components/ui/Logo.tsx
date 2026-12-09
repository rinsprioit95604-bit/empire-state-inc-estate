/**
 * Empire State Inc. mark: a gable roofline drawn as a single drafting stroke over three
 * stacked beams (which also read as an "E"). Works at favicon size because it is pure geometry.
 */
export function LogoMark({ className = "h-9 w-9", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M5 21 24 6l19 15" fill="none" stroke="#C5A46D" strokeWidth="3" strokeLinecap="square" />
      <rect x="12" y="22" width="24" height="3.4" fill="currentColor" />
      <rect x="12" y="29.3" width="17" height="3.4" fill="currentColor" />
      <rect x="12" y="36.6" width="24" height="3.4" fill="currentColor" />
      <rect x="12" y="22" width="3.4" height="18" fill="currentColor" />
    </svg>
  );
}

export function Logo({ variant = "light", compact = false }: { variant?: "light" | "dark"; compact?: boolean }) {
  const text = variant === "light" ? "text-warm" : "text-charcoal";
  return (
    <span className={`inline-flex items-center gap-2.5 ${text}`}>
      <LogoMark className="h-9 w-9 shrink-0" />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[1.28rem] font-semibold tracking-[-0.01em]">Empire State Inc.</span>
          <span className={`mt-1 block text-[0.7rem] font-semibold tracking-[0.06em] ${variant === "light" ? "text-gold" : "text-gold-deep"}`}>
            Construction &amp; Remodeling
          </span>
        </span>
      )}
    </span>
  );
}
