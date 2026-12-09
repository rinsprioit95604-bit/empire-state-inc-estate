import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCta } from "@/components/home/Sections";
import { processSteps } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Construction Process",
  description: "How Empire State Inc. takes a project from first consultation to final inspection, in six clear steps.",
  path: "/process",
});

const details: Record<number, string[]> = {
  1: ["Free, no-obligation conversation", "By phone, video or at your home", "We discuss goals, rough budget and timing"],
  2: ["On-site measurements and photos", "Structure, systems and site conditions reviewed", "Permit and HOA requirements identified"],
  3: ["Itemized written estimate", "Selections and allowances defined", "Design and permit plan agreed"],
  4: ["Start date confirmed in writing", "Long-lead materials ordered", "Trades and inspections scheduled"],
  5: ["One project lead as your contact", "Progress updates in your customer portal", "Changes priced and approved before work proceeds"],
  6: ["Walkthrough together", "Punch list completed", "Permits closed and documents shared"],
};

export default function ProcessPage() {
  return (
    <>
      <PageHeader title="Our construction process" crumbs={[{ name: "Our Process", path: "/process" }]}
        lead="Six steps, each with a clear outcome, so you always know where your project stands and what comes next." />
      <section className="bg-warm py-20 md:py-28">
        <div className="container-x">
          <ol className="relative border-l border-line pl-10 md:pl-16">
            {processSteps.map((s) => (
              <li key={s.n} className="relative pb-16 last:pb-0">
                <span className="absolute -left-[3.6rem] flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-warm font-display text-lg text-gold-deep md:-left-[5.4rem]" aria-hidden>{s.n}</span>
                <div className="grid gap-6 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <h2 className="t-h3"><span className="sr-only">Step {s.n}: </span>{s.title}</h2>
                    <p className="mt-3 text-stone-dark">{s.body}</p>
                  </div>
                  <ul className="md:col-span-6 md:col-start-7">
                    {details[s.n].map((d) => <li key={d} className="border-b border-line py-3">{d}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/estimate" className="btn btn-gold mt-16">Start with step one</Link>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
