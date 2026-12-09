/**
 * Flat architectural illustrations for before/after pairs. Every scene is clearly a drawing
 * (never presented as a photo of real work) and is replaced by real photographs when available.
 */
export type SceneKind = "kitchen" | "bath" | "living" | "basement" | "exterior" | "deck" | "bedroom" | "mudroom" | "laundry";
export type Palette = { wall: string; accent: string; wood: string; dark: string; light: string; floor: string };

export const palettes: Palette[] = [
  { wall: "#efece6", accent: "#c5a46d", wood: "#b88a5a", dark: "#22272f", light: "#f8f7f4", floor: "#b79a72" },
  { wall: "#e3e8e6", accent: "#5f8a7a", wood: "#9c7653", dark: "#2f3b45", light: "#fbfaf7", floor: "#8f7a62" },
];

const OLD = { wall: "#d9cdb1", wall2: "#cbbf9f", wood: "#8a6a44", woodDark: "#6e5232", floor: "#9b8a6b", tile: "#d8b4b4", carpet: "#a39a85", concrete: "#8d8a84" };

type P = { s: "before" | "after"; p: Palette };

function Kitchen({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.wall} />
      <rect y="225" width="400" height="75" fill={a ? p.floor : OLD.floor} />
      {a ? <rect x="24" y="36" width="210" height="72" fill={p.dark} /> : <><rect x="24" y="44" width="210" height="58" fill={OLD.wood} /><path d="M24 73h210M76 44v58M128 44v58M180 44v58" stroke={OLD.woodDark} strokeWidth="2" /></>}
      <rect x="24" y="150" width="352" height="75" fill={a ? p.dark : OLD.wood} />
      <rect x="20" y="144" width="360" height="8" fill={a ? p.light : "#c9b48a"} />
      {a && <><rect x="112" y="204" width="176" height="62" fill={p.dark} opacity=".92" /><rect x="106" y="198" width="188" height="8" fill={p.light} />
        {[150, 200, 250].map((x) => <g key={x}><path d={`M${x} 0v54`} stroke={p.accent} strokeWidth="1.5" /><circle cx={x} cy="60" r="9" fill={p.accent} /></g>)}</>}
      <rect x="268" y="36" width="96" height={a ? 96 : 84} fill={a ? "#cfd8e0" : "#efe3c4"} />
      <path d={`M316 36v${a ? 96 : 84}M268 ${a ? 84 : 78}h96`} stroke={a ? "#fff" : "#a08b62"} strokeWidth="3" />
      {!a && <rect x="150" y="160" width="40" height="30" fill="#c9c4b8" />}
    </>
  );
}

function Bath({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.tile} />
      {!a && Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M0 ${30 + i * 30}h400`} stroke="#c49c9c" />)}
      <rect y="268" width="400" height="32" fill={a ? "#bdb6a8" : "#b98f8f"} />
      {a ? (
        <>
          <rect x="220" y="30" width="155" height="238" fill="#d5d2cb" />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M220 ${58 + i * 28}h155`} stroke="#c9c5bd" />)}
          <path d="M220 30v238" stroke={p.accent} strokeWidth="2" />
          <path d="M298 58v32" stroke="#777" strokeWidth="3" /><circle cx="298" cy="96" r="11" fill="#9aa0a6" />
          <rect x="36" y="168" width="150" height="70" fill={p.dark} /><rect x="32" y="162" width="158" height="8" fill={p.light} />
          <rect x="62" y="56" width="98" height="82" rx="41" fill="#c8d0d8" stroke={p.accent} strokeWidth="2" />
        </>
      ) : (
        <>
          <rect x="180" y="190" width="200" height="78" rx="6" fill="#f1e9e2" stroke="#b98f8f" />
          <path d="M190 120h180" stroke="#9a9a9a" strokeWidth="3" />
          <rect x="40" y="178" width="100" height="60" fill={OLD.wood} /><rect x="36" y="172" width="108" height="8" fill="#e9dccb" />
          <rect x="60" y="70" width="60" height="70" fill="#d7dde2" stroke="#9a9a9a" />
        </>
      )}
    </>
  );
}

