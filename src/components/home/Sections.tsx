import Link from "next/link";
import { company } from "@/content/company";
import { services } from "@/content/services";
import { cities } from "@/content/locations";
import { advantages, generalFaqs, processSteps } from "@/content/site";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { DemoBadge } from "@/components/ui/DemoNotice";
import { Faq } from "@/components/ui/Faq";
import { StatCounter } from "@/components/ui/StatCounter";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { getPublishedTestimonials } from "@/lib/public-data";
import { sampleProjects } from "@/content/projects";
import { ProjectIllustration } from "@/components/ui/ProjectIllustration";

export function TrustIntro() {
  const credentials = [
    company.licenseNumber && `Licensed contractor, #${company.licenseNumber}`,
    company.insured && "Fully insured",
    company.yearsInBusiness && `${company.yearsInBusiness} years in business`,
    company.warranty,
    ...company.certifications,
  ].filter(Boolean) as string[];

  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="intro-title">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="dimension">About Empire State Inc.</p>
          <h2 id="intro-title" className="t-h2 mt-5">Building your dream home. Creating your future.</h2>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <p className="t-lead text-fg/85">
            Empire State Inc. is a full-service home construction and remodeling company serving homeowners throughout
            Indiana — from Indianapolis and Hamilton County to Fort Wayne, Evansville, South Bend and Northwest Indiana. From a
            single bathroom to a new custom home, we plan the work carefully, price it in writing and manage every trade through
            one project lead.
          </p>
          {credentials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {credentials.map((c) => <li key={c} className="border border-line px-3 py-1.5 text-sm">{c}</li>)}
            </ul>
          )}
          <dl className="mt-12 grid grid-cols-2 gap-8 border-t border-line pt-8 sm:grid-cols-4">
            <StatCounter value={services.length} label="Services offered" />
            <StatCounter value={92} label="Indiana counties in our service area" />
            <StatCounter value={processSteps.length} label="Step process" />
            <StatCounter value={1} label="Project lead per job" />
          </dl>
          <Link href="/about" className="link-draft mt-10 inline-block font-semibold">More about our company</Link>
        </div>
      </div>
    </section>
  );
}

const featured = ["new-home-construction", "kitchen-remodeling", "bathroom-remodeling", "whole-home-remodeling"];

