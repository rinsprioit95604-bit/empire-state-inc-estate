"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { photoCategories, photos, type Photo, type PhotoCategory } from "@/content/photos";
import { PhotoCredit, StockPhoto } from "./StockPhoto";

type Sort = "featured" | "category" | "az";

/**
 * Gallery with a filter sidebar (category checkboxes with counts), sort and view controls,
 * masonry or grid view, hover zoom with caption, and a keyboard-friendly lightbox.
 */
export function PhotoGallery({ initial = [] as PhotoCategory[], compact = false, limit }: { initial?: PhotoCategory[]; compact?: boolean; limit?: number }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<PhotoCategory[]>(initial);
  const [sort, setSort] = useState<Sort>("featured");
  const [view, setView] = useState<"masonry" | "grid">("masonry");
  const [open, setOpen] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const list = useMemo(() => {
    let l = photos.filter((p) => selected.length === 0 || selected.includes(p.category));
    if (sort === "category") l = [...l].sort((a, b) => photoCategories.indexOf(a.category) - photoCategories.indexOf(b.category));
    if (sort === "az") l = [...l].sort((a, b) => a.alt.localeCompare(b.alt));
    return limit ? l.slice(0, limit) : l;
  }, [selected, sort, limit]);

  const toggle = (c: PhotoCategory) => setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const count = (c: PhotoCategory) => photos.filter((p) => p.category === c).length;

  const grid = (
    <div>
      {!compact && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-muted" aria-live="polite">{list.length} photos</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-outline-light !min-h-10 !py-2 text-sm lg:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((v) => !v)}>
              Filter{selected.length ? ` (${selected.length})` : ""}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !min-h-10 !w-auto !py-1.5 text-sm">
                <option value="featured">Featured</option>
                <option value="category">Category</option>
                <option value="az">A–Z</option>
              </select>
            </label>
            <div role="group" aria-label="View as" className="flex overflow-hidden rounded-xs border border-line">
              {(["masonry", "grid"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                  className={`px-3 py-2 text-sm capitalize ${view === v ? "bg-fg text-canvas" : "hover:bg-surface"}`}>{v}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <p className="rounded-sm border border-dashed border-line p-8 text-muted">No photos match these filters. <button type="button" className="underline" onClick={() => setSelected([])}>Clear filters</button></p>
      ) : (
        <ul className={view === "masonry" && !compact ? "columns-1 gap-4 sm:columns-2 xl:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
          <AnimatePresence initial={false}>
            {list.map((p, i) => (
              <motion.li key={p.id} layout={!reduce && view === "grid"}
                initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: reduce ? 0 : Math.min(i, 8) * 0.04, ease: [0.2, 0.7, 0.1, 1] }}>
                <PhotoCard photo={p} tall={view === "masonry" && !compact && !!p.tall} onOpen={() => setOpen(photos.indexOf(p))} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );

  return (
    <>
      {compact ? grid : (
        <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
          <aside className={`${filtersOpen ? "block" : "hidden"} lg:block`} aria-label="Gallery filters">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-baseline justify-between">
                <h2 className="font-sans text-sm font-semibold">Project type</h2>
                {selected.length > 0 && <button type="button" className="text-sm underline" onClick={() => setSelected([])}>Clear all</button>}
              </div>
              <ul className="mt-4 space-y-2.5">
                {photoCategories.map((c) => (
                  <li key={c}>
                    <label className="flex cursor-pointer items-center justify-between gap-3 text-[0.95rem]">
                      <span className="flex items-center gap-3">
                        <input type="checkbox" checked={selected.includes(c)} onChange={() => toggle(c)} className="h-4 w-4 accent-[#8a6d3b]" />
                        {c}
                      </span>
                      <span className="text-xs text-muted">{count(c)}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="mt-8 rounded-sm border border-line bg-surface p-5">
                <p className="font-semibold">Planning something like this?</p>
                <p className="mt-1 text-sm text-muted">Tell us about your project and we&apos;ll schedule a free consultation.</p>
                <Link href="/estimate" className="btn btn-gold mt-4 w-full !min-h-10 text-sm">Get a free estimate</Link>
              </div>
            </div>
          </aside>
          {grid}
        </div>
      )}

      <AnimatePresence>
        {open !== null && <Lightbox index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((i) => (i === null ? null : (i + d + photos.length) % photos.length))} />}
      </AnimatePresence>
    </>
  );
}

function PhotoCard({ photo, tall, onOpen }: { photo: Photo; tall: boolean; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label={`View larger: ${photo.alt}`}
      className="group relative block w-full overflow-hidden rounded-sm bg-canvas-alt text-left ring-gold ring-offset-2 ring-offset-canvas focus-visible:outline-none focus-visible:ring-2">
      <StockPhoto photo={photo} aspect={tall ? [4, 5] : [4, 3]} className={`w-full transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.1,1)] group-hover:scale-[1.06] ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`} />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-4 text-snow transition-transform duration-500 group-hover:translate-y-0">
        <span className="block text-xs font-semibold text-gold">{photo.category}</span>
        <span className="mt-1 block text-sm leading-snug">{photo.alt}</span>
      </span>
      <span className="pointer-events-none absolute left-3 top-3 rounded-xs bg-night/70 px-2 py-0.5 text-[0.7rem] font-semibold text-snow">Inspiration photo</span>
      <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-gold text-night opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100" aria-hidden>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" /></svg>
      </span>
    </button>
  );
}

function Lightbox({ index, onClose, onNav }: { index: number; onClose: () => void; onNav: (d: number) => void }) {
  const p = photos[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [onClose, onNav]);

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={p.alt} className="band-dark fixed inset-0 z-[80] flex flex-col bg-night/95 p-4 backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <div className="flex items-center justify-between text-fg" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm text-muted">{index + 1} / {photos.length} · {p.category}</span>
        <button ref={closeRef} type="button" onClick={onClose} className="btn btn-outline-light !min-h-10 !py-2 text-sm">Close</button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => onNav(-1)} aria-label="Previous photo" className="absolute left-0 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-night/70 text-fg hover:border-gold">‹</button>
        <AnimatePresence mode="wait">
          <motion.div key={p.id} className="max-h-full" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <StockPhoto photo={p} priority sizes="100vw" className="max-h-[72svh] w-auto max-w-full rounded-sm" />
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={() => onNav(1)} aria-label="Next photo" className="absolute right-0 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-night/70 text-fg hover:border-gold">›</button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-fg" onClick={(e) => e.stopPropagation()}>
        <p>{p.alt}. <span className="text-muted"><PhotoCredit photo={p} /> — not an Empire State Inc. project.</span></p>
        <Link href="/estimate" className="btn btn-gold !min-h-10 !py-2 text-sm">Start a project like this</Link>
      </div>
    </motion.div>
  );
}
