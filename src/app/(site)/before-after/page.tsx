import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Before & After",
  description: "Compare before-and-after transformations from home remodeling projects in central Indiana.",
  path: "/before-after",
});

export default function BeforeAfterPage() {
  return (
    <>
      <PageHeader title="Before & after" crumbs={[{ name: "Before & After", path: "/before-after" }]}
        lead="Drag the handle (or use your arrow keys) to compare. These are illustrations until real project photographs are added." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x grid gap-16 md:grid-cols-2">
          <BeforeAfterSlider label="Kitchen remodel (illustration)" kind="kitchen" />
          <div className="flex flex-col justify-center">
            <h2 className="t-h3">How real comparisons will appear</h2>
            <p className="mt-4 text-stone-dark">
              For each completed project, we&apos;ll photograph the space before work begins and again after completion from the same angle,
              then publish the pair here with the project location and scope. Admins upload these photos as &ldquo;before&rdquo; and
              &ldquo;after&rdquo; images on the project record.
            </p>
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
