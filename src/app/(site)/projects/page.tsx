import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { DemoBadge } from "@/components/ui/DemoNotice";
import { ProjectIllustration } from "@/components/ui/ProjectIllustration";
import { sampleProjects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Projects",
  description: "Home construction and remodeling projects by Empire State Inc. across Indianapolis, Carmel, Fishers and Noblesville.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Our projects" crumbs={[{ name: "Projects", path: "/projects" }]}
        lead="Completed work from across central Indiana. Each case study will include the location, scope, timeline and before-and-after photographs." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x">
          <div className="mb-10 rounded-sm border border-dashed border-gold-deep/50 bg-paper p-5 text-sm text-stone-dark">
            <DemoBadge className="mr-2 text-gold-deep">Demonstration</DemoBadge>
            The entries below are sample layouts using illustrations. They are not completed Empire State Inc. projects and will be
            replaced with real, photographed work managed from the admin dashboard.
          </div>
          <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {sampleProjects.map((p) => (
              <li key={p.slug}>
                <article>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-charcoal">
                    <ProjectIllustration kind={p.kind} className="absolute inset-0 h-full w-full" />
                    <DemoBadge className="absolute left-3 top-3 bg-ink/70 text-warm" />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-2xl">{p.name}</h2>
                    <span className="text-sm text-stone-dark">{p.city}, IN</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-gold-deep">{p.category}</p>
                  <p className="mt-3 text-stone-dark">{p.description}</p>
                </article>
              </li>
            ))}
          </ul>
          <div className="mt-16 flex flex-wrap gap-6 text-sm font-semibold">
            <Link href="/gallery" className="link-draft">Project gallery</Link>
            <Link href="/before-after" className="link-draft">Before &amp; after</Link>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
