import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Card, PortalSkeleton, PortalTitle } from "@/components/portal/ui";
import { MessageForm } from "@/components/portal/Forms";
import { fmtDate } from "@/lib/status";

export default function MessagesPage() {
  return <Suspense fallback={<PortalSkeleton />}><Messages /></Suspense>;
}

async function Messages() {
  const { supabase } = await requireUser("/dashboard/messages");
  const { data } = await supabase.from("contact_messages").select("id, subject, message, status, created_at").order("created_at", { ascending: false }).limit(50);
  return (
    <div>
      <PortalTitle title="Messages" lead="Send a question to our team. Replies come by email or phone, based on your preferences." />
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card><h2 className="mb-5 font-semibold">New message</h2><MessageForm /></Card>
        <Card>
          <h2 className="font-semibold">Sent messages</h2>
          {data?.length ? (
            <ul className="mt-4 divide-y divide-line">
              {data.map((m) => (
                <li key={m.id} className="py-3">
                  <div className="flex justify-between gap-4"><span className="font-semibold">{m.subject ?? "Message"}</span><span className="text-xs capitalize text-stone-dark">{m.status === "new" ? "Sent" : m.status}</span></div>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-dark">{m.message}</p>
                  <p className="mt-1 text-xs text-stone-dark">{fmtDate(m.created_at)}</p>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-stone-dark">No messages yet.</p>}
        </Card>
      </div>
    </div>
  );
}
