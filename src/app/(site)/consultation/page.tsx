import { PageHeader } from "@/components/ui/PageHeader";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Schedule a Consultation",
  description: "Request a free consultation at your home, by phone or video with Empire State Inc.",
  path: "/consultation",
});

export default function ConsultationPage() {
  return (
    <>
      <PageHeader title="Schedule a consultation" crumbs={[{ name: "Schedule a Consultation", path: "/consultation" }]}
        lead="Pick a preferred day and time. We'll confirm by your preferred contact method." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7"><ConsultationForm /></div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <h2 className="t-h3">What to expect</h2>
            <ul className="mt-5 space-y-4 text-stone-dark">
              <li>Consultations are free and typically take 30–60 minutes.</li>
              <li>For on-site visits, we&apos;ll walk the space, take measurements and discuss options.</li>
              <li>Have photos, inspiration images or plans? Bring them, or upload them through the estimate form.</li>
              <li>You&apos;ll receive a written estimate after we&apos;ve assessed the project.</li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
