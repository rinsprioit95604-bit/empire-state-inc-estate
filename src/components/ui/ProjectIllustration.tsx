import type { SampleProject } from "@/content/projects";

/** Flat architectural renderings used for clearly-labelled sample projects. */
export function ProjectIllustration({ kind, className = "", state = "after" }: { kind: SampleProject["kind"]; className?: string; state?: "before" | "after" }) {
  const after = state === "after";
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {kind === "exterior" && (
        <>
          <rect width="400" height="300" fill="#1c2430" />
          <rect y="230" width="400" height="70" fill="#26321f" />
          <rect x="90" y="140" width="190" height="90" fill="#ece8df" />
          <polygon points="80,145 185,80 290,145" fill="#23262c" />
          <rect x="280" y="170" width="90" height="60" fill="#e3dfd6" />
          <rect x="274" y="164" width="102" height="8" fill="#23262c" />
          <rect x="297" y="190" width="56" height="40" fill="#3b4048" />
          {[110, 210].map((x) => <rect key={x} x={x} y="160" width="45" height="34" fill="#ffcf8a" opacity=".85" />)}
          <rect x="170" y="180" width="26" height="50" fill="#5a3b22" />
          <polygon points="40,230 60,150 80,230" fill="#2f4a2d" />
        </>
      )}
      {kind === "kitchen" && (
        <>
          <rect width="400" height="300" fill={after ? "#efece6" : "#d8cdb5"} />
          <rect y="220" width="400" height="80" fill={after ? "#b79a72" : "#9b8a6b"} />
          <rect x="30" y="40" width="200" height={after ? 70 : 60} fill={after ? "#20252c" : "#8a6a44"} />
          {!after && <path d="M30 70h200M80 40v60M130 40v60M180 40v60" stroke="#6e5232" strokeWidth="2" />}
          <rect x="30" y="150" width="340" height="70" fill={after ? "#20252c" : "#8a6a44"} />
          <rect x="26" y="144" width="348" height="8" fill={after ? "#f4f1ea" : "#c9b48a"} />
          {after && <><rect x="110" y="200" width="180" height="60" fill="#2e343d" /><rect x="104" y="194" width="192" height="8" fill="#f4f1ea" />
            {[150, 200, 250].map((x) => <g key={x}><path d={`M${x} 0v60`} stroke="#c5a46d" strokeWidth="1.5" /><circle cx={x} cy="66" r="9" fill="#c5a46d" /></g>)}</>}
          <rect x="270" y="40" width="90" height="90" fill={after ? "#cfd7df" : "#efe3c4"} />
          <path d="M315 40v90M270 85h90" stroke={after ? "#fff" : "#a08b62"} strokeWidth="3" />
        </>
      )}
      {kind === "bath" && (
        <>
          <rect width="400" height="300" fill="#e8e6e1" />
          <rect x="220" y="30" width="150" height="240" fill="#d5d2cb" />
          <path d="M220 30v240" stroke="#c5a46d" strokeWidth="2" />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M220 ${60 + i * 28}h150`} stroke="#c9c5bd" />)}
          <path d="M300 60v30" stroke="#777" strokeWidth="3" /><circle cx="300" cy="96" r="10" fill="#9aa0a6" />
          <rect x="40" y="170" width="140" height="70" fill="#2b2f36" /><rect x="36" y="164" width="148" height="8" fill="#f8f7f4" />
          <rect x="60" y="60" width="100" height="80" rx="40" fill="#c8d0d8" stroke="#c5a46d" strokeWidth="2" />
          <rect y="270" width="400" height="30" fill="#bdb6a8" />
        </>
      )}
      {kind === "basement" && (
        <>
          <rect width="400" height="300" fill="#2a2f37" />
          <rect y="230" width="400" height="70" fill="#6b5a46" />
          <rect x="40" y="40" width="80" height="40" fill="#8fa6bf" opacity=".6" />
          <rect x="60" y="160" width="180" height="70" rx="6" fill="#4a5361" /><rect x="60" y="140" width="180" height="30" rx="6" fill="#56606f" />
          <rect x="280" y="80" width="90" height="150" fill="#1f2329" /><rect x="292" y="95" width="66" height="40" fill="#ffcf8a" opacity=".7" />
          {[100, 200, 300].map((x) => <circle key={x} cx={x} cy="20" r="5" fill="#ffd9a0" />)}
        </>
      )}
      {kind === "deck" && (
        <>
          <rect width="400" height="300" fill="#1f2a36" />
          <rect y="240" width="400" height="60" fill="#27331f" />
          <rect x="40" y="170" width="320" height="16" fill="#8b6a4b" />
          {[50, 130, 270, 350].map((x) => <rect key={x} x={x - 4} y="186" width="8" height="54" fill="#6c513a" />)}
          <path d="M40 120h320" stroke="#2b2f36" strokeWidth="10" />
          {[60, 120, 180, 240, 300, 340].map((x) => <path key={x} d={`M${x} 125v45`} stroke="#3a3f47" strokeWidth="3" />)}
          {[100, 200, 300].map((x) => <circle key={x} cx={x} cy="135" r="4" fill="#ffd9a0" />)}
        </>
      )}
    </svg>
  );
}
