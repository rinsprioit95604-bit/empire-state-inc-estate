import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { FinalCta } from "@/components/home/Sections";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Services — Home Construction & Remodeling",
  description: "New home construction, kitchen and bathroom remodeling, basements, additions, roofing and more for homeowners in central Indiana.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader title="Our services" crumbs={[{ name: "Services", path: "/services" }]}
        lead="From new custom homes to single-room remodels, every project gets a written estimate, one project lead and a clear schedule." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x">
          <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.slug} className="flex flex-col bg-warm p-8 hover:bg-white">
                <ServiceGlyph visual={s.visual} className="h-16 w-24 text-gold-deep" />
                <h2 className="mt-5 font-display text-2xl">{s.name}</h2>
                <p className="mt-3 flex-1 text-stone-dark">{s.short}</p>
                <div className="mt-6 flex gap-5 text-sm font-semibold">
                  <Link href={`/services/${s.slug}`} className="link-draft">Learn more<span className="sr-only"> about {s.name}</span></Link>
                  <Link href={`/estimate?service=${s.slug}`} className="link-draft text-gold-deep">Get estimate<span className="sr-only"> for {s.name}</span></Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
