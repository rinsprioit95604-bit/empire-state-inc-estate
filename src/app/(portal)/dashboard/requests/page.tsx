import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Empty, PortalSkeleton, PortalTitle, StatusBadge } from "@/components/portal/ui";
import { fmtDate, PIPELINE, STATUS_LABEL } from "@/lib/status";
import { getService } from "@/content/services";

export default function RequestsPage() {
  return <Suspense fallback={<PortalSkeleton />}><Requests /></Suspense>;
}

async function Requests() {
  const { supabase } = await requireUser("/dashboard/requests");
  const { data: leads } = await supabase
    .from("leads")
    .select("id, inquiry_code, service_slug, status, created_at, city, property_address, budget_range, desired_start, description")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PortalTitle title="Estimate requests" lead="Every inquiry you've sent, with its current stage."
        action={<Link href="/estimate" className="btn btn-dark">Submit a new request</Link>} />
      {!leads?.length ? (
        <Empty title="No requests yet" body="Requests you submit while signed in — or earlier ones made with your verified email — appear here." href="/estimate" cta="Request a free estimate" />
      ) : (
        <ul className="mt-8 space-y-6">
          {leads.map((l) => {
            const idx = PIPELINE.indexOf(l.status as (typeof PIPELINE)[number]);
            const stages = PIPELINE.slice(0, 7);
            return (
              <li key={l.id} className="rounded-sm border border-line bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl">{getService(l.service_slug ?? "")?.name ?? "Project request"}</h2>
                    <p className="text-sm text-stone-dark">{l.inquiry_code}, submitted {fmtDate(l.created_at)}{l.city ? `, ${l.city}` : ""}</p>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
                {idx >= 0 && (
                  <ol className="mt-6 grid grid-cols-7 gap-1" aria-label="Request progress">
                    {stages.map((s, i) => (
                      <li key={s} aria-current={i === idx ? "step" : undefined}>
                        <span className={`block h-1 ${i <= idx ? "bg-gold" : "bg-line"}`} />
                        <span className={`mt-2 hidden text-[0.7rem] leading-tight md:block ${i === idx ? "font-semibold" : "text-stone-dark"}`}>{STATUS_LABEL[s]}</span>
                      </li>
                    ))}
                  </ol>
                )}
                <dl className="mt-6 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
                  <div><dt className="text-stone-dark">Property</dt><dd>{l.property_address ?? "—"}</dd></div>
                  <div><dt className="text-stone-dark">Budget range</dt><dd>{l.budget_range ?? "—"}</dd></div>
                  <div><dt className="text-stone-dark">Desired start</dt><dd>{l.desired_start ?? "—"}</dd></div>
                </dl>
                {l.description && <p className="mt-4 line-clamp-3 text-sm text-stone-dark">{l.description}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
