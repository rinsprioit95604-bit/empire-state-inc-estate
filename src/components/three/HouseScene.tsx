"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { HouseModel, type Night, type Progress } from "./HouseModel";

type Mode = "hero" | "scroll";

function CameraRig({ mode, progressRef }: { mode: Mode; progressRef: Progress }) {
  const { camera, pointer } = useThree();
  const t = useRef(0);
  const target = mode === "hero" ? new THREE.Vector3(-8.5, 3.4, 0) : new THREE.Vector3(1.5, 2.4, 0);
  useFrame((_, dt) => {
    t.current += dt;
    let angle: number;
    let radius: number;
    let height: number;
    if (mode === "hero") {
      // slow, subtle orbit + pointer parallax
      angle = 0.42 + Math.sin(t.current * 0.07) * 0.12 + pointer.x * 0.05;
      radius = 50 - Math.min(1, progressRef.current) * 3;
      height = 9.5 + pointer.y * 0.8;
    } else {
      // scroll mode: swing from a top-down "plan" view to an eye-level hero shot
      const p = progressRef.current;
      angle = 0.15 + p * 0.5;
      radius = 50 - p * 12;
      height = 36 - p * 26;
    }
    const desired = new THREE.Vector3(target.x + Math.sin(angle) * radius, height, target.z + Math.cos(angle) * radius);
    camera.position.lerp(desired, mode === "hero" ? 0.04 : 0.12);
    camera.lookAt(target);
  });
  return null;
}

function HeroIntro({ progressRef }: { progressRef: Progress }) {
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (start.current === null) start.current = clock.elapsedTime;
    const e = clock.elapsedTime - start.current;
    progressRef.current = Math.min(1, e / 4.2); // the one orchestrated moment: drafts, then builds
  });
  return null;
}

const DAY = { sky: new THREE.Color("#e4edf7"), ground: new THREE.Color("#7c8a62"), sun: new THREE.Color("#fff3df"), fog: new THREE.Color("#e6ebf0") };
const DUSK = { sky: new THREE.Color("#b9c8e0"), ground: new THREE.Color("#2a3322"), sun: new THREE.Color("#ffd2a1"), fog: new THREE.Color("#1a2130") };

/** Cross-fades lighting between daytime (light theme) and dusk (dark theme). */
function ThemeLights({ nightRef, targetRef }: { nightRef: Night; targetRef: React.MutableRefObject<number> }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  useFrame((state, dt) => {
    nightRef.current += (targetRef.current - nightRef.current) * Math.min(1, dt * 2.5);
    const n = nightRef.current;
    if (hemi.current) {
      hemi.current.color.lerpColors(DAY.sky, DUSK.sky, n);
      hemi.current.groundColor.lerpColors(DAY.ground, DUSK.ground, n);
      hemi.current.intensity = 1.7 - 0.6 * n;
    }
    if (sun.current) {
      sun.current.color.lerpColors(DAY.sun, DUSK.sun, n);
      sun.current.intensity = 3.1 - 0.7 * n;
      sun.current.position.set(-14 + 4 * (1 - n), 16 + 8 * (1 - n), 10);
    }
    const fog = state.scene.fog;
    if (fog instanceof THREE.Fog) {
      fog.color.lerpColors(DAY.fog, DUSK.fog, n);
      fog.far = 120 + 60 * (1 - n);
    }
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#b9c8e0", "#2a3322", 1.1]} />
      <directionalLight
        ref={sun}
        position={[-14, 16, 10]}
        intensity={2.4}
        color="#ffd2a1"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0005}
      />
    </>
  );
}

export default function HouseScene({ mode = "hero", progressRef: external }: { mode?: Mode; progressRef?: Progress }) {
  const internal = useRef(0);
  const progressRef = external ?? internal;
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Scroll mode sits on the navy blueprint panel, so it always uses dusk lighting.
  const nightTarget = useRef(mode === "scroll" ? 1 : 0);
  const nightRef = useRef(mode === "scroll" ? 1 : 0);

  useEffect(() => {
    if (mode === "scroll") return;
    const isDark = document.documentElement.classList.contains("dark");
    nightTarget.current = isDark ? 1 : 0;
    nightRef.current = nightTarget.current;
    const onTheme = (e: Event) => { nightTarget.current = (e as CustomEvent).detail.dark ? 1 : 0; };
    window.addEventListener("esi:theme", onTheme);
    return () => window.removeEventListener("esi:theme", onTheme);
  }, [mode]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas
        frameloop={visible ? "always" : "never"}
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [10, 9, 38], fov: 32, near: 0.5, far: 200 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.25;
        }}
      >
        <fog attach="fog" args={["#1a2130", 55, 120]} />
        <ThemeLights nightRef={nightRef} targetRef={nightTarget} />
        <ambientLight intensity={0.25} />
        <HouseModel progressRef={progressRef} nightRef={nightRef} />
        {mode === "hero" && <HeroIntro progressRef={progressRef} />}
        <CameraRig mode={mode} progressRef={progressRef} />
      </Canvas>
    </div>
  );
}
