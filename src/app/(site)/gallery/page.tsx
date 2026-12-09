import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { GalleryGrid } from "@/components/ui/GalleryGrid";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Project Gallery",
  description: "Browse kitchens, bathrooms, basements, exteriors and outdoor living projects by Empire State Inc.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHeader title="Project gallery" crumbs={[{ name: "Gallery", path: "/gallery" }]}
        lead="Filter by project type. Photographs of completed Empire State Inc. work will appear here as projects are documented." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x"><GalleryGrid /></div>
      </section>
      <FinalCta />
    </>
  );
}
