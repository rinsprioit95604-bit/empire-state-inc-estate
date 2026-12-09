import { PageHeader } from "./PageHeader";

export type LegalSection = { h: string; p: (string | string[])[] };

/** Shared layout for legal pages. Content is a starting template and must be reviewed by counsel. */
export function LegalPage({ title, path, updated, sections }: { title: string; path: string; updated: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ name: title, path }]} lead={`Last updated ${updated}`} />
      <section className="bg-warm py-16 md:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-[70ch]">
            <p className="mb-10 rounded-xs border border-dashed border-gold-deep/60 bg-paper p-4 text-sm text-stone-dark">
              Draft template prepared for Empire State Inc. It must be reviewed by a qualified attorney and completed with the
              company&apos;s legal name and contact details before launch.
            </p>
            <div className="space-y-10">
              {sections.map((s) => (
                <section key={s.h}>
                  <h2 className="t-h3">{s.h}</h2>
                  <div className="mt-4 space-y-4 text-[1.02rem] leading-relaxed text-charcoal/85">
                    {s.p.map((para, i) =>
                      Array.isArray(para) ? (
                        <ul key={i} className="list-disc space-y-2 pl-6">{para.map((li) => <li key={li}>{li}</li>)}</ul>
                      ) : (
                        <p key={i}>{para}</p>
                      ),
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
