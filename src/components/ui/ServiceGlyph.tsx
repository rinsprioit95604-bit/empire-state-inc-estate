import type { Service } from "@/content/services";

/**
 * Drafting-style line elevations used in place of photography until real project photos exist.
 * They are clearly drawings, so they can never be mistaken for completed work.
 */
const paths: Record<Service["visual"], React.ReactNode> = {
  house: (<><path d="M20 70V40l40-26 40 26v30" /><path d="M14 44 60 14l46 30" /><rect x="50" y="48" width="20" height="22" /><rect x="28" y="46" width="14" height="12" /><rect x="78" y="46" width="14" height="12" /><path d="M4 70h112" /></>),
  tools: (<><path d="M24 66 62 28" /><path d="M58 18a12 12 0 0 0 16 16l8-8-8-8-8 8" /><path d="M70 66 96 40" /><rect x="88" y="26" width="16" height="10" transform="rotate(45 96 31)" /><path d="M4 70h112" /></>),
  interior: (<><path d="M10 70V16h100v54" /><rect x="22" y="28" width="22" height="30" /><path d="M33 28v30M22 43h22" /><path d="M58 70V50h40v20" /><path d="M58 56h40" /><path d="M78 16v10" /><circle cx="78" cy="30" r="4" /></>),
  kitchen: (<><path d="M8 70h104" /><path d="M14 70V44h92v26" /><path d="M14 50h92" /><path d="M36 50v20M60 50v20M84 50v20" /><path d="M14 16h40v16H14z" /><path d="M66 16h40v16H66z" /><path d="M74 44v-6h10v6" /></>),
  bath: (<><path d="M8 70h104" /><path d="M14 50h56v8a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12z" /><path d="M20 50V26a6 6 0 0 1 12 0" /><path d="M84 70V30h22v40" /><path d="M84 30l22 0M95 30v-8" /><path d="M90 44v20" /></>),
  basement: (<><path d="M4 34h112" /><path d="M14 34V14l46-8 46 8v20" /><path d="M14 34v36h92V34" /><path d="M14 52h92" strokeDasharray="3 3" /><path d="M30 70V58h14v12M76 60h18v8H76z" /></>),
  addition: (<><path d="M10 70V36l28-20 28 20v34" /><path d="M66 70V44h44v26" strokeDasharray="4 3" /><path d="M66 44l22-14 22 14" strokeDasharray="4 3" /><rect x="30" y="50" width="16" height="20" /><path d="M4 70h112" /></>),
  roof: (<><path d="M8 54 60 18l52 36" /><path d="M18 47 60 18l42 29" opacity=".6" /><path d="M28 40l32-22 32 22" opacity=".35" /><path d="M20 54v16h80V54" /><path d="M4 70h112" /></>),
  floor: (<><path d="M8 66 40 34h72L80 66z" /><path d="M24 50h72M32 42h72M16 58h72" /><path d="M48 34 32 66M64 34 48 66M80 34 64 66M96 34 80 66" opacity=".5" /></>),
  exterior: (<><path d="M12 70V36l48-24 48 24v34" /><path d="M12 44h96M12 52h96M12 60h96" opacity=".45" /><rect x="50" y="46" width="20" height="24" /><path d="M4 70h112" /></>),
  deck: (<><path d="M14 46h92" /><path d="M14 46v24M42 46v24M78 46v24M106 46v24" /><path d="M14 34h92M14 34v12M106 34v12" /><path d="M30 34v12M46 34v12M62 34v12M78 34v12M94 34v12" opacity=".6" /><path d="M4 70h112" /></>),
  paint: (<><rect x="20" y="16" width="48" height="16" rx="2" /><path d="M68 24h12v16H44v12" /><rect x="40" y="52" width="8" height="18" /><path d="M76 70c0-10 14-20 14-30M90 40c0 10 14 20 14 30" opacity=".5" /></>),
  window: (<><rect x="22" y="14" width="40" height="52" /><path d="M42 14v52M22 40h40" /><rect x="76" y="22" width="26" height="48" /><circle cx="96" cy="48" r="1.6" /><path d="M4 70h112" /></>),
};

export function ServiceGlyph({ visual, className = "" }: { visual: Service["visual"]; className?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" aria-hidden>
      {paths[visual]}
    </svg>
  );
}
