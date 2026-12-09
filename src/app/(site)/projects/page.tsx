import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Projects",
  description: "Home construction and remodeling projects by Empire State Inc. across Indiana.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Our projects" crumbs={[{ name: "Projects", path: "/projects" }]}
        lead="Case studies of completed Empire State Inc. work — location, scope, timeline and before-and-after photos — will be published here as projects are documented." />
      <section className="bg-canvas py-12 md:py-24">
        <div className="container-x">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="t-h2">Ideas while our portfolio is photographed.</h2>
              <p className="mt-3 max-w-2xl text-muted">The photos below are inspiration images from Unsplash, labelled as such — not Empire State Inc. projects.</p>
            </div>
            <Link href="/gallery" className="btn btn-outline">Full gallery with filters</Link>
          </div>
          <PhotoGallery compact limit={9} />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
