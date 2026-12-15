import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EstimateForm } from "@/components/forms/EstimateForm";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a Free Estimate",
  description: "Request a free, no-obligation estimate for home construction or remodeling anywhere in the United States.",
  path: "/estimate",
});

export default function EstimatePage() {
  return (
    <>
      <PageHeader title="Request a free estimate" crumbs={[{ name: "Free Estimate", path: "/estimate" }]}
        lead="Tell us about your property and project. It takes about three minutes, and there's no obligation." />
      <section className="bg-canvas py-12 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Suspense fallback={<div className="h-[36rem] rounded-sm border border-line bg-surface" />}>
              <EstimateForm />
            </Suspense>
          </div>
          <aside className="lg:col-span-4">
            <h2 className="t-h3">What happens next</h2>
            <ol className="mt-6 space-y-5">
              {[
                ["Instant confirmation", "You'll see your inquiry ID right away, and our team gets your request instantly."],
                ["Review", "Our team reviews your details and any photos you've shared."],
                ["Consultation", "We contact you by your preferred method to schedule a call or site visit."],
                ["Written estimate", "After assessing the project, we prepare a detailed written estimate."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold text-sm font-semibold text-accent-fg">{i + 1}</span>
                  <span><b className="block">{t}</b><span className="text-muted">{b}</span></span>
                </li>
              ))}
            </ol>
            <div className="mt-10 border-t border-line pt-6">
              <p className="text-muted">Prefer to talk?</p>
              <PhoneLink className="btn btn-outline mt-3" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
