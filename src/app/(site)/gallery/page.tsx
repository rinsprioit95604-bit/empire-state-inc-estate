import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { TransformationGallery } from "@/components/gallery/TransformationGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Project Gallery — Before & After Transformations",
  description: "Browse kitchen, bathroom, basement, exterior, outdoor living and utility-room transformations by Empire State Inc. in Indiana.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHeader title="Project gallery" crumbs={[{ name: "Gallery", path: "/gallery" }]}
        lead="Hover a card to see the before, or open it to compare side by side. These are illustrated concepts; photographs of completed Empire State Inc. projects will be added here." />
      <section className="bg-canvas py-20 md:py-28">
        <div className="container-x"><TransformationGallery /></div>
      </section>
      <FinalCta />
    </>
  );
}
