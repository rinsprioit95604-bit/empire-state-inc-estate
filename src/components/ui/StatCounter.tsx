"use client";

import { useEffect, useRef, useState } from "react";

/** Counts up once when scrolled into view. Final value is in the HTML for no-JS and screen readers. */
export function StatCounter({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      setShown(0);
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return (
    <div ref={ref}>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block font-display text-4xl text-charcoal" aria-hidden>{shown}</span>
        <span className="sr-only">{value}</span>
        <span className="mt-1 block text-sm text-stone-dark" aria-hidden>{label}</span>
      </dd>
    </div>
  );
}
