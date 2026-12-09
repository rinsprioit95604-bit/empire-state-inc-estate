import { isDemoMode } from "@/content/company";

/** Visible while business details are placeholders, so nobody mistakes demo content for real claims. */
export function DemoNotice() {
  if (!isDemoMode) return null;
  return (
    <aside aria-label="Demonstration notice" className="bg-paper border-t border-line">
      <div className="container-x py-4 text-sm text-stone-dark">
        <span className="demo-badge text-gold-deep mr-2">Demonstration content</span>
        Contact details, credentials, project photographs and reviews will appear here once Empire State Inc. provides
        verified information. Illustrations on this site are renderings, not photos of completed projects.
      </div>
    </aside>
  );
}

export function DemoBadge({ className = "", children = "Illustration — not a completed project" }: { className?: string; children?: React.ReactNode }) {
  return <span className={`demo-badge ${className}`}>{children}</span>;
}
