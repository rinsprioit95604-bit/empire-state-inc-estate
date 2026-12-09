"use client";

import { useCallback, useRef, useState } from "react";
import { ProjectIllustration } from "@/components/ui/ProjectIllustration";
import type { SampleProject } from "@/content/projects";

/**
 * Before/after comparison. Works with pointer drag, click and keyboard (it is a native range input),
 * so it is fully accessible. Pass real image URLs via `before`/`after` once photos exist.
 */
export function BeforeAfterSlider({
  label, kind = "kitchen", before, after,
}: { label: string; kind?: SampleProject["kind"]; before?: { src: string; alt: string }; after?: { src: string; alt: string } }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);

  const fromPointer = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <figure>
      <div ref={box} className="relative aspect-[4/3] select-none overflow-hidden rounded-sm bg-charcoal touch-pan-y has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-gold has-[input:focus-visible]:ring-offset-2"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); fromPointer(e.clientX); }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e.clientX)}>
        {/* eslint-disable @next/next/no-img-element */}
        {after ? <img src={after.src} alt={after.alt} className="absolute inset-0 h-full w-full object-cover" /> :
          <ProjectIllustration kind={kind} state="after" className="absolute inset-0 h-full w-full" />}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {before ? <img src={before.src} alt={before.alt} className="absolute inset-0 h-full w-full object-cover" /> :
            <ProjectIllustration kind={kind} state="before" className="absolute inset-0 h-full w-full" />}
        </div>
        {/* eslint-enable @next/next/no-img-element */}
        <div className="pointer-events-none absolute inset-y-0 w-px bg-gold" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-ink text-gold">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 4 2 9l4 5M12 4l4 5-4 5" /></svg>
          </span>
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-xs bg-ink/75 px-2 py-1 text-xs font-semibold text-warm">Before</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-xs bg-ink/75 px-2 py-1 text-xs font-semibold text-warm">After</span>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${label}: drag to compare before and after`}
          className="absolute inset-x-0 bottom-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-0" />
      </div>
      <figcaption className="mt-3 text-sm text-stone-dark">{label}</figcaption>
    </figure>
  );
}
