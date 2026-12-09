"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Scene, type SceneKind } from "@/components/gallery/Scene";

/**
 * Before/after comparison with a cinematic auto-sweep when it first scrolls into view
 * (stops as soon as the visitor touches it). Fully keyboard accessible (native range input).
 * Pass `before`/`after` image URLs once real photographs exist; otherwise illustrated scenes render.
 */
export function BeforeAfterSlider({
  label, kind = "kitchen", palette = 0, before, after, autoplay = true, className = "",
}: {
  label: string; kind?: SceneKind; palette?: number; autoplay?: boolean; className?: string;
  before?: { src: string; alt: string }; after?: { src: string; alt: string };
}) {
  const [pos, setPos] = useState(50);
  const [moving, setMoving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const raf = useRef(0);

  const fromPointer = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const stop = () => {
    touched.current = true;
    cancelAnimationFrame(raf.current);
    setMoving(false);
  };

  // One orchestrated sweep: 50 → 12 → 88 → 50 when first visible.
  useEffect(() => {
    const el = box.current;
    if (!el || !autoplay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const keys = [50, 12, 88, 50];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || touched.current) return;
      io.disconnect();
      const start = performance.now();
      const seg = 1100;
      setMoving(true);
      const tick = (now: number) => {
        if (touched.current) return;
        const t = (now - start) / seg;
        const i = Math.min(keys.length - 2, Math.floor(t));
        const f = Math.min(1, t - i);
        const ease = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
        setPos(keys[i] + (keys[i + 1] - keys[i]) * ease);
        if (t < keys.length - 1) raf.current = requestAnimationFrame(tick);
        else setMoving(false);
      };
      raf.current = requestAnimationFrame(tick);
    }, { threshold: 0.55 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf.current); };
  }, [autoplay]);

  return (
    <figure className={className}>
      <div ref={box}
        className="group relative aspect-[4/3] select-none overflow-hidden rounded-sm bg-night touch-pan-y has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-gold has-[input:focus-visible]:ring-offset-2"
        onPointerDown={(e) => { stop(); fromPointer(e.clientX); }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e.clientX)}>
        {/* eslint-disable @next/next/no-img-element */}
        {after ? <img src={after.src} alt={after.alt} className="absolute inset-0 h-full w-full object-cover" />
          : <Scene kind={kind} palette={palette} state="after" className="absolute inset-0 h-full w-full" />}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {before ? <img src={before.src} alt={before.alt} className="absolute inset-0 h-full w-full object-cover" />
            : <Scene kind={kind} palette={palette} state="before" className="absolute inset-0 h-full w-full saturate-[.85]" />}
        </div>
        {/* eslint-enable @next/next/no-img-element */}

        {/* Scan line with glow + sparks while sweeping */}
        <div className="pointer-events-none absolute inset-y-0 w-px bg-gold shadow-[0_0_18px_4px_rgba(197,164,109,.55)]" style={{ left: `${pos}%` }}>
          {moving && <span className="esi-sparks absolute inset-y-0 left-0 w-6 -translate-x-1/2" aria-hidden />}
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-night/90 text-gold shadow-lg backdrop-blur transition-transform duration-300 group-hover:scale-110">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 4 2 9l4 5M12 4l4 5-4 5" /></svg>
          </span>
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-xs bg-night/75 px-2 py-1 text-xs font-semibold text-snow transition-opacity" style={{ opacity: pos > 14 ? 1 : 0 }}>Before</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-xs bg-night/75 px-2 py-1 text-xs font-semibold text-snow transition-opacity" style={{ opacity: pos < 86 ? 1 : 0 }}>After</span>
        {!after && <span className="pointer-events-none absolute bottom-3 left-3 rounded-xs border border-dashed border-snow/60 bg-night/60 px-2 py-0.5 text-[0.7rem] font-semibold text-snow">Illustration</span>}
        <input type="range" min={0} max={100} value={Math.round(pos)} onChange={(e) => { stop(); setPos(Number(e.target.value)); }}
          aria-label={`${label}: drag to compare before and after`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <figcaption className="mt-3 text-sm text-muted">{label}</figcaption>
    </figure>
  );
}