function Living({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.wall2} />
      <rect y="232" width="400" height="68" fill={a ? p.floor : OLD.carpet} />
      {a && Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${i * 40} 232v68`} stroke="#00000014" />)}
      {a ? (
        <>
          <rect x="190" y="40" width="190" height="150" fill="#cfd8e0" /><path d="M253 40v150M316 40v150" stroke="#fff" strokeWidth="4" />
          <rect x="34" y="96" width="110" height="136" fill={p.dark} /><rect x="54" y="170" width="70" height="42" fill="#1a1d22" />
          <path d="M64 206c8-18 18-20 25-34 7 14 17 16 25 34z" fill={p.accent} />
          <rect x="200" y="196" width="150" height="36" rx="6" fill={p.accent} opacity=".85" /><rect x="200" y="182" width="150" height="20" rx="6" fill={p.accent} />
        </>
      ) : (
        <>
          <rect x="230" y="70" width="70" height="80" fill="#e9e1c8" stroke="#a08b62" strokeWidth="3" />
          <rect x="0" y="40" width="150" height="192" fill={OLD.wall} stroke="#b4a688" />
          <rect x="190" y="190" width="160" height="42" rx="4" fill="#7d6a52" />
        </>
      )}
    </>
  );
}

function Basement({ s, p }: P) {
  const a = s === "after";
  return a ? (
    <>
      <rect width="400" height="300" fill={p.dark} />
      <rect y="232" width="400" height="68" fill={p.floor} />
      <rect x="36" y="36" width="84" height="40" fill="#8fa6bf" opacity=".7" />
      <rect x="58" y="160" width="190" height="72" rx="6" fill="#4a5361" /><rect x="58" y="138" width="190" height="30" rx="6" fill="#56606f" />
      <rect x="276" y="76" width="100" height="156" fill="#1f2329" /><rect x="288" y="92" width="76" height="44" fill="#ffcf8a" opacity=".8" />
      {[100, 200, 300].map((x) => <circle key={x} cx={x} cy="18" r="5" fill="#ffd9a0" />)}
      <path d="M0 26h400" stroke={p.accent} strokeWidth="1" opacity=".5" />
    </>
  ) : (
    <>
      <rect width="400" height="300" fill={OLD.concrete} />
      {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={i * 38} y="0" width="10" height="34" fill={OLD.woodDark} />)}
      <rect y="232" width="400" height="68" fill="#76736d" />
      <rect x="300" y="110" width="44" height="122" rx="22" fill="#b9bcbf" />
      <rect x="36" y="40" width="70" height="30" fill="#5f6a74" />
      <path d="M140 0v232M146 0v232" stroke="#5a5a5a" strokeWidth="3" />
    </>
  );
}

function Exterior({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? "#bcd0e4" : "#c8cfd4"} />
      <rect y="230" width="400" height="70" fill={a ? "#6f8c55" : "#8c8a5c"} />
      <rect x="90" y="138" width="200" height="92" fill={a ? p.light : "#d7cfb4"} />
      {!a && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M90 ${150 + i * 13}h200`} stroke="#bfb698" />)}
      <polygon points="78,142 190,76 302,142" fill={a ? p.dark : "#6a5a4a"} />
      <rect x="290" y="168" width="92" height="62" fill={a ? p.light : "#cfc6a8"} /><rect x="284" y="162" width="104" height="8" fill={a ? p.dark : "#6a5a4a"} />
      <rect x="304" y="188" width="64" height="42" fill={a ? "#3b4048" : "#9a917a"} />
      {[110, 220].map((x) => <rect key={x} x={x} y="160" width="46" height="34" fill={a ? "#a9bccf" : "#e6dcc0"} stroke={a ? p.dark : "#a08b62"} strokeWidth="2" />)}
      <rect x="172" y="178" width="28" height="52" fill={a ? p.wood : "#7a6650"} />
      {a ? <><polygon points="40,230 62,150 84,230" fill="#2f4a2d" /><polygon points="340,230 360,166 380,230" fill="#2f4a2d" /><rect x="150" y="226" width="80" height="6" fill={p.accent} /></>
        : <><circle cx="60" cy="210" r="30" fill="#7d7a4a" /><circle cx="250" cy="222" r="18" fill="#7d7a4a" /></>}
    </>
  );
}

function Deck({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? "#c7d6e4" : "#cdd3d6"} />
      <rect y="236" width="400" height="64" fill={a ? "#6f8c55" : "#8c8a5c"} />
      <rect x="0" y="40" width="400" height="140" fill={a ? p.light : "#d7cfb4"} />
      <rect x="40" y="70" width="80" height="110" fill={a ? "#a9bccf" : "#e6dcc0"} />
      {a ? (
        <>
          <rect x="20" y="180" width="360" height="14" fill={p.wood} />
          {[30, 120, 280, 370].map((x) => <rect key={x} x={x - 4} y="194" width="8" height="42" fill="#6c513a" />)}
          <path d="M20 130h360" stroke={p.dark} strokeWidth="10" />
          {[40, 100, 160, 220, 280, 340].map((x) => <path key={x} d={`M${x} 135v45`} stroke={p.dark} strokeWidth="3" />)}
          {[100, 200, 300].map((x) => <circle key={x} cx={x} cy="146" r="4" fill="#ffd9a0" />)}
          <rect x="200" y="158" width="90" height="22" rx="4" fill={p.accent} />
        </>
      ) : (
        <><rect x="40" y="180" width="200" height="56" fill="#a9a59c" /><path d="M60 190l40 30M150 186l20 40" stroke="#7d7a72" strokeWidth="2" /></>
      )}
    </>
  );
}

