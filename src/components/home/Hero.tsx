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
    <section className="on-dark relative isolate min-h-[100svh] overflow-hidden bg-ink text-warm" aria-labelledby="hero-title">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_75%_30%,#2b3546_0%,#161c27_55%,#101319_100%)]">
        <HouseStill className={`h-full w-full transition-opacity duration-700 max-sm:translate-y-[22%] ${live ? "opacity-0" : "opacity-100 max-sm:opacity-45"}`} />
        {live && <HouseScene mode="hero" />}
        {/* legibility gradient behind the copy */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#101319_0%,rgba(16,19,25,.78)_30%,rgba(16,19,25,.1)_58%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="container-x flex min-h-[100svh] flex-col justify-end pb-16 pt-32 md:pb-24">
        <motion.p {...rise(0.1)} className="dimension max-w-md">Indianapolis, Carmel, Fishers &amp; Noblesville</motion.p>
        <motion.h1 {...rise(0.2)} id="hero-title" className="t-hero mt-6 max-w-[13ch] text-warm">
          Transforming Houses Into Dream Homes.
        </motion.h1>
        <motion.p {...rise(0.35)} className="t-lead mt-6 max-w-xl text-warm/80">
          Your trusted partner for home construction, remodeling and renovation in Indiana.
        </motion.p>
        <motion.div {...rise(0.5)} className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/estimate" className="btn btn-gold">Request Free Estimate</Link>
          <Link href="/projects" className="btn btn-outline-light">View Our Projects</Link>
          <PhoneLink className="btn text-warm/85 hover:text-gold" label="Call our team" />
        </motion.div>
        <p className="mt-10 text-xs text-warm/45">3D rendering for illustration.</p>
      </div>
    </section>
  );
}
