"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Procedural modern suburban house (no external model download → fast first paint).
 * `progressRef` (0→1) drives the construction story:
 *   0.00–0.45  blueprint: parts draft in sequence as gold linework
 *   0.45–0.85  materials fade in (framing → finished)
 *   0.85–1.00  windows and landscape lights warm up
 */
export type Progress = MutableRefObject<number>;
/** 0 = daytime (light theme), 1 = dusk (dark theme); lerped by the scene. */
export type Night = MutableRefObject<number>;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const BLUEPRINT = new THREE.Color("#b8893b");

type PartProps = {
  geometry: THREE.BufferGeometry;
  color: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  order: number; // 0..1 sequence in which the part is drafted
  progressRef: Progress;
  nightRef: Night;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  edges?: boolean;
};

function Part({
  geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], order, progressRef, nightRef,
  roughness = 0.85, metalness = 0, emissive, emissiveIntensity = 0, castShadow = true, receiveShadow = true, edges = true,
}: PartProps) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const edgeGeo = useMemo(() => (edges ? new THREE.EdgesGeometry(geometry, 20) : null), [geometry, edges]);

  useFrame(() => {
    const p = progressRef.current;
    const start = order * 0.32;
    const draft = smooth(start, start + 0.13, p);
    const solid = smooth(0.45 + order * 0.12, 0.8 + order * 0.05, p);
    if (group.current) {
      group.current.visible = draft > 0.001;
      group.current.scale.y = 0.02 + 0.98 * draft;
    }
    if (mat.current) {
      mat.current.opacity = solid;
      mat.current.transparent = solid < 0.999;
      mat.current.depthWrite = solid > 0.5;
      if (emissive) mat.current.emissiveIntensity = emissiveIntensity * smooth(0.85, 1, p) * (0.12 + 0.88 * nightRef.current);
    }
    if (mesh.current) mesh.current.castShadow = castShadow && solid > 0.6;
    if (lineMat.current) lineMat.current.opacity = (1 - smooth(0.6, 0.95, p)) * 0.95;
  });

  return (
    <group ref={group} position={position} rotation={rotation}>
      <mesh ref={mesh} geometry={geometry} castShadow={false} receiveShadow={receiveShadow}>
        <meshStandardMaterial ref={mat} color={color} roughness={roughness} metalness={metalness}
          emissive={emissive ?? "#000000"} emissiveIntensity={0} transparent opacity={0} />
      </mesh>
      {edgeGeo && (
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial ref={lineMat} color={BLUEPRINT} transparent opacity={0.95} />
        </lineSegments>
      )}
    </group>
  );
}

/** Gable roof prism: ridge along X. Origin at the base centre. */
function gableGeometry(width: number, depth: number, height: number, overhang = 0.45) {
  const d = depth / 2 + overhang;
  const shape = new THREE.Shape();
  shape.moveTo(-d, 0);
  shape.lineTo(0, height);
  shape.lineTo(d, 0);
  shape.lineTo(-d, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: width + overhang * 2, bevelEnabled: false });
  geo.translate(0, 0, -(width + overhang * 2) / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Box with its origin at the base (so scale.y "grows" it from the ground). */
const box = (w: number, h: number, d: number) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return g;
};

