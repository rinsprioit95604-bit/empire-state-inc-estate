import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Empty, PortalSkeleton, PortalTitle } from "@/components/portal/ui";
import { fmtDate } from "@/lib/status";
import { markNotificationsRead } from "../actions";

export default function NotificationsPage() {
  return <Suspense fallback={<PortalSkeleton />}><Notifications /></Suspense>;
}

async function Notifications() {
  const { supabase } = await requireUser("/dashboard/notifications");
  const { data } = await supabase.from("notifications").select("id, title, body, link, read_at, created_at").order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).some((n) => !n.read_at);
  return (
    <div>
      <PortalTitle title="Notifications" lead="Status changes on your requests and projects."
        action={unread ? <form action={markNotificationsRead}><button className="btn btn-outline">Mark all as read</button></form> : undefined} />
      {!data?.length ? (
        <Empty title="No notifications" body="We'll notify you here when the status of a request or project changes." />
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-sm border border-line bg-white">
          {data.map((n) => (
            <li key={n.id} className={`flex gap-4 p-4 ${n.read_at ? "" : "bg-gold/5"}`}>
              <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-line" : "bg-gold"}`} />
              <div className="min-w-0 flex-1">
                <p className={n.read_at ? "" : "font-semibold"}>{n.link ? <Link href={n.link} className="link-draft">{n.title}</Link> : n.title}<span className="sr-only">{n.read_at ? "" : " (unread)"}</span></p>
                {n.body && <p className="text-sm text-stone-dark">{n.body}</p>}
              </div>
              <time className="shrink-0 text-xs text-stone-dark" dateTime={n.created_at}>{fmtDate(n.created_at)}</time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
