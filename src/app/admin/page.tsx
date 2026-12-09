import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { Logo } from "@/components/ui/Logo";
import { PortalSkeleton, StatusBadge } from "@/components/portal/ui";
import { fmtDate, isoDaysAgo } from "@/lib/status";
import { signOutAction } from "@/app/(site)/(auth)/actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/**
 * Phase 3 admin entry point: role-gated overview with live counts (RLS scopes staff to assigned rows).
 * The full CRM (lead management, assignments, notes, projects, appointments, CMS, staff, tracking settings)
 * is Phase 4.
 */
export default function AdminPage() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line-dark bg-ink">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link href="/" aria-label="Website"><Logo /></Link>
          <form action={signOutAction}><button className="btn btn-outline-light !min-h-10 !py-2 text-sm">Sign out</button></form>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-10">
        <Suspense fallback={<PortalSkeleton />}><Overview /></Suspense>
      </main>
    </div>
  );
}

async function Overview() {
  const { supabase, roles } = await requireRole("staff", "/admin");
  const isAdmin = roles.includes("admin");
  const since = isoDaysAgo(30);
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const leads = () => supabase.from("leads").select("id", { count: "exact", head: true });

  const [total, fresh, qualified, pending, appts, active, completed, lost, month, won] = await Promise.all([
    count(leads()),
    count(leads().eq("status", "inquiry_received")),
    count(leads().eq("is_qualified", true)),
    count(leads().in("status", ["site_assessment", "estimate_prepared", "proposal_sent"])),
    count(supabase.from("appointments").select("id", { count: "exact", head: true }).in("status", ["requested", "confirmed", "rescheduled"])),
    count(supabase.from("projects").select("id", { count: "exact", head: true }).in("status", ["project_scheduled", "in_progress"])),
    count(supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "completed")),
    count(leads().in("status", ["lost", "cancelled"])),
    count(leads().gte("created_at", since)),
    count(leads().in("status", ["approved", "project_scheduled", "in_progress", "completed"])),
  ]);
  const conversion = total ? Math.round((won / total) * 100) : 0;
  const { data: recent } = await supabase.from("leads").select("id, inquiry_code, first_name, last_name, city, service_slug, status, created_at, source").order("created_at", { ascending: false }).limit(10);

  const stats: [string, number | string][] = [
    ["Total leads", total], ["New leads", fresh], ["Qualified", qualified], ["Pending estimates", pending], ["Open appointments", appts],
    ["Active projects", active], ["Completed projects", completed], ["Lost leads", lost], ["Inquiries (30 days)", month], ["Lead conversion", `${conversion}%`],
  ];

  return (
    <>
      <h1 className="font-display text-3xl">{isAdmin ? "Admin dashboard" : "Staff dashboard"}</h1>
      <p className="mt-2 text-stone-dark">{isAdmin ? "Company-wide figures." : "Figures for leads, appointments and projects assigned to you."}</p>
      <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-sm border border-line bg-white p-5"><dt className="text-sm text-stone-dark">{k}</dt><dd className="mt-1 font-display text-3xl">{v}</dd></div>
        ))}
      </dl>
      <section className="mt-10 rounded-sm border border-line bg-white">
        <h2 className="border-b border-line p-5 font-semibold">Latest leads</h2>
        {recent?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="bg-paper text-stone-dark"><tr>{["Inquiry", "Name", "City", "Service", "Source", "Received", "Status"].map((h) => <th key={h} scope="col" className="p-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {recent.map((l) => (
                  <tr key={l.id}>
                    <td className="p-4 font-semibold">{l.inquiry_code}</td><td className="p-4">{l.first_name} {l.last_name}</td><td className="p-4">{l.city ?? "—"}</td>
                    <td className="p-4">{l.service_slug ?? "—"}</td><td className="p-4">{l.source.replace(/_/g, " ")}</td><td className="p-4">{fmtDate(l.created_at)}</td><td className="p-4"><StatusBadge status={l.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="p-5 text-stone-dark">No leads yet.</p>}
      </section>
      <p className="mt-8 rounded-sm border border-dashed border-line p-5 text-sm text-stone-dark">
        Full CRM tools — lead assignment, notes and follow-ups, customer and project management, appointment approvals, content
        editing, staff management, CSV export and tracking settings — are scheduled for Phase 4.
      </p>
    </>
  );
}
