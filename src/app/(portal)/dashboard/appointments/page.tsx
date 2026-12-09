import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Empty, PortalSkeleton, PortalTitle, StatusBadge } from "@/components/portal/ui";
import { fmtDate } from "@/lib/status";

export default function AppointmentsPage() {
  return <Suspense fallback={<PortalSkeleton />}><Appointments /></Suspense>;
}

async function Appointments() {
  const { supabase } = await requireUser("/dashboard/appointments");
  const { data } = await supabase
    .from("appointments")
    .select("id, type, status, requested_date, requested_window, scheduled_start, scheduled_end, meeting_mode, address, customer_notes")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PortalTitle title="Appointments" lead="Consultation and site-visit requests, and confirmed times."
        action={<Link href="/consultation" className="btn btn-dark">Request a consultation</Link>} />
      {!data?.length ? (
        <Empty title="No appointments" body="Request a consultation and we'll confirm a time with you." href="/consultation" cta="Request a consultation" />
      ) : (
        <div className="mt-8 overflow-x-auto rounded-sm border border-line bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Your appointments</caption>
            <thead className="border-b border-line bg-paper text-stone-dark">
              <tr><th scope="col" className="p-4 font-semibold">Type</th><th scope="col" className="p-4 font-semibold">When</th><th scope="col" className="p-4 font-semibold">Where</th><th scope="col" className="p-4 font-semibold">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((a) => (
                <tr key={a.id}>
                  <td className="p-4 capitalize">{a.type.replace("_", " ")}</td>
                  <td className="p-4">
                    {a.scheduled_start
                      ? fmtDate(a.scheduled_start, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
                      : <>Requested {fmtDate(a.requested_date)} <span className="text-stone-dark">({a.requested_window})</span></>}
                  </td>
                  <td className="p-4 capitalize">{a.meeting_mode === "onsite" ? a.address || "On site" : a.meeting_mode}</td>
                  <td className="p-4"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
