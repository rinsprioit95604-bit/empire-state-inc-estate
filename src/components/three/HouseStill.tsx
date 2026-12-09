/**
 * Static fallback shown before the 3D scene loads, on low-power devices, with Save-Data,
 * and for visitors who prefer reduced motion. Pure SVG: no network cost.
 */
export function HouseStill({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-top)" />
          <stop offset="1" stopColor="var(--sky-bottom)" />
        </linearGradient>
        <radialGradient id="hs-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill="url(#hs-sky)" />
      <rect y="400" width="800" height="100" fill="var(--ground)" />
      <polygon points="440,470 560,470 640,500 380,500" fill="#58554f" />
      {/* garage */}
      <rect x="520" y="300" width="160" height="100" fill="#e3dfd6" />
      <rect x="512" y="292" width="176" height="10" fill="#22252b" />
      <rect x="545" y="335" width="110" height="65" fill="#3a3f47" />
      {/* main */}
      <rect x="260" y="290" width="270" height="110" fill="#e9e5dc" />
      <rect x="250" y="280" width="290" height="12" fill="#22252b" />
      <rect x="275" y="200" width="185" height="80" fill="#2b2f36" />
      <polygon points="262,202 367,140 473,202" fill="#22252b" />
      <rect x="250" y="400" width="290" height="10" fill="#6f6c66" />
      {/* windows */}
      {[[290, 225], [345, 225], [400, 225]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="40" height="36" fill="var(--window)" opacity={i === 1 ? 0.95 : 0.8} />
      ))}
      <rect x="285" y="320" width="64" height="48" fill="var(--window)" opacity=".9" />
      <rect x="450" y="320" width="64" height="48" fill="var(--window)" opacity=".9" />
      <rect x="380" y="335" width="30" height="65" fill="#5a3b22" />
      <circle cx="395" cy="330" r="60" fill="url(#hs-glow)" style={{ opacity: "var(--glow)" }} />
      {/* trees */}
      <polygon points="180,400 205,300 230,400" fill="#2f4a2d" />
      <polygon points="120,400 150,280 180,400" fill="#2a4228" />
      <polygon points="700,400 725,310 750,400" fill="#2f4a2d" />
      <rect x="210" y="160" width="0" height="0" />
    </svg>
  );
}
