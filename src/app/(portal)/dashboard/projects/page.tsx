import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Empty, PortalSkeleton, PortalTitle, StatusBadge } from "@/components/portal/ui";
import { fmtDate, STATUS_LABEL } from "@/lib/status";

const PROJECT_STAGES = ["approved", "project_scheduled", "in_progress", "completed"] as const;

export default function ProjectsPage() {
  return <Suspense fallback={<PortalSkeleton />}><Projects /></Suspense>;
}

async function Projects() {
  const { supabase } = await requireUser("/dashboard/projects");
  const { data: projects } = await supabase
    .from("projects")
    .select("id, project_code, name, address, city, status, progress_percent, start_date, expected_completion, description, project_updates(id, title, body, progress_percent, created_at)")
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "project_updates", ascending: false });

  return (
    <div>
      <PortalTitle title="Projects" lead="Progress, schedule and updates from your project team." />
      {!projects?.length ? (
        <Empty title="No projects yet" body="When an estimate is approved and your project is scheduled, it will appear here with progress updates." />
      ) : (
        <ul className="mt-8 space-y-8">
          {projects.map((p) => {
            const stageIdx = PROJECT_STAGES.indexOf(p.status as (typeof PROJECT_STAGES)[number]);
            return (
              <li key={p.id} id={p.id} className="rounded-sm border border-line bg-white p-6 scroll-mt-24">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl">{p.name}</h2>
                    <p className="text-sm text-stone-dark">{p.project_code}{p.address ? `, ${p.address}` : ""}{p.city ? `, ${p.city}` : ""}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-6">
                  <div className="flex justify-between text-sm"><span>Progress</span><span className="font-semibold">{p.progress_percent}%</span></div>
                  <div className="mt-2 h-2 rounded-full bg-line" role="progressbar" aria-valuenow={p.progress_percent} aria-valuemin={0} aria-valuemax={100} aria-label="Project progress">
                    <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${p.progress_percent}%` }} />
                  </div>
                </div>
                {stageIdx >= 0 && (
                  <ol className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Project stages">
                    {PROJECT_STAGES.map((s, i) => (
                      <li key={s} aria-current={i === stageIdx ? "step" : undefined} className={i <= stageIdx ? "font-semibold" : "text-stone-dark"}>
                        <span aria-hidden className={`mr-2 inline-block h-2 w-2 rounded-full ${i <= stageIdx ? "bg-gold" : "bg-line"}`} />{STATUS_LABEL[s]}
                      </li>
                    ))}
                  </ol>
                )}
                <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  <div><dt className="text-stone-dark">Start date</dt><dd>{fmtDate(p.start_date)}</dd></div>
                  <div><dt className="text-stone-dark">Expected completion</dt><dd>{fmtDate(p.expected_completion)}</dd></div>
                </dl>
                {p.project_updates?.length > 0 && (
                  <div className="mt-8">
                    <h3 className="font-semibold">Updates</h3>
                    <ol className="mt-4 space-y-5 border-l border-line pl-5">
                      {p.project_updates.map((u) => (
                        <li key={u.id} className="relative">
                          <span aria-hidden className="absolute -left-[1.62rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-gold bg-white" />
                          <p className="font-semibold">{u.title}</p>
                          <p className="text-xs text-stone-dark">{fmtDate(u.created_at)}{u.progress_percent != null ? `, ${u.progress_percent}% complete` : ""}</p>
                          {u.body && <p className="mt-1 text-sm text-stone-dark">{u.body}</p>}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