function Bedroom({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.wall} />
      {a && <rect x="110" y="0" width="180" height="230" fill={p.dark} />}
      <rect y="230" width="400" height="70" fill={a ? p.floor : OLD.carpet} />
      <rect x="120" y="170" width="160" height="60" fill={a ? p.light : "#e8e0d0"} /><rect x="120" y={a ? 120 : 140} width="160" height={a ? 54 : 34} fill={a ? p.accent : "#b4a688"} />
      {a ? <><path d="M200 0v40" stroke={p.accent} strokeWidth="1.5" /><circle cx="200" cy="46" r="10" fill={p.accent} />
        <rect x="310" y="40" width="70" height="190" fill={p.wood} /><path d="M345 40v190M310 100h70M310 160h70" stroke="#00000022" /></>
        : <rect x="320" y="90" width="50" height="140" fill="#cdbf9e" stroke="#a08b62" />}
      <rect x="30" y="70" width="60" height="70" fill={a ? "#cfd8e0" : "#efe3c4"} stroke={a ? "#fff" : "#a08b62"} strokeWidth="3" />
    </>
  );
}

function Mudroom({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.wall2} />
      <rect y="240" width="400" height="60" fill={a ? "#7b7d80" : "#9b8a6b"} />
      {a ? (
        <>
          {[40, 130, 220, 310].map((x) => (
            <g key={x}><rect x={x} y="40" width="80" height="200" fill={p.light} stroke={p.dark} strokeWidth="2" />
              <circle cx={x + 40} cy="100" r="4" fill={p.accent} /><rect x={x} y="170" width="80" height="12" fill={p.wood} /><rect x={x + 6} y="190" width="68" height="40" fill={p.dark} opacity=".15" /></g>
          ))}
        </>
      ) : (
        <>
          <path d="M60 90h160" stroke="#7a6650" strokeWidth="5" />{[80, 120, 160, 200].map((x) => <circle key={x} cx={x} cy="96" r="4" fill="#7a6650" />)}
          <rect x="70" y="100" width="40" height="70" fill="#6a7a8a" /><rect x="140" y="100" width="34" height="60" fill="#9a6a4a" />
          <rect x="60" y="200" width="120" height="40" fill="#5a4a3a" opacity=".5" /><rect x="260" y="60" width="90" height="180" fill="#cdbf9e" />
        </>
      )}
    </>
  );
}

function Laundry({ s, p }: P) {
  const a = s === "after";
  return (
    <>
      <rect width="400" height="300" fill={a ? p.wall : OLD.concrete} />
      <rect y="240" width="400" height="60" fill={a ? p.floor : "#76736d"} />
      {[60, 170].map((x) => <g key={x}><rect x={x} y="150" width="100" height="90" fill={a ? p.light : "#e6e6e2"} stroke="#9a9a9a" /><circle cx={x + 50} cy="198" r="26" fill={a ? "#cfd8e0" : "#c9c9c4"} stroke="#9a9a9a" /></g>)}
      {a ? (
        <><rect x="50" y="138" width="230" height="10" fill={p.wood} /><rect x="50" y="36" width="230" height="64" fill={p.dark} />
          <rect x="296" y="36" width="80" height="204" fill={p.dark} /><rect x="300" y="120" width="72" height="8" fill={p.accent} /></>
      ) : (
        <><path d="M70 60h200" stroke="#5a5a5a" strokeWidth="3" /><path d="M120 0v150M135 0v150" stroke="#8a6a44" strokeWidth="4" /><rect x="300" y="160" width="50" height="80" fill="#a7a49b" /></>
      )}
    </>
  );
}

const SCENES: Record<SceneKind, (props: P) => React.ReactElement> = { kitchen: Kitchen, bath: Bath, living: Living, basement: Basement, exterior: Exterior, deck: Deck, bedroom: Bedroom, mudroom: Mudroom, laundry: Laundry };

export function Scene({ kind, state, palette = 0, className = "" }: { kind: SceneKind; state: "before" | "after"; palette?: number; className?: string }) {
  const Comp = SCENES[kind];
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <Comp s={state} p={palettes[palette % palettes.length]} />
    </svg>
  );
}
