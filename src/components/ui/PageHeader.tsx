import Link from "next/link";
import { JsonLd, breadcrumbSchema } from "@/lib/seo";

/** Dark interior-page header with breadcrumbs (visible + BreadcrumbList schema). */
export function PageHeader({
  title, lead, crumbs, children,
}: { title: string; lead?: string; crumbs: { name: string; path: string }[]; children?: React.ReactNode }) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="relative overflow-hidden border-b border-line bg-canvas-alt pb-16 pt-36 text-fg md:pb-20 md:pt-44">
      <JsonLd data={breadcrumbSchema(all)} />
      <div className="container-x">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-fg/55">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-4 bg-gold/60" />}
                {i < all.length - 1 ? <Link href={c.path} className="hover:text-accent-fg">{c.name}</Link> : <span aria-current="page" className="text-fg/85">{c.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="t-h1 mt-8 max-w-3xl">{title}</h1>
        {lead && <p className="t-lead mt-5 max-w-2xl text-fg/75">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
