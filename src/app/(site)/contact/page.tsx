import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { company } from "@/content/company";
import { cities } from "@/content/locations";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact Us",
  description: "Contact Empire State Inc. about home construction or remodeling in Indianapolis, Carmel, Fishers or Noblesville.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" crumbs={[{ name: "Contact", path: "/contact" }]}
        lead="Questions about a project, an existing request or working with us? Send a message and our team will reply." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7"><ContactForm /></div>
          <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
            <div>
              <h2 className="font-sans text-sm font-semibold">Ready for pricing?</h2>
              <p className="mt-2 text-stone-dark">The fastest way to get started is the estimate form — it collects the details we need.</p>
              <Link href="/estimate" className="btn btn-dark mt-4">Request a free estimate</Link>
            </div>
            <div>
              <h2 className="font-sans text-sm font-semibold">Talk to us</h2>
              <div className="mt-3 space-y-2">
                {company.phone ? <PhoneLink className="inline-flex items-center gap-2 font-semibold" /> : <p className="text-stone-dark">Phone number coming soon.</p>}
                {company.email && <p><a href={`mailto:${company.email}`} className="link-draft">{company.email}</a></p>}
                {company.hours?.map((h) => <p key={h.days} className="text-stone-dark">{h.days}: {h.opens}–{h.closes}</p>)}
              </div>
            </div>
            <div>
              <h2 className="font-sans text-sm font-semibold">Service areas</h2>
              <ul className="mt-3 space-y-1">
                {cities.map((c) => <li key={c.slug}><Link href={`/locations/${c.slug}`} className="link-draft">{c.name}, IN</Link></li>)}
              </ul>
            </div>
            <div>
              <h2 className="font-sans text-sm font-semibold">Existing customer?</h2>
              <p className="mt-2 text-stone-dark"><Link href="/login" className="link-draft">Log in</Link> to message our team about your project.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
