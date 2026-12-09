import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Home Renovation Photo Gallery",
  description: "Browse kitchen, bathroom, basement, exterior, deck and patio heating ideas for your Indiana home renovation.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHeader title="Renovation photo gallery" crumbs={[{ name: "Gallery", path: "/gallery" }]}
        lead="Filter by project type and open any photo to see it full size. These are inspiration photos; photographs of completed Empire State Inc. projects will be added as they are documented." />
      <section className="bg-canvas py-12 md:py-24">
        <div className="container-x"><PhotoGallery /></div>
      </section>
      <FinalCta />
    </>
  );
}
