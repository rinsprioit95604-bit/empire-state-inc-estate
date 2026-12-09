import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { Faq } from "@/components/ui/Faq";
import { FinalCta } from "@/components/home/Sections";
import { ViewTracker } from "@/components/ui/ViewTracker";
import { getService, services } from "@/content/services";
import { cities, localServices } from "@/content/locations";
import { JsonLd, pageMetadata, serviceSchema } from "@/lib/seo";
import { company } from "@/content/company";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import { StockPhoto, PhotoCredit } from "@/components/gallery/StockPhoto";
import { photosFor, servicePhotoCategories } from "@/content/photos";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return pageMetadata({ title: s.seoTitle.replace(/ \| Empire State Inc\.$/, ""), description: s.seoDescription, path: `/services/${s.slug}` });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const localKey = (Object.keys(localServices) as (keyof typeof localServices)[]).find((k) => localServices[k].serviceSlug === s.slug);
  const related = services.filter((x) => x.slug !== s.slug && x.visual !== "tools").slice(0, 3);
  const cats = servicePhotoCategories[s.slug] ?? ["Living spaces"];
  const hero = photosFor(cats, 1)[0];

  return (
    <>
      <JsonLd data={serviceSchema({ name: s.name, description: s.seoDescription, path: `/services/${s.slug}`, areas: [...company.serviceArea] })} />
      <ViewTracker event="view_service" params={{ service: s.name }} />
      <PageHeader title={s.name} lead={s.short} crumbs={[{ name: "Services", path: "/services" }, { name: s.name, path: `/services/${s.slug}` }]}>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href={`/estimate?service=${s.slug}`} className="btn btn-gold">Get a free estimate</Link>
          <Link href="/consultation" className="btn btn-outline-light">Schedule a consultation</Link>
        </div>
      </PageHeader>

      <section className="bg-canvas py-14 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="t-lead prose-measure">{s.intro}</p>
            <h2 className="t-h3 mt-14">What&apos;s included</h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {s.includes.map((i) => (
                <li key={i} className="flex gap-3 border-b border-line py-3.5">
                  <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-gold-deep" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            <h2 className="t-h3 mt-14">Planning notes</h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              {s.planning.map((p) => (
                <div key={p.title}>
                  <h3 className="font-sans text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 text-muted">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="overflow-hidden rounded-sm border border-line bg-canvas-alt">
              {hero && (
                <figure>
                  <StockPhoto photo={hero} aspect={[4, 3]} sizes="(min-width: 1024px) 30vw, 100vw" priority className="aspect-[4/3] w-full" />
                  <figcaption className="px-4 pt-2 text-xs text-muted"><PhotoCredit photo={hero} /></figcaption>
                </figure>
              )}
              <div className="p-8 pt-6">
              <h2 className="font-display text-2xl">Start with a free estimate</h2>
              <p className="mt-3 text-muted">Share a few details and photos. We&apos;ll follow up to schedule a consultation — no obligation.</p>
              <Link href={`/estimate?service=${s.slug}`} className="btn btn-dark mt-6 w-full">Request estimate</Link>
              </div>
            </div>
            <div className="mt-10">
              <h2 className="font-sans text-sm font-semibold">Available in</h2>
              <ul className="mt-3 space-y-2">
                {cities.map((c) => (
                  <li key={c.slug}>
                    <Link href={localKey ? `/locations/${c.slug}/${localKey}` : `/locations/${c.slug}`} className="link-draft">
                      {localKey ? `${localServices[localKey].label} in ${c.name}` : `${c.name}, IN`}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-canvas py-20 md:py-24" aria-labelledby="install-gallery">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 id="install-gallery" className="t-h2">{s.name} ideas</h2>
              <p className="mt-3 max-w-2xl text-muted">Inspiration photos (not Empire State Inc. projects). Our own {s.name.toLowerCase()} photos will be added as projects are completed.</p>
            </div>
            <Link href={`/estimate?service=${s.slug}`} className="btn btn-gold">Get a free consultation</Link>
          </div>
          <div className="mt-10"><PhotoGallery compact initial={cats} limit={6} /></div>
        </div>
      </section>

      <section className="bg-canvas-alt py-14 md:py-28">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <h2 className="t-h2 md:col-span-4">{s.name} questions</h2>
          <div className="md:col-span-8"><Faq items={s.faqs.map((f) => ({ q: f.q, a: f.a }))} /></div>
        </div>
      </section>

      <section className="bg-canvas py-20">
        <div className="container-x">
          <h2 className="t-h3">Related services</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/services/${r.slug}`} className="group flex items-center gap-4 border-b border-line py-4">
                  <ServiceGlyph visual={r.visual} className="h-8 w-12 text-accent-fg" />
                  <span className="font-semibold group-hover:text-accent-fg">{r.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
