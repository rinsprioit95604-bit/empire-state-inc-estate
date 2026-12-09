"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { sampleProjects, type SampleProject } from "@/content/projects";
import { ProjectIllustration } from "./ProjectIllustration";
import { DemoBadge } from "./DemoNotice";

const filters: { key: "all" | SampleProject["kind"]; label: string }[] = [
  { key: "all", label: "All" }, { key: "exterior", label: "Exteriors" }, { key: "kitchen", label: "Kitchens" },
  { key: "bath", label: "Bathrooms" }, { key: "basement", label: "Basements" }, { key: "deck", label: "Outdoor living" },
];

/** Filterable gallery with an accessible lightbox (Esc closes, focus returns to the trigger). */
export function GalleryGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [open, setOpen] = useState<SampleProject | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const items = sampleProjects.filter((p) => filter === "all" || p.kind === filter);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); trigger.current?.focus(); };
  }, [open]);

  return (
    <>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}
            className={`rounded-xs border px-4 py-2 text-sm font-semibold transition-colors ${filter === f.key ? "border-charcoal bg-charcoal text-warm" : "border-line hover:border-charcoal"}`}>
            {f.label}
          </button>
        ))}
      </div>
      <LayoutGroup>
        <motion.ul layout={!reduce} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {items.map((p) => (
              <motion.li key={p.slug} layout={!reduce} initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}>
                <button type="button" className="group relative block aspect-[4/3] w-full overflow-hidden rounded-sm bg-charcoal text-left"
                  onClick={(e) => { trigger.current = e.currentTarget; setOpen(p); }}>
                  <ProjectIllustration kind={p.kind} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-10 text-warm">
                    <span className="block font-semibold">{p.name}</span><span className="text-sm text-warm/70">{p.city}, IN</span>
                  </span>
                  <DemoBadge className="absolute left-3 top-3 bg-ink/70 text-warm" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>

      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/92 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm"><ProjectIllustration kind={open.kind} className="absolute inset-0 h-full w-full" /></div>
              <div className="mt-4 flex items-start justify-between gap-6 text-warm">
                <div><p className="font-display text-2xl">{open.name}</p><p className="text-warm/70">{open.category}, {open.city}, IN</p></div>
                <button ref={closeBtn} type="button" onClick={() => setOpen(null)} className="btn btn-outline-light !min-h-10">Close</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