export function ServicesSection() {
  const lead = services.filter((s) => featured.includes(s.slug));
  const rest = services.filter((s) => !featured.includes(s.slug));
  return (
    <section className="bg-canvas-alt py-24 md:py-32" aria-labelledby="services-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="dimension">Services</p>
            <h2 id="services-title" className="t-h2 mt-5 max-w-xl">Everything your home needs, under one contract.</h2>
          </div>
          <Link href="/services" className="link-draft font-semibold">All {services.length} services</Link>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
          {lead.map((s) => (
            <li key={s.slug} className="group relative bg-canvas p-8 transition-colors hover:bg-surface md:p-10">
              <ServiceGlyph visual={s.visual} className="h-20 w-32 text-accent-fg transition-transform duration-500 group-hover:-translate-y-1" />
              <h3 className="t-h3 mt-6">{s.name}</h3>
              <p className="mt-3 max-w-md text-muted">{s.short}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
                <Link href={`/services/${s.slug}`} className="link-draft">Learn more<span className="sr-only"> about {s.name}</span></Link>
                <Link href={`/estimate?service=${s.slug}`} className="link-draft text-accent-fg">Get estimate<span className="sr-only"> for {s.name}</span></Link>
              </div>
            </li>
          ))}
        </ul>

        <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((s) => (
            <li key={s.slug} className="border-b border-line">
              <Link href={`/services/${s.slug}`} className="group flex items-center gap-4 py-5">
                <ServiceGlyph visual={s.visual} className="h-8 w-12 shrink-0 text-accent-fg" />
                <span>
                  <span className="block font-semibold group-hover:text-accent-fg">{s.name}</span>
                  <span className="block text-sm text-muted line-clamp-1">{s.short}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FeaturedProjects() {
  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="projects-title">
      <div className="container-x">
        <p className="dimension">Featured projects</p>
        <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="projects-title" className="t-h2 max-w-xl">Recent work across Indiana.</h2>
          <DemoBadge className="text-accent-fg">Sample layouts — real projects coming soon</DemoBadge>
        </div>
        <ul className="mt-14 grid gap-8 md:grid-cols-3">
          {sampleProjects.map((p, i) => (
            <li key={p.slug} className={i === 0 ? "md:col-span-2 md:row-span-2" : ""}>
              <Link href="/projects" className="group block">
                <div className={`relative overflow-hidden rounded-sm bg-night ${i === 0 ? "aspect-[4/3] md:aspect-auto md:h-[34rem]" : "aspect-[4/3]"}`}>
                  <ProjectIllustration kind={p.kind} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  <DemoBadge className="absolute left-3 top-3 bg-night/70 text-snow" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl">{p.name}</h3>
                  <span className="text-sm text-muted">{p.city}, IN</span>
                </div>
                <p className="mt-1 text-sm text-accent-fg">{p.category}</p>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-24 grid items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h3 className="t-h3">Before &amp; after</h3>
            <p className="mt-4 text-muted">Drag the handle to compare. Real before-and-after photographs from completed projects will replace these drawings.</p>
            <Link href="/before-after" className="link-draft mt-6 inline-block font-semibold">See the before &amp; after gallery</Link>
          </div>
          <div className="md:col-span-8">
            <BeforeAfterSlider label="Kitchen remodel comparison (illustration)" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="band-dark bg-canvas-alt py-24 text-fg md:py-32" aria-labelledby="why-title">
      <div className="container-x grid gap-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="dimension">Why choose us</p>
          <h2 id="why-title" className="t-h2 mt-5">How we work, in writing.</h2>
          <p className="mt-5 text-fg/70">These are commitments you can hold us to on every project — not slogans.</p>
          <Link href="/why-choose-us" className="link-draft mt-8 inline-block font-semibold text-accent-fg">Read our commitments</Link>
        </div>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 md:col-span-8">
          {advantages.map((a) => (
            <li key={a.title} className="border-t border-line pt-6">
              <h3 className="font-sans text-lg font-semibold text-fg">{a.title}</h3>
              <p className="mt-2 text-fg/65">{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="process-title">
      <div className="container-x">
        <p className="dimension">Our process</p>
        <h2 id="process-title" className="t-h2 mt-5 max-w-xl">Six steps from first call to final walkthrough.</h2>
        <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {processSteps.map((s) => (
            <li key={s.n} className="relative pl-14">
              <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-gold font-display text-lg text-accent-fg" aria-hidden>{s.n}</span>
              <h3 className="font-sans text-lg font-semibold"><span className="sr-only">Step {s.n}: </span>{s.title}</h3>
              <p className="mt-2 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ServiceAreas() {
  return (
    <section className="bg-canvas-alt py-24 md:py-32" aria-labelledby="areas-title">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="dimension">Service areas</p>
          <h2 id="areas-title" className="t-h2 mt-5">Serving all of Indiana.</h2>
          <p className="mt-5 max-w-md text-muted">We work only in Indiana, so we know the state&apos;s homes, codes and weather — from lake-effect snow up north to Ohio River humidity down south. Here are the communities with local pages; ask us about anywhere in the state.</p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line grid-cols-2 sm:grid-cols-3 md:col-span-7">
          {cities.map((c) => (
            <li key={c.slug} className="bg-canvas">
              <Link href={`/locations/${c.slug}`} className="group block p-5 hover:bg-surface">
                <span className="block font-display text-xl group-hover:text-accent-fg">{c.name}</span>
                <span className="mt-1 block text-sm text-muted">{c.county}, Indiana</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Testimonials() {
  const items = await getPublishedTestimonials();
  if (items.length === 0) return null; // only genuine, approved reviews are ever shown
  return (
    <section className="bg-canvas py-24 md:py-32" aria-labelledby="reviews-title">
      <div className="container-x">
        <p className="dimension">Customer reviews</p>
        <h2 id="reviews-title" className="t-h2 mt-5">What homeowners say.</h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-3">
          {items.map((t) => (
            <li key={t.id}>
              <figure>
                <blockquote className="font-display text-xl leading-snug">&ldquo;{t.body}&rdquo;</blockquote>
                <figcaption className="mt-4 text-sm text-muted">{t.display_name}{t.city ? `, ${t.city}` : ""}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section className="bg-canvas-alt py-24 md:py-32" aria-labelledby="faq-title">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="dimension">Questions</p>
          <h2 id="faq-title" className="t-h2 mt-5">Frequently asked.</h2>
          <Link href="/faq" className="link-draft mt-6 inline-block font-semibold">All FAQs</Link>
        </div>
        <div className="md:col-span-8"><Faq items={generalFaqs} /></div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="blueprint-grid band-dark py-24 text-fg md:py-32" aria-labelledby="cta-title">
      <div className="container-x flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
        <h2 id="cta-title" className="t-h1 max-w-2xl">Let&apos;s build something beautiful together.</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/estimate" className="btn btn-gold">Get a free estimate</Link>
          <Link href="/consultation" className="btn btn-outline-light">Schedule a consultation</Link>
        </div>
      </div>
    </section>
  );
}
