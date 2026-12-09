import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta, WhyChooseUs } from "@/components/home/Sections";
import { company } from "@/content/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Why Choose Empire State Inc.",
  description: "Written estimates, one accountable project lead, changes approved in writing and an online project portal.",
  path: "/why-choose-us",
});

export default function WhyPage() {
  const creds = [
    company.licenseNumber && `Licensed — #${company.licenseNumber}`,
    company.insured && "Fully insured",
    company.yearsInBusiness && `${company.yearsInBusiness} years in business`,
    company.warranty && `Warranty: ${company.warranty}`,
    ...company.certifications,
  ].filter(Boolean) as string[];

  return (
    <>
      <PageHeader title="Why choose us" crumbs={[{ name: "Why Choose Us", path: "/why-choose-us" }]}
        lead="We'd rather show you how we work than make promises. Here's what you can expect on every project." />
      <WhyChooseUs />
      <section className="bg-warm py-20">
        <div className="container-x grid gap-10 md:grid-cols-12">
          <h2 className="t-h3 md:col-span-4">Credentials</h2>
          <div className="md:col-span-8">
            {creds.length ? (
              <ul className="flex flex-wrap gap-2">{creds.map((c) => <li key={c} className="border border-line px-3 py-2">{c}</li>)}</ul>
            ) : (
              <p className="text-stone-dark">License, insurance and warranty details will be listed here once verified. Ask us for proof of insurance at your consultation — any contractor should provide it.</p>
            )}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