export function HouseModel({ progressRef, nightRef }: { progressRef: Progress; nightRef: Night }) {
  const g = useMemo(() => {
    return {
      foundation: box(11.2, 0.5, 8.2),
      mainBody: box(10.6, 3.2, 7.6),
      upper: box(7.4, 2.8, 7.6),
      mainRoof: gableGeometry(7.4, 7.6, 2.6),
      lowerRoof: box(11.4, 0.28, 8.4),
      garage: box(6.4, 3.4, 7),
      garageRoof: box(7, 0.3, 7.6),
      garageDoor: new THREE.PlaneGeometry(4.8, 2.5),
      chimney: box(0.9, 3.2, 0.9),
      windowWide: new THREE.PlaneGeometry(2.6, 1.9),
      windowTall: new THREE.PlaneGeometry(1.1, 2.1),
      windowUpper: new THREE.PlaneGeometry(1.6, 1.5),
      door: new THREE.PlaneGeometry(1.15, 2.3),
      porchRoof: box(3.4, 0.22, 2),
      column: box(0.22, 2.9, 0.22),
      step: box(3.2, 0.18, 0.9),
      driveway: new THREE.PlaneGeometry(5.4, 11),
      walk: new THREE.PlaneGeometry(1.4, 6.5),
      lawn: new THREE.CircleGeometry(70, 64),
      trunk: box(0.22, 1.4, 0.22),
      crown: new THREE.ConeGeometry(1.1, 3.4, 9),
      roundCrown: new THREE.IcosahedronGeometry(1.25, 1),
      shrub: new THREE.SphereGeometry(0.55, 10, 8),
      lamp: box(0.12, 0.6, 0.12),
    };
  }, []);

  const P = { progressRef, nightRef };
  const siding = "#e9e5dc";
  const darkClad = "#2b2f36";
  const roof = "#24272d";
  const glass = "#1a2230";
  const warmGlow = "#ffcf8a";

  return (
    <group position={[-2.6, 0, 0]}>
      {/* Ground */}
      <Lawn geometry={g.lawn} progressRef={progressRef} nightRef={nightRef} />
      <Part {...P} order={0.02} geometry={g.driveway} color="#8f8b84" rotation={[-Math.PI / 2, 0, 0]} position={[10.8, 0.01, 9]} castShadow={false} edges={false} />
      <Part {...P} order={0.04} geometry={g.walk} color="#a19c93" rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.012, 7.6]} castShadow={false} edges={false} />

      {/* Structure */}
      <Part {...P} order={0.0} geometry={g.foundation} color="#77746e" position={[0, 0, 0]} />
      <Part {...P} order={0.12} geometry={g.mainBody} color={siding} position={[0, 0.5, 0]} />
      <Part {...P} order={0.3} geometry={g.lowerRoof} color={roof} position={[0, 3.7, 0]} />
      <Part {...P} order={0.4} geometry={g.upper} color={darkClad} position={[-1.6, 3.98, 0]} roughness={0.7} />
      <Part {...P} order={0.55} geometry={g.mainRoof} color={roof} position={[-1.6, 6.78, 0]} roughness={0.75} />
      <Part {...P} order={0.62} geometry={g.chimney} color="#4a4038" position={[-4.4, 5.6, -1.6]} />

      {/* Garage wing */}
      <Part {...P} order={0.2} geometry={g.garage} color={siding} position={[8.6, 0.0, 0.3]} />
      <Part {...P} order={0.42} geometry={g.garageRoof} color={roof} position={[8.6, 3.4, 0.3]} />
      <Part {...P} order={0.7} geometry={g.garageDoor} color="#3a3f47" position={[8.6, 1.3, 3.82]} castShadow={false} roughness={0.5} metalness={0.2} />

      {/* Porch */}
      <Part {...P} order={0.5} geometry={g.porchRoof} color={roof} position={[1.2, 3.25, 4.6]} />
      <Part {...P} order={0.45} geometry={g.column} color="#f3efe7" position={[-0.2, 0.36, 5.35]} />
      <Part {...P} order={0.46} geometry={g.column} color="#f3efe7" position={[2.6, 0.36, 5.35]} />
      <Part {...P} order={0.08} geometry={g.step} color="#8a867f" position={[1.2, 0.0, 4.75]} />

      {/* Openings — glow at dusk */}
      <Part {...P} order={0.72} geometry={g.door} color="#5a3b22" position={[1.2, 1.66, 3.81]} castShadow={false} roughness={0.6} />
      {[[-3.2, 2.2], [4.0, 2.2]].map(([x, y], i) => (
        <Part key={`w${i}`} {...P} order={0.75 + i * 0.02} geometry={g.windowWide} color={glass} emissive={warmGlow} emissiveIntensity={1.15}
          position={[x, y, 3.81]} castShadow={false} roughness={0.15} metalness={0.4} />
      ))}
      {[[-3.4, 5.3], [-1.6, 5.3], [0.2, 5.3]].map(([x, y], i) => (
        <Part key={`u${i}`} {...P} order={0.8 + i * 0.02} geometry={g.windowUpper} color={glass} emissive={warmGlow} emissiveIntensity={i === 1 ? 1.4 : 0.8}
          position={[x, y, 3.81]} castShadow={false} roughness={0.15} metalness={0.4} />
      ))}
      <Part {...P} order={0.86} geometry={g.windowTall} color={glass} emissive={warmGlow} emissiveIntensity={1}
        position={[5.31, 2.0, 1.6]} rotation={[0, Math.PI / 2, 0]} castShadow={false} />

      {/* Landscaping */}
      {[[-7.5, 4.5, 1.1], [-9.5, -1.5, 1.35], [15.5, -2, 1.2]].map(([x, z, s], i) => (
        <group key={`t${i}`} position={[x, 0, z]} scale={s}>
          <Part {...P} order={0.9} geometry={g.trunk} color="#3b2b1e" edges={false} />
          <Part {...P} order={0.92} geometry={g.crown} color="#2f4a2d" position={[0, 2.9, 0]} roughness={1} />
        </group>
      ))}
      <group position={[-6.5, 0, 9]} scale={1.2}>
        <Part {...P} order={0.9} geometry={g.trunk} color="#3b2b1e" edges={false} />
        <Part {...P} order={0.93} geometry={g.roundCrown} color="#3d5a33" position={[0, 2.3, 0]} roughness={1} />
      </group>
      {[-4.5, -3.3, -2.1, 4.2, 5.0].map((x, i) => (
        <Part key={`s${i}`} {...P} order={0.88} geometry={g.shrub} color="#344d2e" position={[x, 0.35, 4.6]} roughness={1} edges={false} />
      ))}

      {/* Path lights */}
      {[[0.1, 6], [0.1, 8.6], [2.3, 6], [2.3, 8.6]].map(([x, z], i) => (
        <Part key={`l${i}`} {...P} order={0.95} geometry={g.lamp} color="#1d1d1d" emissive="#ffd9a0" emissiveIntensity={2.2} position={[x, 0, z]} edges={false} castShadow={false} />
      ))}
      <DuskLights progressRef={progressRef} nightRef={nightRef} />
    </group>
  );
}

