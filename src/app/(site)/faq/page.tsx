import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { FinalCta } from "@/components/home/Sections";
import { generalFaqs } from "@/content/site";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description: "Answers to common questions about estimates, permits, timelines and working with Empire State Inc.",
  path: "/faq",
});

const groups = [
  { title: "Kitchens & bathrooms", slugs: ["kitchen-remodeling", "bathroom-remodeling"] },
  { title: "New construction & additions", slugs: ["new-home-construction", "home-additions"] },
  { title: "Basements, roofing & exteriors", slugs: ["basement-finishing", "roofing-services", "exterior-renovation"] },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader title="Frequently asked questions" crumbs={[{ name: "FAQ", path: "/faq" }]}
        lead="Can't find your answer? Ask us directly — we're happy to help." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x space-y-20">
          <div className="grid gap-10 md:grid-cols-12">
            <h2 className="t-h3 md:col-span-4">Working with us</h2>
            <div className="md:col-span-8"><Faq items={generalFaqs} /></div>
          </div>
          {groups.map((g) => (
            <div key={g.title} className="grid gap-10 md:grid-cols-12">
              <h2 className="t-h3 md:col-span-4">{g.title}</h2>
              <div className="md:col-span-8">
                <Faq items={services.filter((s) => g.slugs.includes(s.slug)).flatMap((s) => s.faqs)} />
              </div>
            </div>
          ))}
          <p className="text-stone-dark">Still have a question? <Link href="/contact" className="link-draft font-semibold text-charcoal">Contact our team</Link>.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
