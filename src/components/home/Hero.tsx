"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HouseStill } from "@/components/three/HouseStill";
import { PhoneLink } from "@/components/ui/PhoneLink";

const HouseScene = dynamic(() => import("@/components/three/HouseScene"), { ssr: false });

/** Decide once, on the client, whether this device should get the live 3D scene. */
function useCanRender3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory < 4;
    const saveData = nav.connection?.saveData === true;
    const small = window.innerWidth < 640;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the browser
    setOk(webgl && !reduce && !lowMem && !saveData && !small);
  }, []);
  return ok;
}

export function Hero() {
  const live = useCanRender3D();
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: [0.2, 0.7, 0.1, 1] as const } };

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-canvas text-fg" aria-labelledby="hero-title">
      <div className="hero-sky absolute inset-0 -z-10">
        <HouseStill className={`h-full w-full transition-opacity duration-700 max-sm:translate-y-[30%] ${live ? "opacity-0" : "opacity-100 max-sm:opacity-70"}`} />
        {live && <HouseScene mode="hero" />}
        {/* legibility gradient behind the copy */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-canvas from-0% via-canvas/75 via-30% to-transparent to-60% max-sm:hidden" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-canvas from-0% via-canvas/90 via-55% to-transparent to-80% sm:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-canvas to-transparent" />
      </div>

      <div className="container-x flex min-h-[100svh] flex-col justify-start pb-[38vh] pt-28 sm:justify-end sm:pb-16 sm:pt-32 md:pb-24">
        <motion.p {...rise(0.1)} className="dimension max-w-md">Serving homeowners across Indiana</motion.p>
        <motion.h1 {...rise(0.2)} id="hero-title" className="t-hero mt-6 max-w-[13ch] text-fg">
          Transforming Houses Into Dream Homes.
        </motion.h1>
        <motion.p {...rise(0.35)} className="t-lead mt-6 max-w-xl text-fg/80">
          Your trusted partner for home construction, remodeling and renovation in Indiana.
        </motion.p>
        <motion.div {...rise(0.5)} className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href="/estimate" className="btn btn-gold">Request Free Estimate</Link>
          <Link href="/projects" className="btn btn-outline-light">View Our Projects</Link>
          <PhoneLink className="btn text-fg/85 hover:text-accent-fg max-sm:hidden" label="Call our team" />
        </motion.div>
        <p className="mt-6 text-xs text-fg/45 sm:mt-10">3D rendering for illustration.</p>
      </div>
    </section>
  );
}
