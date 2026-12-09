import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta, ProcessSection } from "@/components/home/Sections";
import { company } from "@/content/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Empire State Inc.",
  description: "Empire State Inc. is a full-service home construction and remodeling company serving communities across Indiana.",
  path: "/about",
});

export default function AboutPage() {
  const facts = [
    company.foundedYear && ["Founded", String(company.foundedYear)],
    company.yearsInBusiness && ["Years in business", String(company.yearsInBusiness)],
    company.licenseNumber && ["License", `#${company.licenseNumber}`],
    company.insured && ["Insurance", "Fully insured"],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <PageHeader title="About Empire State Inc." crumbs={[{ name: "About", path: "/about" }]}
        lead="A full-service construction and remodeling company built around clear communication, careful planning and work we're proud to put our name on." />
      <section className="bg-canvas py-14 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="space-y-6 text-lg leading-relaxed lg:col-span-7">
            <h2 className="t-h2">Building your dream home. Creating your future.</h2>
            <p>
              Empire State Inc. builds new homes and remodels existing ones for homeowners across Indiana. Our work ranges from
              kitchen and bathroom remodels to basements, additions, exterior renovation and complete custom homes.
            </p>
            <p>
              Whatever the size of the project, we follow the same approach: understand what you want, assess the property honestly,
              put the scope and price in writing, and manage the work through one accountable project lead from start to finish.
            </p>
            <p>
              We work only in Indiana — from Indianapolis and Hamilton County to Fort Wayne, Evansville, South Bend and the Calumet Region. Staying in one state means we know the housing stock, the
              permitting process and the weather that shapes how homes here should be built.
            </p>
            {/* PENDING: founder story, team members and photos — add once provided by the company. */}
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            {facts.length > 0 ? (
              <dl className="divide-y divide-line border-y border-line">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between py-4"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
            ) : (
              <div className="rounded-sm border border-dashed border-line p-6 text-sm text-muted">
                Company history, team profiles and verified credentials (license, insurance, years in business) will be published here once confirmed.
              </div>
            )}
            <Link href="/why-choose-us" className="link-draft mt-8 inline-block font-semibold">Our commitments to you</Link>
          </aside>
        </div>
      </section>
      <ProcessSection />
      <FinalCta />
    </>
  );
}
