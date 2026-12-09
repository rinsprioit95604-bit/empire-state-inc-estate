import { isDemoMode } from "@/content/company";

/** Visible while business details are placeholders, so nobody mistakes demo content for real claims. */
export function DemoNotice() {
  if (!isDemoMode) return null;
  return (
    <aside aria-label="Demonstration notice" className="bg-canvas-alt border-t border-line">
      <div className="container-x py-4 text-sm text-muted">
        <span className="demo-badge text-accent-fg mr-2">Demonstration content</span>
        Gallery images are labelled inspiration photos from Unsplash, not completed Empire State Inc. projects. Project photographs, reviews
        and credentials will be added as Empire State Inc. provides verified information.
      </div>
    </aside>
  );
}

export function DemoBadge({ className = "", children = "Illustration — not a completed project" }: { className?: string; children?: React.ReactNode }) {
  return <span className={`demo-badge ${className}`}>{children}</span>;
}