/** Ground fades in with the materials so the blueprint phase reads as linework on the drafting grid. */
const LAWN_DAY = new THREE.Color("#5f7f45");
const LAWN_NIGHT = new THREE.Color("#25301f");
function Lawn({ geometry, progressRef, nightRef }: { geometry: THREE.BufferGeometry; progressRef: Progress; nightRef: Night }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (mat.current) mat.current.color.lerpColors(LAWN_DAY, LAWN_NIGHT, nightRef.current);
    const k = smooth(0.42, 0.8, progressRef.current);
    if (mat.current) {
      mat.current.opacity = k;
      mat.current.transparent = k < 0.999;
    }
  });
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.01, 3]} receiveShadow>
      <meshStandardMaterial ref={mat} color="#25301f" roughness={1} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** Two warm point lights that switch on at the end of the build (porch + garage). */
function DuskLights({ progressRef, nightRef }: { progressRef: Progress; nightRef: Night }) {
  const a = useRef<THREE.PointLight>(null);
  const b = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const k = smooth(0.85, 1, progressRef.current) * nightRef.current;
    if (a.current) a.current.intensity = 14 * k;
    if (b.current) b.current.intensity = 9 * k;
  });
  return (
    <>
      <pointLight ref={a} position={[1.2, 3, 5.6]} color="#ffc98a" distance={9} decay={2} />
      <pointLight ref={b} position={[8.6, 3.2, 4.6]} color="#ffc98a" distance={8} decay={2} />
    </>
  );
}
