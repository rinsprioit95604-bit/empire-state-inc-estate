import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { ViewTracker } from "@/components/ui/ViewTracker";
import { EstimateForm } from "@/components/forms/EstimateForm";
import { cities, getCity, isLocalService, localServices, type LocalService } from "@/content/locations";
import { getService } from "@/content/services";
import { JsonLd, pageMetadata, serviceSchema } from "@/lib/seo";

export function generateStaticParams() {
  return cities.flatMap((c) => (Object.keys(localServices) as LocalService[]).map((s) => ({ city: c.slug, service: s })));
}

function resolve(city: string, service: string) {
  const c = getCity(city);
  if (!c || !isLocalService(service)) return null;
  return { c, key: service, page: c.pages[service], svc: getService(localServices[service].serviceSlug)! };
}

export async function generateMetadata({ params }: PageProps<"/locations/[city]/[service]">): Promise<Metadata> {
  const p = await params;
  const r = resolve(p.city, p.service);
  if (!r) return {};
  return pageMetadata({
    title: `${localServices[r.key].label} ${r.c.name}, IN`,
    description: `${r.page.body[0].slice(0, 120).replace(/\s+\S*$/, "")}. Free estimates from Empire State Inc.`.slice(0, 160),
    path: `/locations/${r.c.slug}/${r.key}`,
  });
}

export default async function LocalServicePage({ params }: PageProps<"/locations/[city]/[service]">) {
  const p = await params;
  const r = resolve(p.city, p.service);
  if (!r) notFound();
  const { c, key, page, svc } = r;
  const label = localServices[key].label;
  const siblings = (Object.keys(localServices) as LocalService[]).filter((k) => k !== key);
  const otherCities = cities.filter((x) => x.slug !== c.slug);
  const path = `/locations/${c.slug}/${key}`;

  return (
    <>
      <JsonLd data={serviceSchema({ name: `${label} in ${c.name}, IN`, description: page.body[0], path, areas: [c.name] })} />
      <ViewTracker event="view_service" params={{ service: label, city: c.name, page_type: "local_landing" }} />
      <PageHeader title={page.headline} lead={page.body[0]}
        crumbs={[{ name: "Service Areas", path: "/locations" }, { name: c.name, path: `/locations/${c.slug}` }, { name: label, path }]}>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#local-estimate" className="btn btn-gold">Get a free {label.toLowerCase()} estimate</a>
          <Link href={`/services/${svc.slug}`} className="btn btn-outline-light">About {svc.name.toLowerCase()}</Link>
        </div>
      </PageHeader>

      <section className="bg-canvas py-14 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {page.body.slice(1).map((para) => <p key={para} className="t-lead prose-measure">{para}</p>)}
            <h2 className="t-h3 mt-12">What we plan for in {c.name}</h2>
            <ul className="mt-6">
              {page.considerations.map((i) => (
                <li key={i} className="flex gap-3 border-b border-line py-3.5"><span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-gold-deep" />{i}</li>
              ))}
            </ul>
            <h2 className="t-h3 mt-12">Included in our {svc.name.toLowerCase()} service</h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {svc.includes.slice(0, 6).map((i) => <li key={i} className="border-b border-line py-3 text-muted">{i}</li>)}
            </ul>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-sm border border-line bg-canvas-alt p-7">
              <ServiceGlyph visual={svc.visual} className="h-20 w-32 text-accent-fg" />
              <p className="mt-4 text-sm text-muted">Project photos from {c.name} will be added here as projects are completed and documented.</p>
            </div>
            <h2 className="mt-10 font-sans text-sm font-semibold">More services in {c.name}</h2>
            <ul className="mt-3 space-y-2">
              {siblings.map((k) => <li key={k}><Link href={`/locations/${c.slug}/${k}`} className="link-draft">{localServices[k].label} in {c.name}</Link></li>)}
            </ul>
            <h2 className="mt-8 font-sans text-sm font-semibold">{label} nearby</h2>
            <ul className="mt-3 space-y-2">
              {otherCities.map((o) => <li key={o.slug}><Link href={`/locations/${o.slug}/${key}`} className="link-draft">{label} in {o.name}</Link></li>)}
            </ul>
          </aside>
        </div>
      </section>

      <section className="bg-canvas-alt py-14 md:py-28">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <h2 className="t-h2 md:col-span-4">{label} in {c.name}: common questions</h2>
          <div className="md:col-span-8"><Faq items={[...page.faqs, ...svc.faqs.slice(0, 1)]} /></div>
        </div>
      </section>

      <section id="local-estimate" className="bg-canvas py-14 md:py-28">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="t-h2">Get your free {c.name} estimate.</h2>
            <p className="mt-4 text-muted">No obligation. We&apos;ll follow up to schedule a consultation at your {c.name} home.</p>
          </div>
          <div className="md:col-span-8">
            <Suspense fallback={<div className="h-[32rem] rounded-sm border border-line bg-surface" />}>
              <EstimateForm compact defaultService={svc.slug} defaultCity={c.name} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
