import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Card, PortalSkeleton, StatusBadge } from "@/components/portal/ui";
import { fmtDate } from "@/lib/status";
import { getService } from "@/content/services";

export default function DashboardPage() {
  return <Suspense fallback={<PortalSkeleton />}><Overview /></Suspense>;
}

async function Overview() {
  const { user, supabase } = await requireUser("/dashboard");
  const [profile, leads, appts, projects, notes] = await Promise.all([
    supabase.from("profiles").select("first_name").eq("id", user.id).maybeSingle(),
    supabase.from("leads").select("id, inquiry_code, service_slug, status, created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("appointments").select("id, status, requested_date, scheduled_start, type").neq("status", "cancelled").order("created_at", { ascending: false }).limit(3),
    supabase.from("projects").select("id, name, status, progress_percent").order("created_at", { ascending: false }).limit(3),
    supabase.from("notifications").select("id, title, body, created_at, read_at, link").order("created_at", { ascending: false }).limit(5),
  ]);
  const name = profile.data?.first_name || user.email?.split("@")[0];
  const unread = (notes.data ?? []).filter((n) => !n.read_at).length;

  return (
    <div>
      <h1 className="font-display text-3xl">Welcome, {name}.</h1>
      <p className="mt-2 text-stone-dark">Here&apos;s where your requests and projects stand.</p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {[["Estimate requests", leads.data?.length ?? 0, "/dashboard/requests"], ["Active projects", projects.data?.filter((p) => p.status !== "completed" && p.status !== "cancelled").length ?? 0, "/dashboard/projects"], ["Unread notifications", unread, "/dashboard/notifications"]].map(([k, v, h]) => (
          <Link key={k as string} href={h as string} className="rounded-sm border border-line bg-white p-5 hover:border-gold-deep">
            <dt className="text-sm text-stone-dark">{k}</dt>
            <dd className="mt-1 font-display text-3xl">{v}</dd>
          </Link>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex items-baseline justify-between"><h2 className="font-semibold">Recent requests</h2><Link href="/dashboard/requests" className="text-sm link-draft">View all</Link></div>
          {leads.data?.length ? (
            <ul className="mt-4 divide-y divide-line">
              {leads.data.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-4 py-3">
                  <span><span className="block font-semibold">{getService(l.service_slug ?? "")?.name ?? "Project request"}</span><span className="text-sm text-stone-dark">{l.inquiry_code}, {fmtDate(l.created_at)}</span></span>
                  <StatusBadge status={l.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-stone-dark">No requests yet. <Link href="/estimate" className="link-draft text-charcoal">Request a free estimate</Link>.</p>
          )}
        </Card>
        <Card>
          <div className="flex items-baseline justify-between"><h2 className="font-semibold">Notifications</h2><Link href="/dashboard/notifications" className="text-sm link-draft">View all</Link></div>
          {notes.data?.length ? (
            <ul className="mt-4 divide-y divide-line">
              {notes.data.map((n) => (
                <li key={n.id} className="py-3">
                  <span className={`block ${n.read_at ? "" : "font-semibold"}`}>{n.title}</span>
                  <span className="text-sm text-stone-dark">{n.body}, {fmtDate(n.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-stone-dark">You&apos;re all caught up.</p>}
        </Card>
        <Card>
          <h2 className="font-semibold">Upcoming appointments</h2>
          {appts.data?.length ? (
            <ul className="mt-4 divide-y divide-line">
              {appts.data.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <span className="capitalize">{a.type.replace("_", " ")}: {a.scheduled_start ? fmtDate(a.scheduled_start, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : `requested ${fmtDate(a.requested_date)}`}</span>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-stone-dark">None scheduled. <Link href="/consultation" className="link-draft text-charcoal">Request a consultation</Link>.</p>}
        </Card>
        <Card>
          <h2 className="font-semibold">Projects</h2>
          {projects.data?.length ? (
            <ul className="mt-4 space-y-4">
              {projects.data.map((p) => (
                <li key={p.id}>
                  <div className="flex items-center justify-between"><Link href={`/dashboard/projects#${p.id}`} className="font-semibold link-draft">{p.name}</Link><StatusBadge status={p.status} /></div>
                  <div className="mt-2 h-1.5 rounded-full bg-line" role="progressbar" aria-valuenow={p.progress_percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.name} progress`}>
                    <div className="h-full rounded-full bg-gold" style={{ width: `${p.progress_percent}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-stone-dark">Once a project is approved and scheduled, you&apos;ll follow its progress here.</p>}
        </Card>
      </div>
    </div>
  );
}
