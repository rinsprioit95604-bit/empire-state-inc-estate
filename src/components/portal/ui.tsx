import Link from "next/link";
import { STATUS_LABEL, statusTone } from "@/lib/status";

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex items-center rounded-xs border px-2 py-0.5 text-xs font-semibold ${statusTone(status)}`}>{STATUS_LABEL[status] ?? status}</span>;
}

export function PortalTitle({ title, lead, action }: { title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl">{title}</h1>
        {lead && <p className="mt-2 text-stone-dark">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="mt-8 rounded-sm border border-dashed border-line bg-white p-8">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-2 text-stone-dark">{body}</p>
      {href && cta && <Link href={href} className="btn btn-dark mt-5">{cta}</Link>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-sm border border-line bg-white p-6 ${className}`}>{children}</div>;
}

export function PortalSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-64 rounded-xs bg-line" />
      <div className="h-4 w-96 max-w-full rounded-xs bg-line" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-sm bg-line/70" />)}</div>
    </div>
  );
}
