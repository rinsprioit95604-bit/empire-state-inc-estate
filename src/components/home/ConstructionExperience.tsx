"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HouseStill } from "@/components/three/HouseStill";

const HouseScene = dynamic(() => import("@/components/three/HouseScene"), { ssr: false });

const stages = [
  { at: 0, title: "Blueprint", body: "Every project starts on paper: measurements, structure, permits and a budget you can read line by line." },
  { at: 0.42, title: "Construction", body: "Foundation, framing, roof and systems go in on a schedule coordinated by one project lead." },
  { at: 0.8, title: "Completed home", body: "Finishes, lighting and landscaping come together, followed by a final walkthrough with you." },
];

/**
 * Scroll-scrubbed Blueprint → Construction → Completed Luxury Home.
 * The section is pinned with CSS `position: sticky` (no scroll hijacking); progress is derived from
 * how far the visitor has scrolled through it. Mounts the 3D canvas only when near the viewport.
 */
export function ConstructionExperience() {
  const section = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [mount3d, setMount3d] = useState(false);
  const [allow3d, setAllow3d] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 640;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the browser
    setAllow3d(!reduce && !small);
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setMount3d(true), { rootMargin: "400px" });
    io.observe(el);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
        progressRef.current = p;
        const s = stages.reduce((acc, st, i) => (p >= st.at ? i : acc), 0);
        setStage((prev) => (prev === s ? prev : s));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} className="on-dark relative h-[280vh] bg-ink text-warm" aria-labelledby="experience-title">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden md:flex-row">
        <div className="blueprint-grid relative order-2 h-[55svh] md:order-1 md:h-full md:w-[62%]">
          {allow3d && mount3d ? <HouseScene mode="scroll" progressRef={progressRef} /> : <HouseStill className="absolute inset-0 h-full w-full opacity-90" />}
          <div className="absolute bottom-4 left-4 text-xs text-warm/50">Interactive rendering for illustration</div>
        </div>
        <div className="order-1 flex flex-1 flex-col justify-center px-6 pt-24 pb-6 md:order-2 md:px-12 md:pt-0">
          <p className="dimension">From plan to finished home</p>
          <h2 id="experience-title" className="t-h2 mt-5 max-w-md">Watch a home take shape.</h2>
          <ol className="mt-8 space-y-6" aria-label="Construction stages">
            {stages.map((s, i) => (
              <li key={s.title} aria-current={stage === i ? "step" : undefined}
                className={`relative border-l pl-5 transition-colors duration-500 ${stage === i ? "border-gold" : "border-line-dark"}`}>
                <span className={`block text-sm font-semibold ${stage === i ? "text-gold" : "text-warm/45"}`}>Stage {i + 1}</span>
                <span className={`mt-1 block font-display text-xl ${stage === i ? "text-warm" : "text-warm/55"}`}>{s.title}</span>
                <p className={`mt-1 max-w-sm text-[0.95rem] transition-opacity duration-500 ${stage === i ? "opacity-100 text-warm/75" : "opacity-50 text-warm/50"}`}>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
