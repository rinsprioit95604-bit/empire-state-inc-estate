"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { galleryCategories, galleryItems, type GalleryItem } from "@/content/gallery";
import { Scene } from "./Scene";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";

/**
 * Filterable before/after gallery.
 *  - Cards "develop" from blueprint to full colour as they scroll into view (staggered).
 *  - Hover/focus a card: a gold scan line wipes across revealing the "before".
 *  - Click: lightbox with an auto-sweeping comparison slider, prev/next and arrow-key navigation.
 */
export function TransformationGallery({ limit }: { limit?: number }) {
  const [cat, setCat] = useState<(typeof galleryCategories)[number]>("All");
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const items = galleryItems.filter((g) => cat === "All" || g.category === cat).slice(0, limit);

  return (
    <>
      {!limit && (
        <div role="group" aria-label="Filter transformations" className="flex flex-wrap gap-2">
          {galleryCategories.map((c) => {
            const count = c === "All" ? galleryItems.length : galleryItems.filter((g) => g.category === c).length;
            return (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
                className={`relative rounded-xs border px-4 py-2 text-sm font-semibold transition-colors ${cat === c ? "border-fg text-canvas" : "border-line text-fg hover:border-fg"}`}>
                {cat === c && <motion.span layoutId="gallery-chip" className="absolute inset-0 -z-0 rounded-xs bg-fg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">{c} <span className="opacity-60">{count}</span></span>
              </button>
            );
          })}
        </div>
      )}

      <LayoutGroup>
        <motion.ul layout={!reduce} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {items.map((g, i) => (
              <motion.li key={g.id} layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.1, 1] }}>
                <GalleryCard item={g} index={i} onOpen={() => setOpenIdx(galleryItems.indexOf(g))} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>

      <AnimatePresence>
        {openIdx !== null && (
          <Lightbox index={openIdx} onClose={() => setOpenIdx(null)} onNav={(d) => setOpenIdx((i) => (i === null ? null : (i + d + galleryItems.length) % galleryItems.length))} />
        )}
      </AnimatePresence>
    </>
  );
}

function GalleryCard({ item, index, onOpen }: { item: GalleryItem; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [developed, setDeveloped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: show final state immediately
      setDeveloped(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { window.setTimeout(() => setDeveloped(true), (index % 3) * 140); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [index]);

  return (
    <button ref={ref} type="button" onClick={onOpen} aria-label={`${item.title} — open before and after comparison`}
      className="group block w-full text-left focus-visible:outline-none">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-night ring-gold ring-offset-2 ring-offset-canvas group-focus-visible:ring-2">
        <div className={`absolute inset-0 transition-[filter,transform] duration-[1200ms] ease-[cubic-bezier(.2,.7,.1,1)] group-hover:scale-[1.04] ${developed ? "" : "grayscale sepia-[.35] hue-rotate-[175deg] brightness-[.7]"}`}>
          <Scene kind={item.kind} palette={item.palette} state="after" className="absolute inset-0 h-full w-full" />
          {/* "before" revealed by a wipe on hover / focus */}
          <div className="absolute inset-0 [clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-700 ease-[cubic-bezier(.2,.7,.1,1)] group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:[clip-path:inset(0_0_0_0)]">
            <Scene kind={item.kind} palette={item.palette} state="before" className="absolute inset-0 h-full w-full" />
          </div>
        </div>
        {/* Blueprint linework overlay that fades as the card "develops" */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-[1200ms] ${developed ? "opacity-0" : "opacity-100"}`}
          style={{ backgroundImage: "linear-gradient(rgba(197,164,109,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(197,164,109,.35) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        {/* Gold scan line that travels with the wipe */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gold opacity-0 shadow-[0_0_16px_4px_rgba(197,164,109,.6)] transition-[left,opacity] duration-700 ease-[cubic-bezier(.2,.7,.1,1)] group-hover:left-full group-hover:opacity-100" />
        <span className="absolute left-3 top-3 rounded-xs bg-night/75 px-2 py-1 text-xs font-semibold text-snow">
          <span className="group-hover:hidden">After</span><span className="hidden group-hover:inline">Before</span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-xs border border-dashed border-snow/60 bg-night/60 px-2 py-0.5 text-[0.7rem] font-semibold text-snow">Illustration</span>
        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-gold text-night opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h10M8 3v10" /></svg>
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <span className="font-display text-lg group-hover:text-accent-fg">{item.title}</span>
        <span className="shrink-0 text-xs text-muted">{item.category}</span>
      </div>
    </button>
  );
}

function Lightbox({ index, onClose, onNav }: { index: number; onClose: () => void; onNav: (d: number) => void }) {
  const item = galleryItems[index];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    opener.current = document.activeElement;
    closeBtn.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && !(e.target instanceof HTMLInputElement)) onNav(1);
      if (e.key === "ArrowLeft" && !(e.target instanceof HTMLInputElement)) onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose, onNav]);

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={`${item.title} before and after`}
      className="band-dark fixed inset-0 z-[80] overflow-y-auto bg-night/95 p-4 backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <div className="mx-auto flex min-h-full w-full max-w-[min(64rem,calc((100svh-15rem)*4/3))] flex-col justify-center" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-4 text-fg">
          <span className="text-sm text-muted">{index + 1} / {galleryItems.length}</span>
          <button ref={closeBtn} type="button" onClick={onClose} className="btn btn-outline-light !min-h-10 !py-2 text-sm">Close</button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={item.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
            <BeforeAfterSlider label={`${item.title} (illustration)`} kind={item.kind} palette={item.palette} />
            <div className="mt-4 grid gap-6 text-fg md:grid-cols-3">
              <div className="md:col-span-2">
                <h2 className="font-display text-2xl">{item.title}</h2>
                <p className="mt-1 text-sm text-muted">{item.category}. Illustrated concept — not a completed Empire State Inc. project.</p>
              </div>
              <ul className="space-y-1.5 text-sm">
                {item.changes.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-gold" />{c}</li>)}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex justify-between">
          <button type="button" onClick={() => onNav(-1)} className="btn btn-outline-light">Previous</button>
          <button type="button" onClick={() => onNav(1)} className="btn btn-gold">Next transformation</button>
        </div>
      </div>
    </motion.div>
  );
}
