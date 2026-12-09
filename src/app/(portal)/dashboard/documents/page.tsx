import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Empty, PortalSkeleton, PortalTitle } from "@/components/portal/ui";
import { fmtDate } from "@/lib/status";

export default function DocumentsPage() {
  return <Suspense fallback={<PortalSkeleton />}><Documents /></Suspense>;
}

async function Documents() {
  const { supabase } = await requireUser("/dashboard/documents");
  const { data } = await supabase
    .from("project_documents")
    .select("id, file_name, mime_type, size_bytes, category, created_at, leads(inquiry_code), projects(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PortalTitle title="Documents" lead="Photos and files you've shared with us, plus proposals and documents from our team." />
      {!data?.length ? (
        <Empty title="No documents yet" body="Files you upload with an estimate request, and documents we share with you, will be listed here." />
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-sm border border-line bg-white">
          {data.map((d) => {
            const lead = d.leads as unknown as { inquiry_code: string } | null;
            const project = d.projects as unknown as { name: string } | null;
            return (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{d.file_name}</p>
                  <p className="text-sm capitalize text-stone-dark">
                    {d.category}, {(d.size_bytes / 1024 / 1024).toFixed(1)} MB, {fmtDate(d.created_at)}
                    {project ? `, ${project.name}` : lead ? `, ${lead.inquiry_code}` : ""}
                  </p>
                </div>
                <a href={`/api/documents/${d.id}`} className="btn btn-outline !min-h-10 !py-2 text-sm" target="_blank" rel="noopener">Open<span className="sr-only"> {d.file_name}</span></a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
