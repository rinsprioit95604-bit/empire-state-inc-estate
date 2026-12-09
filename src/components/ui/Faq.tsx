/** Accessible FAQ list built on native <details> (keyboard and screen-reader friendly, no JS). */
export function Faq({ items, dark = false }: { items: { q: string; a: string }[]; dark?: boolean }) {
  return (
    <div className={`divide-y border-y ${dark ? "divide-line-dark border-line-dark" : "divide-line border-line"}`}>
      {items.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-semibold [&::-webkit-details-marker]:hidden">
            <span>{f.q}</span>
            <span aria-hidden className="relative h-4 w-4 shrink-0">
              <span className="absolute left-0 top-1/2 h-px w-4 bg-gold-deep" />
              <span className="absolute left-1/2 top-0 h-4 w-px bg-gold-deep transition-transform duration-300 group-open:scale-y-0" />
            </span>
          </summary>
          <p className={`pb-6 pr-10 ${dark ? "text-warm/70" : "text-stone-dark"}`}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
