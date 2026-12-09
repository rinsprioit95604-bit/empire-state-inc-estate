import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { cities, localServices } from "@/content/locations";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Service Areas — Indiana",
  description: "Empire State Inc. provides home construction and remodeling in communities across Indiana.",
  path: "/locations",
});

export default function LocationsPage() {
  return (
    <>
      <PageHeader title="Service areas" crumbs={[{ name: "Service Areas", path: "/locations" }]}
        lead="We serve homeowners throughout Indiana. These communities have dedicated local pages — if your town isn&apos;t listed, ask us; Indiana is our only market." />
      <section className="bg-canvas py-20 md:py-28">
        <div className="container-x grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
          {cities.map((c) => (
            <article key={c.slug} className="bg-canvas p-8 md:p-10">
              <h2 className="font-display text-3xl"><Link href={`/locations/${c.slug}`} className="hover:text-accent-fg">{c.name}</Link></h2>
              <p className="mt-1 text-sm text-muted">{c.county}, Indiana</p>
              <p className="mt-4 text-muted">{c.intro}</p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                {(Object.keys(localServices) as (keyof typeof localServices)[]).map((k) => (
                  <li key={k}><Link href={`/locations/${c.slug}/${k}`} className="link-draft">{localServices[k].label}</Link></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
