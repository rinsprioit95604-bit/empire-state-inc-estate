import { Suspense } from "react";

/** Split layout: blueprint panel with a short promise on the left, the form on the right. */
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="grid min-h-[100svh] lg:grid-cols-2">
      <div className="blueprint-grid band-dark relative hidden flex-col justify-end p-12 pt-40 text-fg lg:flex">
        <svg viewBox="0 0 400 260" className="absolute right-10 top-36 w-[70%] text-accent-fg/70" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
          <path d="M40 230V120l120-80 120 80v110" /><path d="M20 130 160 30l140 100" /><rect x="135" y="160" width="50" height="70" />
          <rect x="70" y="140" width="40" height="34" /><rect x="210" y="140" width="40" height="34" /><path d="M280 230V150h100v80" /><path d="M0 230h400" />
          <path d="M40 248h240" strokeDasharray="4 4" /><path d="M40 242v12M280 242v12" />
        </svg>
        <p className="dimension max-w-xs">Customer portal</p>
        <p className="mt-6 max-w-md font-display text-3xl leading-snug">Track requests, appointments, project status and documents in one place.</p>
      </div>
      <div className="flex items-center bg-canvas px-5 pb-16 pt-32 sm:px-10 lg:pt-28">
        <div className="mx-auto w-full max-w-md">
          <h1 className="t-h2">{title}</h1>
          <p className="mt-3 text-muted">{lead}</p>
          <div className="mt-10"><Suspense fallback={<div className="h-72" />}>{children}</Suspense></div>
        </div>
      </div>
    </section>
  );
}
