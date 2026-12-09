import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Before & After Home Renovations",
  description: "Before-and-after home renovation photos from Empire State Inc. projects in Indiana, plus ideas for kitchens, baths, exteriors and outdoor living.",
  path: "/before-after",
});

export default function BeforeAfterPage() {
  return (
    <>
      <PageHeader title="Before & after" crumbs={[{ name: "Before & After", path: "/before-after" }]}
        lead="Every completed project is photographed before work starts and again at handover, from the same angle. Those pairs will be published here." />
      <section className="bg-canvas py-16 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="t-h2">From construction to finished.</h2>
            <p className="mt-4 text-muted">Until our own before-and-after pairs are ready, browse construction-stage and finished-space inspiration photos below.</p>
            <Link href="/estimate" className="btn btn-gold mt-8">Plan your transformation</Link>
          </div>
        </div>
      </section>
      <section className="bg-canvas-alt py-12 md:py-24">
        <div className="container-x"><PhotoGallery initial={["Construction", "Kitchens", "Bathrooms"]} /></div>
      </section>
      <FinalCta />
    </>
  );
}
