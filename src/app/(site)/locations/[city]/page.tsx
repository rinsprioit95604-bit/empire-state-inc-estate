import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { FinalCta } from "@/components/home/Sections";
import { cities, getCity, localServices } from "@/content/locations";
import { getService, services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/locations/[city]">): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c) return {};
  return pageMetadata({
    title: `Home Construction & Remodeling in ${c.name}, IN`,
    description: `Kitchen, bathroom and whole-home remodeling plus new home construction for ${c.name}, Indiana homeowners. ${c.housing.slice(0, 80)}…`.slice(0, 160),
    path: `/locations/${c.slug}`,
  });
}

export default async function CityPage({ params }: PageProps<"/locations/[city]">) {
  const c = getCity((await params).city);
  if (!c) notFound();
  const keys = Object.keys(localServices) as (keyof typeof localServices)[];
  const localFaqs = keys.flatMap((k) => c.pages[k].faqs.slice(0, 1));

  return (
    <>
      <PageHeader title={`Home construction & remodeling in ${c.name}, IN`} lead={c.intro}
        crumbs={[{ name: "Service Areas", path: "/locations" }, { name: c.name, path: `/locations/${c.slug}` }]}>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/estimate" className="btn btn-gold">Get a free estimate in {c.name}</Link>
        </div>
      </PageHeader>

      <section className="bg-warm py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="t-h3">Homes in {c.name}</h2>
            <p className="mt-4 prose-measure text-stone-dark">{c.housing}</p>
            <h2 className="t-h3 mt-14">Popular projects in {c.name}</h2>
            <ul className="mt-6 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2">
              {keys.map((k) => {
                const svc = getService(localServices[k].serviceSlug)!;
                return (
                  <li key={k} className="bg-warm">
                    <Link href={`/locations/${c.slug}/${k}`} className="group block p-6 hover:bg-white">
                      <ServiceGlyph visual={svc.visual} className="h-10 w-16 text-gold-deep" />
                      <span className="mt-3 block font-display text-xl group-hover:text-gold-deep">{localServices[k].label}</span>
                      <span className="mt-1 block text-sm text-stone-dark">{c.pages[k].body[0].slice(0, 110)}…</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <h2 className="font-sans text-sm font-semibold">All services available in {c.name}</h2>
            <ul className="mt-4 space-y-2">
              {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="link-draft">{s.name}</Link></li>)}
            </ul>
            <h2 className="mt-10 font-sans text-sm font-semibold">Nearby areas we serve</h2>
            <ul className="mt-4 space-y-2">
              {c.nearby.map((n) => {
                const nc = cities.find((x) => x.name === n)!;
                return <li key={n}><Link href={`/locations/${nc.slug}`} className="link-draft">{n}, IN</Link></li>;
              })}
            </ul>
            {!c.hasOffice && <p className="mt-10 text-sm text-stone-dark">We serve {c.name} from our central Indiana team; we don&apos;t operate a storefront office in {c.name}.</p>}
          </aside>
        </div>
      </section>

      <section className="bg-paper py-20 md:py-28">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <h2 className="t-h2 md:col-span-4">{c.name} homeowner questions</h2>
          <div className="md:col-span-8"><Faq items={localFaqs} /></div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
