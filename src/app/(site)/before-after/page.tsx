import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { TransformationGallery } from "@/components/gallery/TransformationGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Before & After Home Transformations",
  description: "Compare before-and-after kitchen, bathroom, basement, exterior and outdoor living transformations in Indiana.",
  path: "/before-after",
});

export default function BeforeAfterPage() {
  return (
    <>
      <PageHeader title="Before & after" crumbs={[{ name: "Before & After", path: "/before-after" }]}
        lead="Drag the handle, use your arrow keys, or open any transformation below. Illustrated concepts until real project photographs are added." />
      <section className="bg-canvas py-20 md:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <BeforeAfterSlider label="Exterior makeover (illustration)" kind="exterior" />
          </div>
          <div className="lg:col-span-4">
            <p className="dimension">18 transformations</p>
            <h2 className="t-h2 mt-5">See what&apos;s possible.</h2>
            <p className="mt-4 text-muted">
              Kitchens, bathrooms, basements, exteriors, decks and utility rooms. For every completed project we&apos;ll photograph the
              space before work starts and again at handover, from the same angle, and publish the pair here.
            </p>
            <Link href="/estimate" className="btn btn-gold mt-8">Plan your transformation</Link>
          </div>
        </div>
      </section>
      <section className="bg-canvas-alt py-20 md:py-28">
        <div className="container-x"><TransformationGallery /></div>
      </section>
      <FinalCta />
    </>
  );
}
